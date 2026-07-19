import { Router, type IRouter } from "express";
import { randomUUID } from "crypto";
import { db } from "@workspace/db";
import { urlScansTable, emailScansTable, notificationsTable } from "@workspace/db";
import { desc, eq } from "drizzle-orm";
import {
  ScanUrlBody,
  ScanEmailBody,
  GetUrlScanHistoryQueryParams,
  GetEmailScanHistoryQueryParams,
  GetUrlScanParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

// Validate and normalize a URL; returns null if it's clearly invalid
function parseUrl(input: string): URL | null {
  try {
    const url = new URL(input);
    // Must have http or https protocol
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    // Hostname must have at least one dot (not localhost/IP-only without a TLD)
    const hostname = url.hostname;
    // Allow bare IPs (4 octets)
    const isIp = /^\d{1,3}(\.\d{1,3}){3}$/.test(hostname);
    if (!isIp && !hostname.includes(".")) return null;
    return url;
  } catch {
    return null;
  }
}

// Heuristic threat scorer for URLs
function scoreUrl(url: string): { threat: string; score: number; categories: string[]; details: string } {
  const parsed = parseUrl(url);
  if (!parsed) {
    return {
      threat: "invalid_input",
      score: 0,
      categories: [],
      details: "The submitted value is not a valid URL. Please include a full address starting with http:// or https://.",
    };
  }

  const lowerUrl = url.toLowerCase();
  const hostname = parsed.hostname.toLowerCase();

  const phishingKeywords = ["paypal", "amazon", "google", "microsoft", "apple", "login", "signin", "account", "verify", "secure", "banking", "update", "confirm", "webscr"];
  const suspiciousPatterns = [/\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}/, /bit\.ly/, /tinyurl/, /goo\.gl/, /t\.co/, /\.tk$/, /\.xyz$/, /\.top$/, /\.gq$/, /\.cf$/];
  const maliciousKeywords = ["malware", "virus", "exploit", "hack", "crack", "keygen", "ransomware"];
  // Legit domains that should never be flagged regardless of keyword matches
  const trustedDomains = ["paypal.com", "amazon.com", "google.com", "microsoft.com", "apple.com", "github.com", "cloudflare.com"];

  // Check if it's a trusted domain
  const isTrusted = trustedDomains.some(d => hostname === d || hostname.endsWith("." + d));
  if (isTrusted) {
    return {
      threat: "safe",
      score: 1,
      categories: [],
      details: "Domain is a well-known trusted service. No threats detected.",
    };
  }

  const categories: string[] = [];
  let score = 0;

  if (maliciousKeywords.some(k => lowerUrl.includes(k))) {
    score += 80;
    categories.push("malware");
  }

  // Only flag for phishing keywords if they appear in the hostname (not path), suggesting impersonation
  if (phishingKeywords.some(k => hostname.includes(k))) {
    score += 45;
    categories.push("credential-theft");
    categories.push("domain-spoofing");
  }

  if (suspiciousPatterns.some(p => p.test(lowerUrl))) {
    score += 30;
    if (/\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}/.test(hostname)) {
      categories.push("ip-address");
    } else {
      categories.push("obfuscated-url");
    }
  }

  if (parsed.protocol === "http:") {
    score += 15;
    categories.push("no-ssl");
  }

  score = Math.min(score, 100);

  let threat = "safe";
  if (score >= 70) threat = "malicious";
  else if (score >= 50) threat = "phishing";
  else if (score >= 25) threat = "suspicious";

  const details = score === 0
    ? "No threats detected. Domain appears clean."
    : `URL risk score ${score}/100. Detected indicators: ${categories.join(", ")}.`;

  return { threat, score, categories, details };
}

// Heuristic scorer for emails
function scoreEmail(subject: string, body: string, sender?: string | null): { threat: string; score: number; indicators: string[]; details: string } {
  if (!subject.trim() && !body.trim()) {
    return {
      threat: "invalid_input",
      score: 0,
      indicators: [],
      details: "No email content provided. Please paste the subject and body.",
    };
  }

  const text = `${subject} ${body} ${sender || ""}`.toLowerCase();
  const indicators: string[] = [];
  let score = 0;

  const urgencyWords = ["urgent", "immediately", "action required", "verify now", "click here", "suspended", "expire", "limited time", "act now"];
  const phishingWords = ["bank", "password", "credit card", "ssn", "social security", "paypal", "account", "verify your", "confirm your identity"];
  const linkPattern = /(https?:\/\/)/g;

  if (urgencyWords.some(w => text.includes(w))) { score += 35; indicators.push("urgency-language"); }
  if (phishingWords.some(w => text.includes(w))) { score += 30; indicators.push("sensitive-data-request"); }

  const links = text.match(linkPattern);
  if (links && links.length > 3) { score += 20; indicators.push("excessive-links"); }

  if (sender) {
    // Suspicious sender: uses free domains or unusual TLDs
    const suspiciousSenderTlds = [".tk", ".gq", ".cf", ".ml", ".xyz"];
    if (suspiciousSenderTlds.some(t => sender.toLowerCase().endsWith(t))) {
      score += 20;
      indicators.push("suspicious-sender");
    }
    // Domain mismatch: sender claims to be a brand but domain doesn't match
    const brandKeywords = ["paypal", "amazon", "google", "microsoft", "apple", "netflix", "bank"];
    const senderDomain = sender.split("@")[1]?.toLowerCase() || "";
    if (brandKeywords.some(b => text.includes(b)) && !brandKeywords.some(b => senderDomain.includes(b))) {
      score += 15;
      indicators.push("spoofed-sender");
    }
  }

  score = Math.min(score, 100);

  let threat = "safe";
  if (score >= 65) threat = "phishing";
  else if (score >= 45) threat = "suspicious";

  const details = score === 0
    ? "No phishing patterns detected. Email appears legitimate."
    : `Email risk score ${score}/100. Detected indicators: ${indicators.join(", ")}.`;

  return { threat, score, indicators, details };
}

// POST /scan/url
router.post("/scan/url", async (req, res) => {
  const parsed = ScanUrlBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Invalid input" }); return; }

  const { url, userId } = parsed.data;

  // Normalize URL scheme
  let normalizedUrl = url;
  if (!/^https?:\/\//i.test(url)) {
    normalizedUrl = `https://${url}`;
  }

  const { threat, score, categories, details } = scoreUrl(normalizedUrl);
  const id = randomUUID();

  const [scan] = await db.insert(urlScansTable).values({
    id,
    url: normalizedUrl,
    userId: userId ?? null,
    threat,
    score,
    status: "completed",
    categories,
    details,
  }).returning();

  // Create a notification for high-risk scans
  if (userId && (threat === "malicious" || threat === "phishing") && score >= 70) {
    await db.insert(notificationsTable).values({
      id: randomUUID(),
      userId,
      type: "threat_alert",
      title: `High-Risk URL Detected`,
      message: `URL scan returned a ${threat.toUpperCase()} verdict (score: ${score}/100). ${details}`,
      severity: score >= 85 ? "critical" : "high",
      read: false,
    });
  }

  res.json(scan);
});

// GET /scan/url
router.get("/scan/url", async (req, res) => {
  const parsed = GetUrlScanHistoryQueryParams.safeParse(req.query);
  if (!parsed.success) { res.status(400).json({ error: "Invalid query" }); return; }

  const { userId, limit = 20 } = parsed.data;

  if (userId) {
    const results = await db.select().from(urlScansTable)
      .where(eq(urlScansTable.userId, userId))
      .orderBy(desc(urlScansTable.createdAt))
      .limit(limit);
    res.json(results);
    return;
  }

  const results = await db.select().from(urlScansTable)
    .orderBy(desc(urlScansTable.createdAt))
    .limit(limit);
  res.json(results);
});

// GET /scan/url/:id
router.get("/scan/url/:id", async (req, res) => {
  const parsed = GetUrlScanParams.safeParse(req.params);
  if (!parsed.success) { res.status(400).json({ error: "Invalid params" }); return; }

  const [scan] = await db.select().from(urlScansTable).where(eq(urlScansTable.id, parsed.data.id));
  if (!scan) { res.status(404).json({ error: "Not found" }); return; }
  res.json(scan);
});

// POST /scan/email
router.post("/scan/email", async (req, res) => {
  const parsed = ScanEmailBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Invalid input" }); return; }

  const { subject, body, sender, userId } = parsed.data;
  const { threat, score, indicators, details } = scoreEmail(subject, body, sender);
  const id = randomUUID();

  const [scan] = await db.insert(emailScansTable).values({
    id,
    subject,
    sender: sender ?? null,
    userId: userId ?? null,
    threat,
    score,
    status: "completed",
    indicators,
    details,
  }).returning();

  // Create a notification for high-risk email scans
  if (userId && (threat === "phishing") && score >= 65) {
    await db.insert(notificationsTable).values({
      id: randomUUID(),
      userId,
      type: "threat_alert",
      title: `Phishing Email Detected`,
      message: `Email scan returned a PHISHING verdict (score: ${score}/100). ${details}`,
      severity: score >= 85 ? "critical" : "high",
      read: false,
    });
  }

  res.json(scan);
});

// GET /scan/email
router.get("/scan/email", async (req, res) => {
  const parsed = GetEmailScanHistoryQueryParams.safeParse(req.query);
  if (!parsed.success) { res.status(400).json({ error: "Invalid query" }); return; }

  const { userId, limit = 20 } = parsed.data;

  if (userId) {
    const results = await db.select().from(emailScansTable)
      .where(eq(emailScansTable.userId, userId))
      .orderBy(desc(emailScansTable.createdAt))
      .limit(limit);
    res.json(results);
    return;
  }

  const results = await db.select().from(emailScansTable)
    .orderBy(desc(emailScansTable.createdAt))
    .limit(limit);
  res.json(results);
});

export default router;
