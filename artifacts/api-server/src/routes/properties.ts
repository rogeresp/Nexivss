import { Router } from "express";
import { requireAuth } from "@clerk/express";
import { db } from "@workspace/db";
import { propertiesTable, ownersTable } from "@workspace/db/schema";
import { eq, and } from "drizzle-orm";

const router = Router();

type PropertyRow = typeof propertiesTable.$inferSelect;
type OwnerRow = typeof ownersTable.$inferSelect;

function rowToApi(row: PropertyRow, owner?: OwnerRow | null) {
  return {
    id: row.id,
    userId: row.userId,
    title: row.title,
    category: row.category,
    price: Number(row.price),
    city: row.city,
    state: row.state,
    bedrooms: row.bedrooms ?? null,
    area: Number(row.area),
    ownerId: row.ownerId ?? null,
    ownerName: owner?.name ?? null,
    status: row.status,
    visibility: row.visibility,
    image: row.image ?? null,
    highlights: row.highlights ?? [],
    createdAt: row.createdAt.toISOString(),
  };
}

router.get("/properties", requireAuth(), async (req, res) => {
  try {
    const userId = req.auth.userId!;
    const rows = await db
      .select({
        property: propertiesTable,
        owner: ownersTable,
      })
      .from(propertiesTable)
      .leftJoin(ownersTable, eq(propertiesTable.ownerId, ownersTable.id))
      .where(eq(propertiesTable.userId, userId))
      .orderBy(propertiesTable.createdAt);

    res.json(rows.map(r => rowToApi(r.property, r.owner)));
  } catch {
    res.status(500).json({ error: "Failed to fetch properties" });
  }
});

router.post("/properties", requireAuth(), async (req, res) => {
  try {
    const userId = req.auth.userId!;
    const body = req.body;
    const [row] = await db.insert(propertiesTable).values({
      userId,
      title: body.title,
      category: body.category ?? "Apartamento",
      price: String(body.price ?? 0),
      city: body.city ?? "",
      state: body.state ?? "",
      bedrooms: body.bedrooms ?? null,
      area: String(body.area ?? 0),
      ownerId: body.ownerId ?? null,
      status: body.status ?? "Disponível",
      visibility: body.visibility ?? "Privado",
      image: body.image ?? null,
      highlights: body.highlights ?? [],
    }).returning();

    let owner: OwnerRow | null = null;
    if (row.ownerId) {
      const [o] = await db.select().from(ownersTable).where(eq(ownersTable.id, row.ownerId));
      owner = o ?? null;
    }
    res.status(201).json(rowToApi(row, owner));
  } catch {
    res.status(500).json({ error: "Failed to create property" });
  }
});

router.patch("/properties/:id", requireAuth(), async (req, res) => {
  try {
    const userId = req.auth.userId!;
    const { id } = req.params;
    const body = req.body;
    const update: Partial<typeof propertiesTable.$inferInsert> = {};
    if (body.title !== undefined) update.title = body.title;
    if (body.category !== undefined) update.category = body.category;
    if (body.price !== undefined) update.price = String(body.price);
    if (body.city !== undefined) update.city = body.city;
    if (body.state !== undefined) update.state = body.state;
    if (body.bedrooms !== undefined) update.bedrooms = body.bedrooms;
    if (body.area !== undefined) update.area = String(body.area);
    if (body.ownerId !== undefined) update.ownerId = body.ownerId;
    if (body.status !== undefined) update.status = body.status;
    if (body.visibility !== undefined) update.visibility = body.visibility;
    if (body.image !== undefined) update.image = body.image;
    if (body.highlights !== undefined) update.highlights = body.highlights;

    const [row] = await db.update(propertiesTable).set(update).where(and(eq(propertiesTable.id, id), eq(propertiesTable.userId, userId))).returning();
    if (!row) { res.status(404).json({ error: "Property not found" }); return; }

    let owner: OwnerRow | null = null;
    if (row.ownerId) {
      const [o] = await db.select().from(ownersTable).where(eq(ownersTable.id, row.ownerId));
      owner = o ?? null;
    }
    res.json(rowToApi(row, owner));
  } catch {
    res.status(500).json({ error: "Failed to update property" });
  }
});

router.delete("/properties/:id", requireAuth(), async (req, res) => {
  try {
    const userId = req.auth.userId!;
    const { id } = req.params;
    const deleted = await db.delete(propertiesTable).where(and(eq(propertiesTable.id, id), eq(propertiesTable.userId, userId))).returning();
    if (!deleted.length) { res.status(404).json({ error: "Property not found" }); return; }
    res.status(204).send();
  } catch {
    res.status(500).json({ error: "Failed to delete property" });
  }
});

export default router;
