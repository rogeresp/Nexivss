import { createFileRoute } from "@tanstack/react-router";
import { Plus, KeyRound, Building2 } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { owners, properties } from "@/lib/nexiv-data";

export const Route = createFileRoute("/proprietarios")({
  head: () => ({ meta: [{ title: "Proprietários · NEXIV" }] }),
  component: () => (
    <div className="px-8 py-8 space-y-6">
      <PageHeader
        eyebrow="Estoque"
        title="Proprietários"
        description="Quem detém os ativos do seu portfólio e quantos imóveis cada um já confiou a você."
        actions={
          <button className="inline-flex items-center gap-1.5 rounded-md bg-foreground px-3 py-1.5 text-[12px] font-medium text-background">
            <Plus className="h-3.5 w-3.5" /> Novo proprietário
          </button>
        }
      />
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
        {owners.map((o) => {
          const props = properties.filter(p => p.ownerId === o.id);
          return (
            <div key={o.id} className="surface-card p-5 hover:border-border-strong transition-colors">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="grid h-10 w-10 place-items-center rounded-lg bg-foreground text-background">
                    <KeyRound className="h-4 w-4" strokeWidth={1.75} />
                  </div>
                  <div>
                    <div className="font-medium text-[14px]">{o.name}</div>
                    <div className="text-[11px] text-muted-foreground">{o.city}, {o.state}</div>
                  </div>
                </div>
                <span className="rounded-md bg-emerald-soft text-emerald px-2 py-0.5 text-[11px] font-mono">{o.propertyCount}</span>
              </div>
              <div className="mt-4 space-y-1.5 text-[12px] text-muted-foreground">
                <div>{o.phone}</div>
                <div>{o.email}</div>
              </div>
              {props.length > 0 && (
                <div className="mt-4 pt-3 border-t border-border">
                  <div className="text-[10px] uppercase tracking-wider text-muted-foreground mb-2">Imóveis vinculados</div>
                  <div className="space-y-1.5">
                    {props.slice(0, 2).map(p => (
                      <div key={p.id} className="flex items-center gap-2 text-[12px]">
                        <Building2 className="h-3 w-3 text-muted-foreground" />
                        <span className="truncate">{p.title}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              <button className="mt-4 w-full rounded-md border border-border py-1.5 text-[12px] hover:border-emerald hover:text-emerald">+ Adicionar ao Negócio</button>
            </div>
          );
        })}
      </div>
    </div>
  ),
});
