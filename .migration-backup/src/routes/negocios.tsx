import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Plus, Filter, LayoutGrid, X, Trash2, Loader2, Flame, Snowflake, ThermometerSun, Users2 } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { PageHeader } from "@/components/page-header";
import { supabase, DEAL_STAGES, TEMP_COLORS, fmtBRL, type Deal, type DealStage, type DealTemperature } from "@/lib/db";
import { useAuth } from "@/hooks/use-auth";
import { toast } from "sonner";

export const Route = createFileRoute("/negocios")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Negócios · NEXIV" },
      { name: "description", content: "Quadro Kanban de negócios — o centro de toda a plataforma." },
    ],
  }),
  component: NegociosPage,
});

function NegociosPage() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [dragging, setDragging] = useState<string | null>(null);
  const [openDeal, setOpenDeal] = useState<Deal | null>(null);

  const { data: deals = [], isLoading } = useQuery({
    queryKey: ["deals"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("deals")
        .select("*")
        .order("position", { ascending: true })
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as Deal[];
    },
    enabled: !!user,
  });

  // Realtime
  useEffect(() => {
    const ch = supabase
      .channel("deals-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "deals" }, () => {
        qc.invalidateQueries({ queryKey: ["deals"] });
      })
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [qc]);

  const createDeal = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error("Não autenticado");
      const { data, error } = await supabase
        .from("deals")
        .insert({
          user_id: user.id,
          title: "Novo Negócio",
          stage: "Oportunidade",
          temperature: "frio",
        })
        .select()
        .single();
      if (error) throw error;
      return data as Deal;
    },
    onSuccess: (d) => {
      qc.invalidateQueries({ queryKey: ["deals"] });
      setOpenDeal(d);
      toast.success("Negócio criado");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const updateDeal = useMutation({
    mutationFn: async (patch: Partial<Deal> & { id: string }) => {
      const { id, ...rest } = patch;
      const { error } = await supabase.from("deals").update(rest).eq("id", id);
      if (error) throw error;
    },
    onMutate: async (patch) => {
      await qc.cancelQueries({ queryKey: ["deals"] });
      const prev = qc.getQueryData<Deal[]>(["deals"]);
      qc.setQueryData<Deal[]>(["deals"], (xs) =>
        (xs ?? []).map((d) => (d.id === patch.id ? { ...d, ...patch } : d)),
      );
      return { prev };
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.prev) qc.setQueryData(["deals"], ctx.prev);
      toast.error("Não foi possível atualizar");
    },
    onSettled: () => qc.invalidateQueries({ queryKey: ["deals"] }),
  });

  const deleteDeal = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("deals").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["deals"] });
      setOpenDeal(null);
      toast.success("Negócio removido");
    },
  });

  const onDrop = (stage: DealStage) => {
    if (!dragging) return;
    const d = deals.find((x) => x.id === dragging);
    if (d && d.stage !== stage) {
      // map stage → suggested temperature
      const tempByStage: Record<DealStage, DealTemperature> = {
        Oportunidade: d.temperature,
        "Em análise": d.temperature === "frio" ? "morno" : d.temperature,
        Negociação: "morno",
        Proposta: "quente",
        Contrato: "quente",
        Fechado: "quente",
      };
      updateDeal.mutate({ id: d.id, stage, temperature: tempByStage[stage] });
    }
    setDragging(null);
  };

  return (
    <div className="px-8 py-8 space-y-6">
      <PageHeader
        eyebrow="Operação central"
        title="Negócios"
        description="Tudo converge para cá: clientes, proprietários, imóveis, ativos e parceiros se encontram em um único pipeline."
        actions={
          <>
            <button className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface-elevated px-3 py-1.5 text-[12px] hover:border-border-strong">
              <Filter className="h-3.5 w-3.5" /> Filtros
            </button>
            <div className="flex rounded-md border border-border bg-surface-elevated">
              <button className="px-2.5 py-1.5 bg-muted"><LayoutGrid className="h-3.5 w-3.5" /></button>
            </div>
            <button
              onClick={() => createDeal.mutate()}
              disabled={createDeal.isPending}
              className="inline-flex items-center gap-1.5 rounded-md bg-foreground px-3 py-1.5 text-[12px] font-medium text-background hover:bg-foreground/90 disabled:opacity-50"
            >
              {createDeal.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
              Novo negócio
            </button>
          </>
        }
      />

      {/* Temperature legend */}
      <div className="flex items-center gap-4 text-[11px] text-muted-foreground">
        <span className="inline-flex items-center gap-1.5"><span className="inline-block h-2 w-2 rounded-full bg-sky" /> Frio</span>
        <span className="inline-flex items-center gap-1.5"><span className="inline-block h-2 w-2 rounded-full bg-amber" /> Morno</span>
        <span className="inline-flex items-center gap-1.5"><span className="inline-block h-2 w-2 rounded-full bg-rose" /> Quente</span>
      </div>

      {isLoading ? (
        <div className="grid place-items-center py-20"><Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /></div>
      ) : (
        <div className="flex gap-3 overflow-x-auto scrollbar-thin pb-4 -mx-8 px-8">
          {DEAL_STAGES.map((stage) => {
            const list = deals.filter((d) => d.stage === stage);
            const total = list.reduce((s, d) => s + Number(d.value), 0);
            return (
              <div
                key={stage}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => onDrop(stage)}
                className="w-[300px] shrink-0 rounded-xl bg-surface border border-border p-2.5 flex flex-col"
              >
                <div className="flex items-center justify-between px-1 mb-2.5">
                  <div className="flex items-center gap-2">
                    <span className="text-[12px] font-medium">{stage}</span>
                    <span className="text-[11px] text-muted-foreground">{list.length}</span>
                  </div>
                  <span className="font-mono text-[10px] text-muted-foreground tabular-nums">{fmtBRL(total)}</span>
                </div>

                <div className="space-y-2 min-h-[60px]">
                  {list.map((d) => {
                    const temp = TEMP_COLORS[d.temperature];
                    return (
                      <div
                        key={d.id}
                        draggable
                        onDragStart={() => setDragging(d.id)}
                        onDragEnd={() => setDragging(null)}
                        onClick={() => setOpenDeal(d)}
                        className={`group relative rounded-lg border border-border bg-surface-elevated p-3 cursor-grab active:cursor-grabbing hover:border-emerald hover:shadow-soft transition-all overflow-hidden ${dragging === d.id ? "opacity-40 scale-95" : ""}`}
                      >
                        <span className={`absolute inset-y-0 left-0 w-1 ${temp.bar}`} />
                        <div className="pl-1">
                          <div className="flex items-start justify-between gap-2 mb-2">
                            <div className="text-[13px] font-medium leading-tight flex-1">{d.title}</div>
                            <span className={`shrink-0 rounded px-1.5 py-0.5 text-[9px] uppercase tracking-wider font-medium ${temp.chip}`}>
                              {temp.label}
                            </span>
                          </div>
                          <div className="font-mono text-[14px] tabular-nums">{fmtBRL(Number(d.value))}</div>
                          <div className="mt-2.5 flex items-center justify-between text-[11px] text-muted-foreground">
                            <span className="inline-flex items-center gap-1">
                              <Users2 className="h-3 w-3" /> {d.participants}
                            </span>
                            {d.tag && <span className="rounded bg-muted px-1.5 py-0.5">{d.tag}</span>}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  <button
                    onClick={() => {
                      if (!user) return;
                      supabase.from("deals").insert({
                        user_id: user.id,
                        title: "Novo Negócio",
                        stage,
                        temperature: "frio" as DealTemperature,
                      }).select().single().then(({ data, error }) => {
                        if (error) toast.error(error.message);
                        else {
                          qc.invalidateQueries({ queryKey: ["deals"] });
                          if (data) setOpenDeal(data as Deal);
                        }
                      });
                    }}
                    className="w-full rounded-lg border border-dashed border-border py-2 text-[11px] text-muted-foreground hover:border-emerald hover:text-emerald transition-colors"
                  >
                    + Adicionar
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {openDeal && (
        <DealPanel
          deal={openDeal}
          onClose={() => setOpenDeal(null)}
          onUpdate={(patch) => updateDeal.mutate({ id: openDeal.id, ...patch })}
          onDelete={() => deleteDeal.mutate(openDeal.id)}
        />
      )}
    </div>
  );
}

function DealPanel({
  deal,
  onClose,
  onUpdate,
  onDelete,
}: {
  deal: Deal;
  onClose: () => void;
  onUpdate: (p: Partial<Deal>) => void;
  onDelete: () => void;
}) {
  const [title, setTitle] = useState(deal.title);
  const [value, setValue] = useState(String(deal.value));
  const [notes, setNotes] = useState(deal.notes ?? "");
  const [stage, setStage] = useState<DealStage>(deal.stage);
  const [temperature, setTemperature] = useState<DealTemperature>(deal.temperature);

  useEffect(() => {
    setTitle(deal.title);
    setValue(String(deal.value));
    setNotes(deal.notes ?? "");
    setStage(deal.stage);
    setTemperature(deal.temperature);
  }, [deal.id]);

  const save = () => {
    onUpdate({
      title,
      value: Number(value) || 0,
      notes,
      stage,
      temperature,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="flex-1 bg-foreground/40 backdrop-blur-sm" onClick={onClose} />
      <aside className="w-full max-w-md bg-surface-elevated border-l border-border overflow-y-auto">
        <div className="sticky top-0 bg-surface-elevated border-b border-border px-5 py-3 flex items-center justify-between">
          <div className="text-[11px] uppercase tracking-wider text-muted-foreground">Negócio</div>
          <button onClick={onClose} className="grid h-7 w-7 place-items-center rounded-md hover:bg-muted">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="p-5 space-y-5">
          <div>
            <label className="text-[11px] uppercase tracking-wider text-muted-foreground">Título</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-[14px] focus:border-emerald outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] uppercase tracking-wider text-muted-foreground">Valor (R$)</label>
              <input
                type="number"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-[14px] font-mono focus:border-emerald outline-none"
              />
            </div>
            <div>
              <label className="text-[11px] uppercase tracking-wider text-muted-foreground">Etapa</label>
              <select
                value={stage}
                onChange={(e) => setStage(e.target.value as DealStage)}
                className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-[14px] focus:border-emerald outline-none"
              >
                {DEAL_STAGES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="text-[11px] uppercase tracking-wider text-muted-foreground">Temperatura</label>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {(["frio", "morno", "quente"] as DealTemperature[]).map((t) => {
                const c = TEMP_COLORS[t];
                const Icon = t === "frio" ? Snowflake : t === "morno" ? ThermometerSun : Flame;
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTemperature(t)}
                    className={`rounded-md border px-3 py-2 text-[12px] inline-flex items-center justify-center gap-1.5 transition-colors ${
                      temperature === t ? `${c.chip} border-transparent font-medium` : "border-border bg-background hover:border-border-strong"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" /> {c.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="text-[11px] uppercase tracking-wider text-muted-foreground">Observações</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={5}
              className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-[13px] focus:border-emerald outline-none resize-none"
              placeholder="Detalhes, próximos passos, partes envolvidas..."
            />
          </div>

          <div className="rounded-lg border border-border bg-surface p-4">
            <div className="text-[11px] uppercase tracking-wider text-muted-foreground mb-1">Workspace do negócio</div>
            <div className="text-[12px] text-muted-foreground">
              Em breve: vincular clientes, proprietários, imóveis, permutas e parceiros a este negócio.
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-border">
            <button
              onClick={onDelete}
              className="inline-flex items-center gap-1.5 text-[12px] text-rose hover:underline"
            >
              <Trash2 className="h-3.5 w-3.5" /> Remover
            </button>
            <button
              onClick={save}
              className="rounded-md bg-foreground text-background px-4 py-2 text-[13px] font-medium hover:bg-foreground/90"
            >
              Salvar alterações
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}
