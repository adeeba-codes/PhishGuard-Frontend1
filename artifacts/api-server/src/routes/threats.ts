import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { threatsTable } from "@workspace/db";
import { eq, desc, and, SQL } from "drizzle-orm";
import {
  GetThreatsQueryParams,
  GetThreatParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

// GET /threats
router.get("/threats", async (req, res) => {
  const parsed = GetThreatsQueryParams.safeParse(req.query);
  if (!parsed.success) { res.status(400).json({ error: "Invalid query" }); return; }

  const { severity, type, limit = 50 } = parsed.data;
  const conditions: SQL[] = [];

  if (severity) conditions.push(eq(threatsTable.severity, severity));
  if (type) conditions.push(eq(threatsTable.type, type));

  const results = conditions.length > 0
    ? await db.select().from(threatsTable)
        .where(and(...conditions))
        .orderBy(desc(threatsTable.createdAt))
        .limit(limit)
    : await db.select().from(threatsTable)
        .orderBy(desc(threatsTable.createdAt))
        .limit(limit);

  res.json(results);
});

// GET /threats/summary — must be before /:id
router.get("/threats/summary", async (_req, res) => {
  const all = await db.select().from(threatsTable);

  const counts = { critical: 0, high: 0, medium: 0, low: 0 };
  const typeCounts: Record<string, number> = {};

  for (const t of all) {
    if (t.severity in counts) counts[t.severity as keyof typeof counts]++;
    typeCounts[t.type] = (typeCounts[t.type] || 0) + 1;
  }

  const topTypes = Object.entries(typeCounts)
    .map(([type, count]) => ({ type, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  res.json({
    ...counts,
    total: all.length,
    topTypes,
  });
});

// GET /threats/:id
router.get("/threats/:id", async (req, res) => {
  const parsed = GetThreatParams.safeParse(req.params);
  if (!parsed.success) { res.status(400).json({ error: "Invalid params" }); return; }

  const [threat] = await db.select().from(threatsTable).where(eq(threatsTable.id, parsed.data.id));
  if (!threat) { res.status(404).json({ error: "Not found" }); return; }
  res.json(threat);
});

export default router;
