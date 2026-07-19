import { Router, type IRouter } from "express";
import { randomUUID } from "crypto";
import { db } from "@workspace/db";
import { urlScansTable, emailScansTable } from "@workspace/db";
import { desc, eq } from "drizzle-orm";
import {
  ScanUrlBody,
  ScanEmailBody,
  GetUrlScanHistoryQueryParams,
  GetEmailScanHistoryQueryParams,
  GetUrlScanParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

// Simple heuristic threat scorer for URLs
function scoreUrl(url: string): { threat: string; score: number; categories: string[] } {
  const lowerUrl = url.toLowerCase();
  const phishingKeywords = ["paypal", "amazon", "login", "signin", "account", "verify", "secure", "banking", "update", "confirm"];
  const suspiciousPatterns = [/\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}/, /bit\.ly/, /tinyurl/, /goo\.gl/, /\.tk$/, /\.xyz$/, /\.top$/];
  const maliciousKeywords = ["malware", "virus", "exploit", "hack", "crack", "keygen", "torrent"];

  const categories: string[] = [];
  let score = 0;

  if (maliciousKeywords.some(k => lowerUrl.includes(k))) {
    score += 80;
    categories.push("malware");
  }
  if (phishingKeywords.some(k => lowerUrl.includes(k))) {
    score += 40;
    categories.push("credential-theft");
  }
  if (suspiciousPatterns.some(p => p.test(lowerUrl))) {
    score += 30;
    categories.push("obfuscated-url");
  }
  if (!lowerUrl.startsWith("https://")) {
    score += 15;
    categories.push("no-ssl");
  }

  score = Math.min(score, 100);

  let threat = "safe";
  if (score >= 70) threat = "malicious";
  else if (score >= 50) threat = "phishing";
  else if (score >= 25) threat = "suspicious";

  return { threat, score, categories };
}

// Simple heuristic scorer for emails
function scoreEmail(subject: string, body: string, sender?: string | null): { threat: string; score: number; indicators: string[] } {
  const text = `${subject} ${body} ${sender || ""}`.toLowerCase();
  const indicators: string[] = [];
  let score = 0;

  const urgencyWords = ["urgent", "immediately", "action required", "verify now", "click here", "suspended", "expire"];
  const phishingWords = ["bank", "password", "credit card", "ssn", "social security", "paypal", "account"];
  const linkPatterns = /(http|https):\/\//g;

  if (urgencyWords.some(w => text.includes(w))) { score += 35; indicators.push("urgency-language"); }
  if (phishingWords.some(w => text.includes(w))) { score += 30; indicators.push("sensitive-data-request"); }
  const links = text.match(linkPatterns);
  if (links && links.length > 3) { score += 20; indicators.push("excessive-links"); }
  if (sender && !sender.includes(".com") && !sender.includes(".org")) { score += 15; indicators.push("suspicious-sender"); }

  score = Math.min(score, 100);

  let threat = "safe";
  if (score >= 70) threat = "phishing";
  else if (score >= 50) threat = "malicious";
  else if (score >= 25) threat = "suspicious";

  return { threat, score, indicators };
}

// POST /scan/url
router.post("/scan/url", async (req, res) => {
  const parsed = ScanUrlBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Invalid input" }); return; }

  const { url, userId } = parsed.data;
  const { threat, score, categories } = scoreUrl(url);
  const id = randomUUID();

  const [scan] = await db.insert(urlScansTable).values({
    id,
    url,
    userId: userId ?? null,
    threat,
    score,
    status: "completed",
    categories,
    details: `Analyzed URL for phishing and malware indicators. Risk score: ${score}/100.`,
  }).returning();

  res.json(scan);
});

// GET /scan/url
router.get("/scan/url", async (req, res) => {
  const parsed = GetUrlScanHistoryQueryParams.safeParse(req.query);
  if (!parsed.success) { res.status(400).json({ error: "Invalid query" }); return; }

  const { userId, limit = 20 } = parsed.data;
  let query = db.select().from(urlScansTable).orderBy(desc(urlScansTable.createdAt)).limit(limit);

  if (userId) {
    const results = await db.select().from(urlScansTable)
      .where(eq(urlScansTable.userId, userId))
      .orderBy(desc(urlScansTable.createdAt))
      .limit(limit);
    res.json(results);
    return;
  }

  const results = await query;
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
  const { threat, score, indicators } = scoreEmail(subject, body, sender);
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
    details: `Analyzed email content for phishing patterns. Risk score: ${score}/100.`,
  }).returning();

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
