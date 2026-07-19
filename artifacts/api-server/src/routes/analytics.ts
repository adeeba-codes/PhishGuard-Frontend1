import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { urlScansTable, emailScansTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { GetAnalyticsOverviewQueryParams } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/analytics/overview", async (req, res) => {
  const parsed = GetAnalyticsOverviewQueryParams.safeParse(req.query);
  if (!parsed.success) { res.status(400).json({ error: "Invalid query" }); return; }

  const { userId, period = "30d" } = parsed.data;
  const days = period === "7d" ? 7 : period === "90d" ? 90 : 30;

  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);

  let urlScans = await db.select().from(urlScansTable);
  let emailScans = await db.select().from(emailScansTable);

  if (userId) {
    urlScans = await db.select().from(urlScansTable).where(eq(urlScansTable.userId, userId));
    emailScans = await db.select().from(emailScansTable).where(eq(emailScansTable.userId, userId));
  }

  const urlInPeriod = urlScans.filter(s => new Date(s.createdAt) >= cutoff);
  const emailInPeriod = emailScans.filter(s => new Date(s.createdAt) >= cutoff);
  const allInPeriod = [...urlInPeriod, ...emailInPeriod];

  const threatsDetected = allInPeriod.filter(s =>
    s.threat === "phishing" || s.threat === "malicious" || s.threat === "suspicious"
  ).length;

  // Build per-day data
  const now = new Date();
  const threatsByDay = [];
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split("T")[0];
    const dayStart = new Date(dateStr + "T00:00:00.000Z");
    const dayEnd = new Date(dateStr + "T23:59:59.999Z");

    const dayThreats = allInPeriod.filter(s => {
      const d = new Date(s.createdAt);
      return d >= dayStart && d <= dayEnd && s.threat !== "safe" && s.threat !== "unknown";
    });
    threatsByDay.push({ date: dateStr, value: dayThreats.length });
  }

  // Scan type breakdown
  const scansByType = [
    { type: "URL Scans", count: urlInPeriod.length },
    { type: "Email Scans", count: emailInPeriod.length },
  ];

  // Top threat types
  const threatTypeCounts: Record<string, number> = {};
  for (const s of allInPeriod) {
    if (s.threat !== "safe" && s.threat !== "unknown") {
      threatTypeCounts[s.threat] = (threatTypeCounts[s.threat] || 0) + 1;
    }
  }
  const topThreats = Object.entries(threatTypeCounts)
    .map(([type, count]) => ({ type, count }))
    .sort((a, b) => b.count - a.count);

  const avgScore = allInPeriod.length > 0
    ? allInPeriod.reduce((sum, s) => sum + s.score, 0) / allInPeriod.length
    : 0;

  res.json({
    period,
    totalScans: allInPeriod.length,
    threatsDetected,
    threatsByDay,
    scansByType,
    topThreats,
    riskScore: Math.round(avgScore),
  });
});

export default router;
