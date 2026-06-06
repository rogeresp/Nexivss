import { Router } from "express";
import { requireAuth } from "@clerk/express";
import { db } from "@workspace/db";
import { clientsTable } from "@workspace/db/schema";
import { eq, and } from "drizzle-orm";

const router = Router();

function rowToApi(row: typeof clientsTable.$inferSelect) {
  return {
    id: row.id,
    userId: row.userId,
    name: row.name,
    phone: row.phone,
    email: row.email,
    city: row.city,
    state: row.state,
    interest: row.interest,
    budget: row.budget,
    status: row.status,
    temperature: row.temperature,
    notes: row.notes ?? null,
    createdAt: row.createdAt.toISOString(),
  };
}

router.get("/clients", requireAuth(), async (req, res) => {
  try {
    const userId = req.auth.userId!;
    const rows = await db.select().from(clientsTable).where(eq(clientsTable.userId, userId)).orderBy(clientsTable.createdAt);
    res.json(rows.map(rowToApi));
  } catch {
    res.status(500).json({ error: "Failed to fetch clients" });
  }
});

router.post("/clients", requireAuth(), async (req, res) => {
  try {
    const userId = req.auth.userId!;
    const body = req.body;
    const [row] = await db.insert(clientsTable).values({
      userId,
      name: body.name,
      phone: body.phone ?? "",
      email: body.email ?? "",
      city: body.city ?? "",
      state: body.state ?? "",
      interest: body.interest ?? "",
      budget: body.budget ?? "",
      status: body.status ?? "Lead Novo",
      temperature: body.temperature ?? "frio",
      notes: body.notes ?? null,
    }).returning();
    res.status(201).json(rowToApi(row));
  } catch {
    res.status(500).json({ error: "Failed to create client" });
  }
});

router.patch("/clients/:id", requireAuth(), async (req, res) => {
  try {
    const userId = req.auth.userId!;
    const { id } = req.params;
    const body = req.body;
    const update: Partial<typeof clientsTable.$inferInsert> = {};
    if (body.name !== undefined) update.name = body.name;
    if (body.phone !== undefined) update.phone = body.phone;
    if (body.email !== undefined) update.email = body.email;
    if (body.city !== undefined) update.city = body.city;
    if (body.state !== undefined) update.state = body.state;
    if (body.interest !== undefined) update.interest = body.interest;
    if (body.budget !== undefined) update.budget = body.budget;
    if (body.status !== undefined) update.status = body.status;
    if (body.temperature !== undefined) update.temperature = body.temperature;
    if (body.notes !== undefined) update.notes = body.notes;
    const [row] = await db.update(clientsTable).set(update).where(and(eq(clientsTable.id, id), eq(clientsTable.userId, userId))).returning();
    if (!row) { res.status(404).json({ error: "Client not found" }); return; }
    res.json(rowToApi(row));
  } catch {
    res.status(500).json({ error: "Failed to update client" });
  }
});

router.delete("/clients/:id", requireAuth(), async (req, res) => {
  try {
    const userId = req.auth.userId!;
    const { id } = req.params;
    const deleted = await db.delete(clientsTable).where(and(eq(clientsTable.id, id), eq(clientsTable.userId, userId))).returning();
    if (!deleted.length) { res.status(404).json({ error: "Client not found" }); return; }
    res.status(204).send();
  } catch {
    res.status(500).json({ error: "Failed to delete client" });
  }
});

export default router;
