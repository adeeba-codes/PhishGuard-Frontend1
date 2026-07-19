import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { urlScansTable, emailScansTable } from "@workspace/db";
import { eq, desc, gte, and } from "drizzle-orm";
import { GetDashboardStatsQueryParams, GetDashboardActivityQueryParams } from "@workspace/api-zod";

const router: IRouter = Router();

// GET /dashboard/stats
router.get("/dashboard/stats", async (req, res) => {
  const parsed = GetDashboardStatsQueryParams.safeParse(req.query);
  if (!parsed.success) { res.status(400).json({ error: "Invalid query" }); return; }

  const { userId } = parsed.data;

  let urlScans = await db.select().from(urlScansTable);
  let emailScans = await db.select().from(emailScansTable);

  if (userId) {
    urlScans = await db.select().from(urlScansTable).where(eq(urlScansTable.userId, userId));
    emailScans = await db.select().from(emailScansTable).where(eq(emailScansTable.userId, userId));
  }

  const allScans = [
    ...urlScans.map(s => ({ ...s, scanType: "url" })),
    ...emailScans.map(s => ({ ...s, scanType: "email" })),
  ];

  const threatsDetected = allScans.filter(s =>
    s.threat === "phishing" || s.threat === "malicious" || s.threat === "suspicious"
  ).length;

  const criticalAlerts = allScans.filter(s => s.score >= 70).length;
  const safeCount = allScans.filter(s => s.threat === "safe").length;
  const safeRate = allScans.length > 0 ? Math.round((safeCount / allScans.length) * 100) : 100;

  // Build 7-day trend data
  const now = new Date();
  const scansTrend = [];
  const threatsTrend = [];

  for (let i = 6; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split("T")[0];
    const dayStart = new Date(dateStr + "T00:00:00.000Z");
    const dayEnd = new Date(dateStr + "T23:59:59.999Z");

    const dayScans = allScans.filter(s => {
      const d = new Date(s.createdAt);
      return d >= dayStart && d <= dayEnd;
    });

    scansTrend.push({ date: dateStr, value: dayScans.length });
    threatsTrend.push({
      date: dateStr,
      value: dayScans.filter(s => s.threat !== "safe" && s.threat !== "unknown").length,
    });
  }

  res.json({
    totalScans: allScans.length,
    threatsDetected,
    urlsScanned: urlScans.length,
    emailsScanned: emailScans.length,
    safeRate,
    criticalAlerts,
    scansTrend,
    threatsTrend,
  });
});

// GET /dashboard/activity
router.get("/dashboard/activity", async (req, res) => {
  const parsed = GetDashboardActivityQueryParams.safeParse(req.query);
  if (!parsed.success) { res.status(400).json({ error: "Invalid query" }); return; }

  const { userId, limit = 10 } = parsed.data;

  let urlScans, emailScans;

  if (userId) {
    urlScans = await db.select().from(urlScansTable)
      .where(eq(urlScansTable.userId, userId))
      .orderBy(desc(urlScansTable.createdAt))
      .limit(limit);
    emailScans = await db.select().from(emailScansTable)
      .where(eq(emailScansTable.userId, userId))
      .orderBy(desc(emailScansTable.createdAt))
      .limit(limit);
  } else {
    urlScans = await db.select().from(urlScansTable).orderBy(desc(urlScansTable.createdAt)).limit(limit);
    emailScans = await db.select().from(emailScansTable).orderBy(desc(emailScansTable.createdAt)).limit(limit);
  }

  const activities = [
    ...urlScans.map(s => ({
      id: s.id,
      type: "url_scan" as const,
      description: `URL scan completed`,
      target: s.url,
      threat: s.threat as "safe" | "suspicious" | "malicious" | "phishing" | "unknown",
      createdAt: s.createdAt.toISOString(),
    })),
    ...emailScans.map(s => ({
      id: s.id,
      type: "email_scan" as const,
      description: `Email scan completed`,
      target: s.subject,
      threat: s.threat as "safe" | "suspicious" | "malicious" | "phishing" | "unknown",
      createdAt: s.createdAt.toISOString(),
    })),
  ];

  activities.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  res.json(activities.slice(0, limit));
});

export default router;
