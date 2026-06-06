import { Router } from "express";
import { requireAuth } from "@clerk/express";
import { db } from "@workspace/db";
import { ownersTable } from "@workspace/db/schema";
import { eq, and } from "drizzle-orm";

const router = Router();

function rowToApi(row: typeof ownersTable.$inferSelect) {
  return {
    id: row.id,
    userId: row.userId,
    name: row.name,
    phone: row.phone,
    email: row.email,
    city: row.city,
    state: row.state,
    propertyCount: row.propertyCount,
    notes: row.notes ?? null,
    createdAt: row.createdAt.toISOString(),
  };
}

router.get("/owners", requireAuth(), async (req, res) => {
  try {
    const userId = req.auth.userId!;
    const rows = await db.select().from(ownersTable).where(eq(ownersTable.userId, userId)).orderBy(ownersTable.createdAt);
    res.json(rows.map(rowToApi));
  } catch {
    res.status(500).json({ error: "Failed to fetch owners" });
  }
});

router.post("/owners", requireAuth(), async (req, res) => {
  try {
    const userId = req.auth.userId!;
    const body = req.body;
    const [row] = await db.insert(ownersTable).values({
      userId,
      name: body.name,
      phone: body.phone ?? "",
      email: body.email ?? "",
      city: body.city ?? "",
      state: body.state ?? "",
      notes: body.notes ?? null,
    }).returning();
    res.status(201).json(rowToApi(row));
  } catch {
    res.status(500).json({ error: "Failed to create owner" });
  }
});

router.patch("/owners/:id", requireAuth(), async (req, res) => {
  try {
    const userId = req.auth.userId!;
    const { id } = req.params;
    const body = req.body;
    const update: Partial<typeof ownersTable.$inferInsert> = {};
    if (body.name !== undefined) update.name = body.name;
    if (body.phone !== undefined) update.phone = body.phone;
    if (body.email !== undefined) update.email = body.email;
    if (body.city !== undefined) update.city = body.city;
    if (body.state !== undefined) update.state = body.state;
    if (body.notes !== undefined) update.notes = body.notes;
    const [row] = await db.update(ownersTable).set(update).where(and(eq(ownersTable.id, id), eq(ownersTable.userId, userId))).returning();
    if (!row) { res.status(404).json({ error: "Owner not found" }); return; }
    res.json(rowToApi(row));
  } catch {
    res.status(500).json({ error: "Failed to update owner" });
  }
});

router.delete("/owners/:id", requireAuth(), async (req, res) => {
  try {
    const userId = req.auth.userId!;
    const { id } = req.params;
    const deleted = await db.delete(ownersTable).where(and(eq(ownersTable.id, id), eq(ownersTable.userId, userId))).returning();
    if (!deleted.length) { res.status(404).json({ error: "Owner not found" }); return; }
    res.status(204).send();
  } catch {
    res.status(500).json({ error: "Failed to delete owner" });
  }
});

export default router;
