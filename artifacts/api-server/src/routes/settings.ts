import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { userSettingsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { GetSettingsQueryParams, UpdateSettingsBody } from "@workspace/api-zod";

const router: IRouter = Router();

// GET /settings
router.get("/settings", async (req, res) => {
  const parsed = GetSettingsQueryParams.safeParse(req.query);
  if (!parsed.success) { res.status(400).json({ error: "Invalid query" }); return; }

  const { userId } = parsed.data;
  const [settings] = await db.select().from(userSettingsTable).where(eq(userSettingsTable.userId, userId));

  if (!settings) {
    // Return defaults
    res.json({
      userId,
      emailAlerts: true,
      threatAlerts: true,
      weeklyReport: false,
      autoScan: false,
      theme: "dark",
      notificationFrequency: "realtime",
    });
    return;
  }

  res.json(settings);
});

// PUT /settings
router.put("/settings", async (req, res) => {
  const parsed = UpdateSettingsBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Invalid input" }); return; }

  const { userId, ...updates } = parsed.data;

  const existing = await db.select().from(userSettingsTable).where(eq(userSettingsTable.userId, userId));

  let result;
  if (existing.length === 0) {
    // Create
    [result] = await db.insert(userSettingsTable).values({
      userId,
      ...updates,
    }).returning();
  } else {
    // Update
    [result] = await db.update(userSettingsTable)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(userSettingsTable.userId, userId))
      .returning();
  }

  res.json(result);
});

export default router;
