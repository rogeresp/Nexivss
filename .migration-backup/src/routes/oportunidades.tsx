import { createFileRoute } from "@tanstack/react-router";
import { Sparkles, Zap, Users2, ArrowRight } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { opportunities, fmtBRL } from "@/lib/nexiv-data";

export const Route = createFileRoute("/oportunidades")({
  head: () => ({ meta: [{ title: "Oportunidades IA · NEXIV" }] }),
  component: () => {
    const typeColor: Record<string, string> = {
      Match: "bg-emerald-soft text-emerald",
      Permuta: "bg-amber-soft text-amber",
      Parceria: "bg-sky-soft text-sky",
      Incorporação: "bg-foreground text-background",
      "Multi-partes": "gradient-emerald text-emerald-foreground",
    };

    return (
      <div className="px-8 py-8 space-y-6">
        <PageHeader
          eyebrow="Motor de matches"
          title="Oportunidades geradas pela IA"
          description="O copiloto cruza continuamente clientes, proprietários, imóveis, ativos e a rede de corretores em busca de operações possíveis."
          actions={
            <button className="inline-flex items-center gap-1.5 rounded-md gradient-emerald text-emerald-foreground px-3 py-1.5 text-[12px] font-medium">
              <Zap className="h-3.5 w-3.5" /> Re-analisar workspace
            </button>
          }
        />

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { l: "Matches diretos", v: opportunities.filter(o => o.type === "Match").length },
            { l: "Multi-partes", v: opportunities.filter(o => o.type === "Multi-partes").length },
            { l: "Parcerias na rede", v: opportunities.filter(o => o.type === "Parceria").length },
            { l: "Potencial total", v: fmtBRL(opportunities.reduce((s, o) => s + o.potential, 0)) },
          ].map((x) => (
            <div key={x.l} className="surface-card p-4">
              <div className="text-[11px] uppercase tracking-wider text-muted-foreground">{x.l}</div>
              <div className="mt-1 font-display text-[28px] leading-none">{x.v}</div>
            </div>
          ))}
        </div>

        <div className="space-y-3">
          {opportunities.map((o) => (
            <div key={o.id} className="surface-card p-5 hover:border-emerald transition-colors group">
              <div className="flex items-start gap-4">
                <div className="grid h-12 w-12 place-items-center rounded-xl gradient-emerald text-emerald-foreground shrink-0">
                  <Sparkles className="h-5 w-5" strokeWidth={1.75} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`rounded-md px-2 py-0.5 text-[10px] uppercase tracking-wider ${typeColor[o.type]}`}>{o.type}</span>
                    <span className="text-[11px] text-muted-foreground inline-flex items-center gap-1">
                      <Users2 className="h-3 w-3" /> {o.parties.join(" · ")}
                    </span>
                  </div>
                  <div className="font-display text-[22px] leading-tight">{o.title}</div>
                  <p className="mt-1.5 text-[13px] text-muted-foreground leading-relaxed max-w-2xl">{o.summary}</p>
                </div>
                <div className="text-right shrink-0 space-y-2">
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Score IA</div>
                    <div className="font-display text-[36px] leading-none">{o.score}</div>
                  </div>
                  <div className="font-mono text-[13px] text-emerald tabular-nums">{fmtBRL(o.potential)}</div>
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-border flex items-center justify-between">
                <div className="flex gap-2">
                  <button className="rounded-md border border-border px-3 py-1.5 text-[12px] hover:border-border-strong">Ver detalhes</button>
                  <button className="rounded-md border border-border px-3 py-1.5 text-[12px] hover:border-border-strong">Dispensar</button>
                </div>
                <button className="inline-flex items-center gap-1.5 rounded-md bg-foreground text-background px-3 py-1.5 text-[12px] font-medium hover:bg-foreground/90">
                  Criar negócio <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  },
});
