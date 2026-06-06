import { Router } from "express";
import { requireAuth } from "@clerk/express";
import { db } from "@workspace/db";
import { opportunitiesTable, clientsTable, propertiesTable } from "@workspace/db/schema";
import { eq, and } from "drizzle-orm";

const router = Router();

type OpportunityRow = typeof opportunitiesTable.$inferSelect;
type ClientRow = typeof clientsTable.$inferSelect;
type PropertyRow = typeof propertiesTable.$inferSelect;

function rowToApi(row: OpportunityRow, client?: ClientRow | null, property?: PropertyRow | null) {
  return {
    id: row.id,
    userId: row.userId,
    title: row.title,
    type: row.type,
    score: row.score,
    potential: Number(row.potential),
    parties: row.parties ?? [],
    summary: row.summary,
    clientId: row.clientId ?? null,
    clientName: client?.name ?? null,
    propertyId: row.propertyId ?? null,
    propertyTitle: property?.title ?? null,
    createdAt: row.createdAt.toISOString(),
  };
}

router.get("/opportunities", requireAuth(), async (req, res) => {
  try {
    const userId = req.auth.userId!;
    const rows = await db
      .select({ opportunity: opportunitiesTable, client: clientsTable, property: propertiesTable })
      .from(opportunitiesTable)
      .leftJoin(clientsTable, eq(opportunitiesTable.clientId, clientsTable.id))
      .leftJoin(propertiesTable, eq(opportunitiesTable.propertyId, propertiesTable.id))
      .where(eq(opportunitiesTable.userId, userId))
      .orderBy(opportunitiesTable.score);
    res.json(rows.map(r => rowToApi(r.opportunity, r.client, r.property)));
  } catch {
    res.status(500).json({ error: "Failed to fetch opportunities" });
  }
});

router.post("/opportunities", requireAuth(), async (req, res) => {
  try {
    const userId = req.auth.userId!;
    const body = req.body;
    const [row] = await db.insert(opportunitiesTable).values({
      userId,
      title: body.title,
      type: body.type ?? "Match",
      score: body.score ?? 0,
      potential: String(body.potential ?? 0),
      parties: body.parties ?? [],
      summary: body.summary ?? "",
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
    res.status(500).json({ error: "Failed to create opportunity" });
  }
});

router.delete("/opportunities/:id", requireAuth(), async (req, res) => {
  try {
    const userId = req.auth.userId!;
    const { id } = req.params;
    const deleted = await db.delete(opportunitiesTable).where(and(eq(opportunitiesTable.id, id), eq(opportunitiesTable.userId, userId))).returning();
    if (!deleted.length) { res.status(404).json({ error: "Opportunity not found" }); return; }
    res.status(204).send();
  } catch {
    res.status(500).json({ error: "Failed to delete opportunity" });
  }
});

export default router;
