import { createFileRoute } from "@tanstack/react-router";
import { Plus, Search, Flame, MessageCircle, Phone, Mail, Filter } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { clients } from "@/lib/nexiv-data";

export const Route = createFileRoute("/clientes")({
  head: () => ({ meta: [{ title: "Clientes · NEXIV" }] }),
  component: ClientesPage,
});

const tempColor = {
  quente: "bg-rose text-background",
  morno: "bg-amber text-background",
  frio: "bg-muted text-muted-foreground border border-border",
};

function ClientesPage() {
  return (
    <div className="px-8 py-8 space-y-6">
      <PageHeader
        eyebrow="Pipeline humano"
        title="Clientes"
        description="Quem está comprando, quem está esperando, quem precisa de uma ligação agora."
        actions={
          <button className="inline-flex items-center gap-1.5 rounded-md bg-foreground px-3 py-1.5 text-[12px] font-medium text-background">
            <Plus className="h-3.5 w-3.5" /> Novo cliente
          </button>
        }
      />

      <div className="flex items-center gap-2">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <input placeholder="Buscar por nome, interesse, cidade…" className="h-9 w-full rounded-md border border-border bg-surface-elevated pl-8 pr-3 text-[13px] outline-none focus:border-emerald" />
        </div>
        <button className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface-elevated px-3 py-1.5 text-[12px]">
          <Filter className="h-3.5 w-3.5" /> Quentes
        </button>
        <button className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface-elevated px-3 py-1.5 text-[12px]">
          Status
        </button>
      </div>

      <div className="surface-card overflow-hidden">
        <table className="w-full text-[13px]">
          <thead className="bg-surface text-[11px] uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="text-left font-medium px-4 py-2.5">Cliente</th>
              <th className="text-left font-medium px-4 py-2.5">Interesse</th>
              <th className="text-left font-medium px-4 py-2.5">Faixa</th>
              <th className="text-left font-medium px-4 py-2.5">Cidade</th>
              <th className="text-left font-medium px-4 py-2.5">Status</th>
              <th className="text-left font-medium px-4 py-2.5">Temp.</th>
              <th className="text-right font-medium px-4 py-2.5">Ações</th>
            </tr>
          </thead>
          <tbody>
            {clients.map((c) => (
              <tr key={c.id} className="border-t border-border hover:bg-muted/50">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2.5">
                    <div className="grid h-8 w-8 place-items-center rounded-full bg-foreground text-background text-[11px] font-medium">
                      {c.name.split(" ").map(p => p[0]).slice(0, 2).join("")}
                    </div>
                    <div>
                      <div className="font-medium">{c.name}</div>
                      <div className="text-[11px] text-muted-foreground">{c.email}</div>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3">{c.interest}</td>
                <td className="px-4 py-3 font-mono tabular-nums">{c.budget}</td>
                <td className="px-4 py-3 text-muted-foreground">{c.city}, {c.state}</td>
                <td className="px-4 py-3">
                  <span className="rounded-md border border-border bg-surface px-2 py-0.5 text-[11px]">{c.status}</span>
                </td>
                <td className="px-4 py-3">
                  <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium ${tempColor[c.temperature]}`}>
                    {c.temperature === "quente" && <Flame className="h-2.5 w-2.5" />}
                    {c.temperature}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-1">
                    <button className="grid h-7 w-7 place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"><MessageCircle className="h-3.5 w-3.5" /></button>
                    <button className="grid h-7 w-7 place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"><Phone className="h-3.5 w-3.5" /></button>
                    <button className="grid h-7 w-7 place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"><Mail className="h-3.5 w-3.5" /></button>
                    <button className="ml-1 rounded-md bg-foreground text-background px-2 py-1 text-[11px] font-medium hover:bg-foreground/90">+ Negócio</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
