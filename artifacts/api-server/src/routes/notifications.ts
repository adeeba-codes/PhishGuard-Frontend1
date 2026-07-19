import { Router, type IRouter } from "express";
import { randomUUID } from "crypto";
import { db } from "@workspace/db";
import { notificationsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import {
  GetNotificationsQueryParams,
  MarkNotificationReadParams,
  MarkAllNotificationsReadBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

// GET /notifications
router.get("/notifications", async (req, res) => {
  const parsed = GetNotificationsQueryParams.safeParse(req.query);
  if (!parsed.success) { res.status(400).json({ error: "Invalid query" }); return; }

  const { userId, unreadOnly } = parsed.data;

  let notifications;
  if (unreadOnly) {
    notifications = await db.select().from(notificationsTable)
      .where(and(eq(notificationsTable.userId, userId), eq(notificationsTable.read, false)));
  } else {
    notifications = await db.select().from(notificationsTable)
      .where(eq(notificationsTable.userId, userId));
  }

  // Sort by createdAt desc
  notifications.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  res.json(notifications);
});

// PATCH /notifications/:id/read
router.patch("/notifications/:id/read", async (req, res) => {
  const parsed = MarkNotificationReadParams.safeParse(req.params);
  if (!parsed.success) { res.status(400).json({ error: "Invalid params" }); return; }

  const [updated] = await db.update(notificationsTable)
    .set({ read: true })
    .where(eq(notificationsTable.id, parsed.data.id))
    .returning();

  if (!updated) { res.status(404).json({ error: "Not found" }); return; }
  res.json(updated);
});

// POST /notifications/read-all
router.post("/notifications/read-all", async (req, res) => {
  const parsed = MarkAllNotificationsReadBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Invalid input" }); return; }

  await db.update(notificationsTable)
    .set({ read: true })
    .where(eq(notificationsTable.userId, parsed.data.userId));

  res.json({ success: true, message: "All notifications marked as read" });
});

export default router;
