import { Router } from "express";
import { requireAuth } from "@clerk/express";
import { db } from "@workspace/db";
import { dealsTable, clientsTable, propertiesTable } from "@workspace/db/schema";
import { eq, and } from "drizzle-orm";

const router = Router();

type DealRow = typeof dealsTable.$inferSelect;
type ClientRow = typeof clientsTable.$inferSelect;
type PropertyRow = typeof propertiesTable.$inferSelect;

function rowToApi(row: DealRow, client?: ClientRow | null, property?: PropertyRow | null) {
  return {
    id: row.id,
    userId: row.userId,
    title: row.title,
    stage: row.stage,
    value: Number(row.value),
    temperature: row.temperature,
    participants: row.participants,
    tag: row.tag ?? null,
    notes: row.notes ?? null,
    position: row.position,
    clientId: row.clientId ?? null,
    clientName: client?.name ?? null,
    propertyId: row.propertyId ?? null,
    propertyTitle: property?.title ?? null,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

router.get("/deals", requireAuth(), async (req, res) => {
  try {
    const userId = req.auth.userId!;
    const rows = await db
      .select({ deal: dealsTable, client: clientsTable, property: propertiesTable })
      .from(dealsTable)
      .leftJoin(clientsTable, eq(dealsTable.clientId, clientsTable.id))
      .leftJoin(propertiesTable, eq(dealsTable.propertyId, propertiesTable.id))
      .where(eq(dealsTable.userId, userId))
      .orderBy(dealsTable.position);
    res.json(rows.map(r => rowToApi(r.deal, r.client, r.property)));
  } catch {
    res.status(500).json({ error: "Failed to fetch deals" });
  }
});

router.post("/deals", requireAuth(), async (req, res) => {
  try {
    const userId = req.auth.userId!;
    const body = req.body;
    const [row] = await db.insert(dealsTable).values({
      userId,
      title: body.title,
      stage: body.stage ?? "Oportunidade",
      value: String(body.value ?? 0),
      temperature: body.temperature ?? "frio",
      participants: body.participants ?? 1,
      tag: body.tag ?? null,
      notes: body.notes ?? null,
      position: body.position ?? 0,
      clientId: body.clientId ?? null,
      propertyId: body.propertyId ?? null,
    }).returning();

    let client: ClientRow | null = null;
    let property: PropertyRow | null = null;
    if (row.clientId) {
      const [c] = await db.select().from(clientsTable).where(eq(clientsTable.id, row.clientId));
      client = c ?? null;
    }
    if (row.propertyId) {
      const [p] = await db.select().from(propertiesTable).where(eq(propertiesTable.id, row.propertyId));
      property = p ?? null;
    }
    res.status(201).json(rowToApi(row, client, property));
  } catch {
    res.status(500).json({ error: "Failed to create deal" });
  }
});

router.patch("/deals/:id", requireAuth(), async (req, res) => {
  try {
    const userId = req.auth.userId!;
    const { id } = req.params;
    const body = req.body;
    const updateData: Partial<typeof dealsTable.$inferInsert> = {};
    if (body.title !== undefined) updateData.title = body.title;
    if (body.stage !== undefined) updateData.stage = body.stage;
    if (body.value !== undefined) updateData.value = String(body.value);
    if (body.temperature !== undefined) updateData.temperature = body.temperature;
    if (body.participants !== undefined) updateData.participants = body.participants;
    if (body.tag !== undefined) updateData.tag = body.tag;
    if (body.notes !== undefined) updateData.notes = body.notes;
    if (body.position !== undefined) updateData.position = body.position;
    if (body.clientId !== undefined) updateData.clientId = body.clientId;
    if (body.propertyId !== undefined) updateData.propertyId = body.propertyId;

    const [row] = await db.update(dealsTable).set(updateData).where(and(eq(dealsTable.id, id), eq(dealsTable.userId, userId))).returning();
    if (!row) { res.status(404).json({ error: "Deal not found" }); return; }

    let client: ClientRow | null = null;
    let property: PropertyRow | null = null;
    if (row.clientId) {
      const [c] = await db.select().from(clientsTable).where(eq(clientsTable.id, row.clientId));
      client = c ?? null;
    }
    if (row.propertyId) {
      const [p] = await db.select().from(propertiesTable).where(eq(propertiesTable.id, row.propertyId));
      property = p ?? null;
    }
    res.json(rowToApi(row, client, property));
  } catch {
    res.status(500).json({ error: "Failed to update deal" });
  }
});

router.delete("/deals/:id", requireAuth(), async (req, res) => {
  try {
    const userId = req.auth.userId!;
    const { id } = req.params;
    const deleted = await db.delete(dealsTable).where(and(eq(dealsTable.id, id), eq(dealsTable.userId, userId))).returning();
    if (!deleted.length) { res.status(404).json({ error: "Deal not found" }); return; }
    res.status(204).send();
  } catch {
    res.status(500).json({ error: "Failed to delete deal" });
  }
});

export default router;
