import { ArrowUpRight, TrendingUp, Sparkles, Building2, Users, ArrowLeftRight, Briefcase, Flame } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { useGetDeals, useGetClients, useGetProperties, useGetSwaps, useGetOpportunities } from "@workspace/api-client-react";
import { fmtBRL, dealStages } from "@/lib/nexiv-data";
import { Link } from "wouter";

export default function Dashboard() {
  const { data: deals = [] } = useGetDeals();
  const { data: clients = [] } = useGetClients();
  const { data: properties = [] } = useGetProperties();
  const { data: swapAssets = [] } = useGetSwaps();
  const { data: opportunities = [] } = useGetOpportunities();

  const activeDeals = deals.filter(d => d.stage !== "Fechado");
  const hotClients = clients.filter(c => c.temperature === "quente");
  const pipelineTotal = deals.reduce((s, d) => s + d.value, 0);

  const stats = [
    { label: "Negócios ativos", value: activeDeals.length, delta: `${deals.length} total`, icon: Briefcase, tone: "emerald" as const },
    { label: "Pipeline total", value: fmtBRL(pipelineTotal), delta: `${activeDeals.length} em andamento`, icon: TrendingUp, tone: "ink" as const },
    { label: "Oportunidades IA", value: opportunities.length, delta: "no workspace", icon: Sparkles, tone: "amber" as const },
    { label: "Clientes quentes", value: hotClients.length, delta: "ligar hoje", icon: Flame, tone: "rose" as const },
  ];

  const stageTotals = dealStages.map(s => ({
    stage: s,
    count: deals.filter(d => d.stage === s).length,
    value: deals.filter(d => d.stage === s).reduce((a, b) => a + b.value, 0),
  }));
  const maxStage = Math.max(...stageTotals.map(s => s.value), 1);

  return (
    <div className="px-8 py-8 max-w-[1400px] mx-auto space-y-8">
      <PageHeader
        eyebrow="Centro de comando"
        title="Bom dia. Sua inteligência imobiliária está trabalhando."
        description={`${opportunities.length} oportunidade${opportunities.length !== 1 ? "s" : ""}, ${hotClients.length} cliente${hotClients.length !== 1 ? "s" : ""} quente${hotClients.length !== 1 ? "s" : ""} e ${fmtBRL(pipelineTotal)} em pipeline ativo.`}
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {stats.map((s) => (
          <div key={s.label} className="surface-card p-4 group hover:border-border-strong transition-colors">
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <div className="text-[11px] uppercase tracking-wider text-muted-foreground">{s.label}</div>
                <div className="font-display text-[32px] leading-none">{s.value}</div>
              </div>
              <div className={`grid h-8 w-8 place-items-center rounded-lg ${s.tone === "emerald" ? "bg-emerald-soft text-emerald" : s.tone === "amber" ? "bg-amber-soft text-amber" : s.tone === "rose" ? "bg-rose-soft text-rose" : "bg-foreground text-background"}`}>
                <s.icon className="h-4 w-4" strokeWidth={1.75} />
              </div>
            </div>
            <div className="mt-3 text-[11px] text-muted-foreground">{s.delta}</div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 surface-card p-5">
          <div className="flex items-center justify-between mb-5">
            <div>
              <div className="text-[11px] uppercase tracking-wider text-muted-foreground">Funil de vendas</div>
              <div className="font-display text-[22px] mt-0.5">Pipeline por etapa</div>
            </div>
            <Link to="/negocios" className="text-[12px] text-emerald hover:underline inline-flex items-center gap-1">Abrir Negócios <ArrowUpRight className="h-3 w-3" /></Link>
          </div>
          <div className="space-y-2.5">
            {stageTotals.map((s) => (
              <div key={s.stage} className="grid grid-cols-[110px_1fr_120px] items-center gap-3">
                <div className="text-[12px] text-muted-foreground">{s.stage}</div>
                <div className="h-7 rounded-md bg-muted relative overflow-hidden">
                  <div className="absolute inset-y-0 left-0 gradient-emerald rounded-md flex items-center px-2.5" style={{ width: `${(s.value / maxStage) * 100}%`, minWidth: s.count > 0 ? "40px" : "0" }}>
                    {s.count > 0 && <span className="text-[11px] font-medium text-emerald-foreground">{s.count}</span>}
                  </div>
                </div>
                <div className="text-right font-mono text-[12px] tabular-nums">{fmtBRL(s.value)}</div>
              </div>
            ))}
          </div>
          {deals.length === 0 && <div className="mt-4 text-center text-[12px] text-muted-foreground">Nenhum negócio ainda. Vá para Negócios para criar o primeiro.</div>}
        </div>

        <div className="surface-card p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="text-[11px] uppercase tracking-wider text-muted-foreground flex items-center gap-1.5"><Sparkles className="h-3 w-3 text-emerald" /> IA</div>
              <div className="font-display text-[22px] mt-0.5">Top oportunidades</div>
            </div>
          </div>
          {opportunities.length === 0 ? (
            <div className="py-8 text-center text-[12px] text-muted-foreground">Nenhuma oportunidade identificada.</div>
          ) : (
            <div className="space-y-3">
              {[...opportunities].sort((a, b) => b.score - a.score).slice(0, 3).map((o) => (
                <div key={o.id} className="rounded-lg border border-border p-3 hover:border-emerald hover:bg-emerald-soft/30 transition-colors group cursor-pointer">
                  <div className="flex items-start justify-between gap-2 mb-1.5">
                    <div className="text-[13px] font-medium leading-tight">{o.title}</div>
                    <div className="shrink-0 rounded-md bg-foreground text-background px-1.5 py-0.5 font-mono text-[10px]">{o.score}</div>
                  </div>
                  <div className="text-[11px] text-muted-foreground line-clamp-2">{o.summary}</div>
                  <div className="mt-2 flex items-center justify-between text-[10px]">
                    <span className="text-muted-foreground">{o.type}</span>
                    <span className="font-mono text-emerald">{fmtBRL(o.potential)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 surface-card p-5">
          <div className="text-[11px] uppercase tracking-wider text-muted-foreground mb-1">Atividades recentes</div>
          <div className="font-display text-[22px] mb-4">O que aconteceu hoje</div>
          <ul className="space-y-3 text-[13px]">
            {[
              { who: "Copiloto", what: "encontrou novo match 96% • Mariana ↔ Cobertura Jardins", when: "há 12 min", tone: "emerald" },
              { who: "Você", what: "moveu \"Casa Jurerê • family office\" para Contrato", when: "há 1h", tone: "ink" },
              { who: "Copiloto", what: "identificou permuta multi-partes • R$ 11 mi potenciais", when: "há 3h", tone: "emerald" },
              { who: "Rafael Tomé", what: "respondeu via WhatsApp — visita confirmada amanhã às 14h", when: "há 5h", tone: "sky" },
              { who: "Copiloto", what: "importou 47 imóveis de planilha XLSX • 2 erros sanados", when: "ontem", tone: "amber" },
            ].map((a, i) => (
              <li key={i} className="flex gap-3 items-start">
                <div className={`mt-1.5 h-1.5 w-1.5 rounded-full shrink-0 ${a.tone === "emerald" ? "bg-emerald" : a.tone === "sky" ? "bg-sky" : a.tone === "amber" ? "bg-amber" : "bg-foreground"}`} />
                <div className="flex-1"><span className="font-medium">{a.who}</span>{" "}<span className="text-muted-foreground">{a.what}</span></div>
                <div className="text-[11px] text-muted-foreground shrink-0 tabular-nums">{a.when}</div>
              </li>
            ))}
          </ul>
        </div>

        <div className="surface-card p-5">
          <div className="text-[11px] uppercase tracking-wider text-muted-foreground mb-3">Workspace</div>
          <div className="grid grid-cols-2 gap-2">
            {[
              { icon: Users, label: "Clientes", value: clients.length },
              { icon: Building2, label: "Imóveis", value: properties.length },
              { icon: ArrowLeftRight, label: "Permutas", value: swapAssets.length },
              { icon: Briefcase, label: "Negócios", value: deals.length },
            ].map((x) => (
              <div key={x.label} className="rounded-lg border border-border p-3">
                <x.icon className="h-4 w-4 text-muted-foreground" strokeWidth={1.75} />
                <div className="mt-2 font-display text-[26px] leading-none">{x.value}</div>
                <div className="mt-1 text-[11px] text-muted-foreground">{x.label}</div>
              </div>
            ))}
          </div>
          <div className="mt-4 rounded-lg gradient-emerald p-4 text-emerald-foreground">
            <div className="text-[11px] uppercase tracking-wider opacity-80">Sugestão do copiloto</div>
            <div className="mt-1 text-[13px] leading-snug">
              {hotClients.length > 0 ? `Você tem ${hotClients.length} cliente${hotClients.length > 1 ? "s" : ""} quente${hotClients.length > 1 ? "s" : ""} pendente${hotClients.length > 1 ? "s" : ""}. Quer que eu prepare os scripts?` : "Seu workspace está atualizado. Cadastre clientes e imóveis para gerar oportunidades automáticas."}
            </div>
            <button className="mt-3 rounded-md bg-emerald-foreground text-emerald px-3 py-1.5 text-[12px] font-medium">
              {hotClients.length > 0 ? "Preparar agora" : "Abrir Clientes"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
