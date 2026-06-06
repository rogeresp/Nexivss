import { useState } from "react";
import { Plus, KeyRound, Building2, Loader2, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { useGetOwners, useGetProperties, useCreateOwner, useDeleteOwner, getGetOwnersQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

function NovoProprietarioModal({ onClose }: { onClose: () => void }) {
  const qc = useQueryClient();
  const { mutate, isPending } = useCreateOwner({ mutation: { onSuccess: () => { qc.invalidateQueries({ queryKey: getGetOwnersQueryKey() }); toast.success("Proprietário criado!"); onClose(); }, onError: () => toast.error("Erro ao criar proprietário.") } });
  const [f, setF] = useState({ name: "", phone: "", email: "", city: "", state: "", notes: "" });
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF(p => ({ ...p, [k]: e.target.value }));
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-md bg-background border border-border rounded-xl shadow-2xl p-6 space-y-4" onClick={e => e.stopPropagation()}>
        <h3 className="font-display text-[20px]">Novo proprietário</h3>
        <div className="grid grid-cols-2 gap-3 text-[13px]">
          <div className="col-span-2"><label className="text-[11px] text-muted-foreground uppercase tracking-wider">Nome *</label><input value={f.name} onChange={set("name")} className="mt-1 w-full border border-border rounded-md px-3 py-2 outline-none focus:border-emerald" /></div>
          <div><label className="text-[11px] text-muted-foreground uppercase tracking-wider">Telefone</label><input value={f.phone} onChange={set("phone")} className="mt-1 w-full border border-border rounded-md px-3 py-2 outline-none focus:border-emerald" /></div>
          <div><label className="text-[11px] text-muted-foreground uppercase tracking-wider">E-mail</label><input value={f.email} onChange={set("email")} type="email" className="mt-1 w-full border border-border rounded-md px-3 py-2 outline-none focus:border-emerald" /></div>
          <div><label className="text-[11px] text-muted-foreground uppercase tracking-wider">Cidade</label><input value={f.city} onChange={set("city")} className="mt-1 w-full border border-border rounded-md px-3 py-2 outline-none focus:border-emerald" /></div>
          <div><label className="text-[11px] text-muted-foreground uppercase tracking-wider">Estado</label><input value={f.state} onChange={set("state")} maxLength={2} className="mt-1 w-full border border-border rounded-md px-3 py-2 outline-none focus:border-emerald" /></div>
        </div>
        <div className="flex gap-2 pt-2">
          <button onClick={onClose} className="flex-1 border border-border rounded-md py-2 text-[13px] hover:border-border-strong">Cancelar</button>
          <button disabled={isPending || !f.name} onClick={() => mutate({ data: { name: f.name, phone: f.phone, email: f.email, city: f.city, state: f.state } })} className="flex-1 bg-foreground text-background rounded-md py-2 text-[13px] font-medium disabled:opacity-50 inline-flex items-center justify-center gap-2">
            {isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />} Criar proprietário
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ProprietariosPage() {
  const [showModal, setShowModal] = useState(false);
  const qc = useQueryClient();
  const { data: owners = [], isLoading } = useGetOwners();
  const { data: properties = [] } = useGetProperties();
  const { mutate: del } = useDeleteOwner({ mutation: { onSuccess: () => { qc.invalidateQueries({ queryKey: getGetOwnersQueryKey() }); toast.success("Proprietário removido."); }, onError: (err: any) => { const msg = err?.response?.data?.error ?? "Erro ao remover proprietário."; toast.error(msg); } } });

  return (
    <div className="px-8 py-8 space-y-6">
      {showModal && <NovoProprietarioModal onClose={() => setShowModal(false)} />}
      <PageHeader
        eyebrow="Estoque"
        title="Proprietários"
        description="Quem detém os ativos do seu portfólio e quantos imóveis cada um já confiou a você."
        actions={
          <button onClick={() => setShowModal(true)} className="inline-flex items-center gap-1.5 rounded-md bg-foreground px-3 py-1.5 text-[12px] font-medium text-background">
            <Plus className="h-3.5 w-3.5" /> Novo proprietário
          </button>
        }
      />
      {isLoading ? (
        <div className="flex items-center justify-center py-16 text-muted-foreground"><Loader2 className="h-5 w-5 animate-spin mr-2" /> Carregando...</div>
      ) : owners.length === 0 ? (
        <div className="py-16 text-center text-muted-foreground text-[13px]">Nenhum proprietário cadastrado. Clique em "Novo proprietário" para começar.</div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
          {owners.map((o) => {
            const props = properties.filter(p => p.ownerId === o.id);
            return (
              <div key={o.id} className="surface-card p-5 hover:border-border-strong transition-colors">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="grid h-10 w-10 place-items-center rounded-lg bg-foreground text-background"><KeyRound className="h-4 w-4" strokeWidth={1.75} /></div>
                    <div>
                      <div className="font-medium text-[14px]">{o.name}</div>
                      <div className="text-[11px] text-muted-foreground">{o.city}{o.state ? `, ${o.state}` : ""}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="rounded-md bg-emerald-soft text-emerald px-2 py-0.5 text-[11px] font-mono">{props.length || o.propertyCount}</span>
                    <button onClick={() => del({ id: o.id })} className="grid h-7 w-7 place-items-center rounded-md text-muted-foreground hover:bg-rose/10 hover:text-rose"><Trash2 className="h-3 w-3" /></button>
                  </div>
                </div>
                <div className="mt-4 space-y-1.5 text-[12px] text-muted-foreground">
                  {o.phone && <div>{o.phone}</div>}
                  {o.email && <div>{o.email}</div>}
                </div>
                {props.length > 0 && (
                  <div className="mt-4 pt-3 border-t border-border">
                    <div className="text-[10px] uppercase tracking-wider text-muted-foreground mb-2">Imóveis vinculados</div>
                    <div className="space-y-1.5">
                      {props.slice(0, 2).map(p => (
                        <div key={p.id} className="flex items-center gap-2 text-[12px]"><Building2 className="h-3 w-3 text-muted-foreground" /><span className="truncate">{p.title}</span></div>
                      ))}
                    </div>
                  </div>
                )}
                <button className="mt-4 w-full rounded-md border border-border py-1.5 text-[12px] hover:border-emerald hover:text-emerald">+ Adicionar ao Negócio</button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
