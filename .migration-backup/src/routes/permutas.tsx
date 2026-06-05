import { createFileRoute } from "@tanstack/react-router";
import { Plus, ArrowLeftRight, MapPin } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { swapAssets, fmtBRL } from "@/lib/nexiv-data";

export const Route = createFileRoute("/permutas")({
  head: () => ({ meta: [{ title: "Permutas · NEXIV" }] }),
  component: () => (
    <div className="px-8 py-8 space-y-6">
      <PageHeader
        eyebrow="Banco de ativos"
        title="Permutas"
        description="Imóveis, terrenos, veículos, empresas, créditos — qualquer ativo permutável vira oportunidade aqui."
        actions={
          <button className="inline-flex items-center gap-1.5 rounded-md bg-foreground px-3 py-1.5 text-[12px] font-medium text-background">
            <Plus className="h-3.5 w-3.5" /> Novo ativo
          </button>
        }
      />
      <div className="grid md:grid-cols-2 gap-4">
        {swapAssets.map((a) => (
          <div key={a.id} className="surface-card p-5 hover:border-border-strong transition-colors">
            <div className="flex items-start justify-between gap-4">
              <div className="flex gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-lg bg-emerald-soft text-emerald shrink-0">
                  <ArrowLeftRight className="h-4 w-4" strokeWidth={1.75} />
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{a.type}</div>
                  <div className="font-medium text-[15px] mt-0.5">{a.title}</div>
                  <div className="mt-1 flex items-center gap-1 text-[11px] text-muted-foreground">
                    <MapPin className="h-3 w-3" /> {a.city}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Valor</div>
                <div className="font-display text-[22px] leading-none">{fmtBRL(a.value)}</div>
              </div>
            </div>
            <p className="mt-4 text-[12px] text-muted-foreground leading-relaxed">{a.description}</p>
            <div className="mt-4 rounded-lg bg-muted/50 border border-border p-3">
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Aceita receber</div>
              <div className="mt-0.5 text-[12px]">{a.accepts}</div>
            </div>
            <button className="mt-3 w-full rounded-md border border-border py-1.5 text-[12px] hover:border-emerald hover:text-emerald">+ Adicionar ao Negócio</button>
          </div>
        ))}
      </div>
    </div>
  ),
});
