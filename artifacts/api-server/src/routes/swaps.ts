import { Router } from "express";
import { requireAuth } from "@clerk/express";
import { db } from "@workspace/db";
import { swapsTable, propertiesTable } from "@workspace/db/schema";
import { eq, and } from "drizzle-orm";

const router = Router();

type SwapRow = typeof swapsTable.$inferSelect;
type PropertyRow = typeof propertiesTable.$inferSelect;

function rowToApi(row: SwapRow, property?: PropertyRow | null) {
  return {
    id: row.id,
    userId: row.userId,
    type: row.type,
    title: row.title,
    value: Number(row.value),
    city: row.city,
    accepts: row.accepts,
    description: row.description,
    propertyId: row.propertyId ?? null,
    propertyTitle: property?.title ?? null,
    createdAt: row.createdAt.toISOString(),
  };
}

router.get("/swaps", requireAuth(), async (req, res) => {
  try {
    const userId = req.auth.userId!;
    const rows = await db
      .select({ swap: swapsTable, property: propertiesTable })
      .from(swapsTable)
      .leftJoin(propertiesTable, eq(swapsTable.propertyId, propertiesTable.id))
      .where(eq(swapsTable.userId, userId))
      .orderBy(swapsTable.createdAt);
    res.json(rows.map(r => rowToApi(r.swap, r.property)));
  } catch {
    res.status(500).json({ error: "Failed to fetch swaps" });
  }
});

router.post("/swaps", requireAuth(), async (req, res) => {
  try {
    const userId = req.auth.userId!;
    const body = req.body;
    const [row] = await db.insert(swapsTable).values({
      userId,
      type: body.type ?? "Imóvel",
      title: body.title,
      value: String(body.value ?? 0),
      city: body.city ?? "",
      accepts: body.accepts ?? "",
      description: body.description ?? "",
      propertyId: body.propertyId ?? null,
    }).returning();

    let property: PropertyRow | null = null;
    if (row.propertyId) {
      const [p] = await db.select().from(propertiesTable).where(eq(propertiesTable.id, row.propertyId));
      property = p ?? null;
    }
    res.status(201).json(rowToApi(row, property));
  } catch {
    res.status(500).json({ error: "Failed to create swap" });
  }
});

router.patch("/swaps/:id", requireAuth(), async (req, res) => {
  try {
    const userId = req.auth.userId!;
    const { id } = req.params;
    const body = req.body;
    const update: Partial<typeof swapsTable.$inferInsert> = {};
    if (body.type !== undefined) update.type = body.type;
    if (body.title !== undefined) update.title = body.title;
    if (body.value !== undefined) update.value = String(body.value);
    if (body.city !== undefined) update.city = body.city;
    if (body.accepts !== undefined) update.accepts = body.accepts;
    if (body.description !== undefined) update.description = body.description;
    if (body.propertyId !== undefined) update.propertyId = body.propertyId;

    const [row] = await db.update(swapsTable).set(update).where(and(eq(swapsTable.id, id), eq(swapsTable.userId, userId))).returning();
    if (!row) { res.status(404).json({ error: "Swap not found" }); return; }

    let property: PropertyRow | null = null;
    if (row.propertyId) {
      const [p] = await db.select().from(propertiesTable).where(eq(propertiesTable.id, row.propertyId));
      property = p ?? null;
    }
    res.json(rowToApi(row, property));
  } catch {
    res.status(500).json({ error: "Failed to update swap" });
  }
});

router.delete("/swaps/:id", requireAuth(), async (req, res) => {
  try {
    const userId = req.auth.userId!;
    const { id } = req.params;
    const deleted = await db.delete(swapsTable).where(and(eq(swapsTable.id, id), eq(swapsTable.userId, userId))).returning();
    if (!deleted.length) { res.status(404).json({ error: "Swap not found" }); return; }
    res.status(204).send();
  } catch {
    res.status(500).json({ error: "Failed to delete swap" });
  }
});

export default router;
