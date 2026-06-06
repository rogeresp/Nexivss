---
name: NEXIV FK Relationships
description: Entity FK wiring between Proprietário→Imóvel, Cliente→Negócio, etc.
---
FK relationships implemented:
- properties.ownerId → UUID FK to owners (nullable, onDelete: set null)
  - Required manual `ALTER TABLE properties ALTER COLUMN owner_id TYPE uuid USING owner_id::uuid` before drizzle push
  - API returns ownerName via LEFT JOIN
- deals.clientId → UUID FK to clients (nullable, onDelete: set null)
- deals.propertyId → UUID FK to properties (nullable, onDelete: set null)
- swaps.propertyId → UUID FK to properties (nullable, onDelete: set null)
- opportunities.clientId → UUID FK to clients (nullable, onDelete: set null)
- opportunities.propertyId → UUID FK to properties (nullable, onDelete: set null)
- owners DELETE returns 409 {error, count} when owner has linked properties

Frontend wiring:
- imoveis.tsx: owner dropdown in NovoImovelModal, shows ownerName on cards
- negocios.tsx: DealPanel has client/property dropdowns replacing "Em breve" section; cards show clientName/propertyTitle
- proprietarios.tsx: delete handles 409 with specific error message
- permutas.tsx: NovoAtivoModal links to portfolio property when type="Imóvel"
- oportunidades.tsx: shows clientName/propertyTitle badges on opportunity cards

**Why:** Real estate CRM requires proper entity relationships for professional workflow.
