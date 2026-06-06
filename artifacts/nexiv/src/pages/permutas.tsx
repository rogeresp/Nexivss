import { useState } from "react";
import { Plus, ArrowLeftRight, MapPin, Loader2, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { useGetSwaps, useCreateSwap, useDeleteSwap, getGetSwapsQueryKey, useGetProperties } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { fmtBRL } from "@/lib/nexiv-data";

const TIPOS = ["Imóvel","Terreno","Carro","Caminhão","Máquina","Embarcação","Empresa","Crédito","Material"];

function NovoAtivoModal({ onClose }: { onClose: () => void }) {
  const qc = useQueryClient();
  const { mutate, isPending } = useCreateSwap({ mutation: { onSuccess: () => { qc.invalidateQueries({ queryKey: getGetSwapsQueryKey() }); toast.success("Ativo criado!"); onClose(); }, onError: () => toast.error("Erro ao criar ativo.") } });
  const { data: properties = [] } = useGetProperties();
  const [f, setF] = useState({ type: "Imóvel", title: "", value: "", city: "", accepts: "", description: "", propertyId: "" });
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF(p => ({ ...p, [k]: e.target.value }));
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-md bg-background border border-border rounded-xl shadow-2xl p-6 space-y-4" onClick={e => e.stopPropagation()}>
        <h3 className="font-display text-[20px]">Novo ativo de permuta</h3>
        <div className="grid grid-cols-2 gap-3 text-[13px]">
          <div className="col-span-2"><label className="text-[11px] text-muted-foreground uppercase tracking-wider">Título *</label><input value={f.title} onChange={set("title")} className="mt-1 w-full border border-border rounded-md px-3 py-2 outline-none focus:border-emerald" /></div>
          <div><label className="text-[11px] text-muted-foreground uppercase tracking-wider">Tipo</label>
            <select value={f.type} onChange={set("type")} className="mt-1 w-full border border-border rounded-md px-3 py-2 outline-none focus:border-emerald bg-background">
              {TIPOS.map(t=><option key={t}>{t}</option>)}
            </select>
          </div>
          <div><label className="text-[11px] text-muted-foreground uppercase tracking-wider">Valor (R$)</label><input value={f.value} onChange={set("value")} type="number" className="mt-1 w-full border border-border rounded-md px-3 py-2 outline-none focus:border-emerald" /></div>
          <div className="col-span-2"><label className="text-[11px] text-muted-foreground uppercase tracking-wider">Cidade</label><input value={f.city} onChange={set("city")} className="mt-1 w-full border border-border rounded-md px-3 py-2 outline-none focus:border-emerald" /></div>
          {f.type === "Imóvel" && (
            <div className="col-span-2">
              <label className="text-[11px] text-muted-foreground uppercase tracking-wider">Vincular ao portfólio</label>
              <select value={f.propertyId} onChange={set("propertyId")} className="mt-1 w-full border border-border rounded-md px-3 py-2 outline-none focus:border-emerald bg-background">
                <option value="">— Nenhum imóvel do portfólio —</option>
                {properties.map(p => <option key={p.id} value={p.id}>{p.title}{p.city ? ` · ${p.city}` : ""}</option>)}
              </select>
            </div>
          )}
          <div className="col-span-2"><label className="text-[11px] text-muted-foreground uppercase tracking-wider">Aceita receber</label><input value={f.accepts} onChange={set("accepts")} className="mt-1 w-full border border-border rounded-md px-3 py-2 outline-none focus:border-emerald" /></div>
          <div className="col-span-2"><label className="text-[11px] text-muted-foreground uppercase tracking-wider">Descrição</label><textarea value={f.description} onChange={set("description")} rows={3} className="mt-1 w-full border border-border rounded-md px-3 py-2 outline-none focus:border-emerald resize-none" /></div>
        </div>
        <div className="flex gap-2 pt-2">
          <button onClick={onClose} className="flex-1 border border-border rounded-md py-2 text-[13px] hover:border-border-strong">Cancelar</button>
          <button disabled={isPending || !f.title} onClick={() => mutate({ data: { type: f.type, title: f.title, value: Number(f.value) || 0, city: f.city, accepts: f.accepts, description: f.description, propertyId: f.propertyId || undefined } })} className="flex-1 bg-foreground text-background rounded-md py-2 text-[13px] font-medium disabled:opacity-50 inline-flex items-center justify-center gap-2">
            {isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />} Criar ativo
          </button>
        </div>
      </div>
    </div>
  );
}

export default function PermutasPage() {
  const [showModal, setShowModal] = useState(false);
  const qc = useQueryClient();
  const { data: swapAssets = [], isLoading } = useGetSwaps();
  const { mutate: del } = useDeleteSwap({ mutation: { onSuccess: () => { qc.invalidateQueries({ queryKey: getGetSwapsQueryKey() }); toast.success("Ativo removido."); }, onError: () => toast.error("Erro ao remover.") } });

  return (
    <div className="px-8 py-8 space-y-6">
      {showModal && <NovoAtivoModal onClose={() => setShowModal(false)} />}
      <PageHeader
        eyebrow="Banco de ativos"
        title="Permutas"
        description="Imóveis, terrenos, veículos, empresas, créditos — qualquer ativo permutável vira oportunidade aqui."
        actions={
          <button onClick={() => setShowModal(true)} className="inline-flex items-center gap-1.5 rounded-md bg-foreground px-3 py-1.5 text-[12px] font-medium text-background">
            <Plus className="h-3.5 w-3.5" /> Novo ativo
          </button>
        }
      />
      {isLoading ? (
        <div className="flex items-center justify-center py-16 text-muted-foreground"><Loader2 className="h-5 w-5 animate-spin mr-2" /> Carregando...</div>
      ) : swapAssets.length === 0 ? (
        <div className="py-16 text-center text-muted-foreground text-[13px]">Nenhum ativo cadastrado. Clique em "Novo ativo" para começar.</div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {swapAssets.map((a) => (
            <div key={a.id} className="surface-card p-5 hover:border-border-strong transition-colors">
              <div className="flex items-start justify-between gap-4">
                <div className="flex gap-3">
                  <div className="grid h-10 w-10 place-items-center rounded-lg bg-emerald-soft text-emerald shrink-0"><ArrowLeftRight className="h-4 w-4" strokeWidth={1.75} /></div>
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{a.type}</div>
                    <div className="font-medium text-[15px] mt-0.5">{a.title}</div>
                    <div className="mt-1 flex items-center gap-1 text-[11px] text-muted-foreground"><MapPin className="h-3 w-3" /> {a.city}</div>
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Valor</div>
                  <div className="font-display text-[22px] leading-none">{fmtBRL(a.value)}</div>
                </div>
              </div>
              <p className="mt-4 text-[12px] text-muted-foreground leading-relaxed">{a.description}</p>
              <div className="mt-4 rounded-lg bg-muted/50 border border-border p-3">
                <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Aceita receber</div>
                <div className="mt-0.5 text-[12px]">{a.accepts}</div>
              </div>
              <div className="mt-3 flex gap-2">
                <button className="flex-1 rounded-md border border-border py-1.5 text-[12px] hover:border-emerald hover:text-emerald">+ Adicionar ao Negócio</button>
                <button onClick={() => del({ id: a.id })} className="grid h-8 w-8 place-items-center rounded-md border border-border text-muted-foreground hover:bg-rose/10 hover:text-rose hover:border-rose/30"><Trash2 className="h-3.5 w-3.5" /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
