import { useState } from "react";
import { Plus, MapPin, Bed, Ruler, Share2, Lock, Globe, Users2, Loader2, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { useGetProperties, useCreateProperty, useDeleteProperty, getGetPropertiesQueryKey, useGetOwners } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { fmtBRL } from "@/lib/nexiv-data";

const cats = ["Todos", "Apartamento", "Casa", "Terreno", "Área", "Comercial"];

function NovoImovelModal({ onClose }: { onClose: () => void }) {
  const qc = useQueryClient();
  const { mutate, isPending } = useCreateProperty({ mutation: { onSuccess: () => { qc.invalidateQueries({ queryKey: getGetPropertiesQueryKey() }); toast.success("Imóvel criado!"); onClose(); }, onError: () => toast.error("Erro ao criar imóvel.") } });
  const { data: owners = [] } = useGetOwners();
  const [f, setF] = useState({ title: "", category: "Apartamento", price: "", city: "", state: "", bedrooms: "", area: "", ownerId: "", status: "Disponível", visibility: "Privado", image: "" });
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF(p => ({ ...p, [k]: e.target.value }));
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-lg bg-background border border-border rounded-xl shadow-2xl p-6 space-y-4 max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <h3 className="font-display text-[20px]">Novo imóvel</h3>
        <div className="grid grid-cols-2 gap-3 text-[13px]">
          <div className="col-span-2"><label className="text-[11px] text-muted-foreground uppercase tracking-wider">Título *</label><input value={f.title} onChange={set("title")} className="mt-1 w-full border border-border rounded-md px-3 py-2 outline-none focus:border-emerald" /></div>
          <div className="col-span-2">
            <label className="text-[11px] text-muted-foreground uppercase tracking-wider">Proprietário</label>
            <select value={f.ownerId} onChange={set("ownerId")} className="mt-1 w-full border border-border rounded-md px-3 py-2 outline-none focus:border-emerald bg-background">
              <option value="">— Sem proprietário —</option>
              {owners.map(o => <option key={o.id} value={o.id}>{o.name}{o.city ? ` · ${o.city}` : ""}</option>)}
            </select>
            {owners.length === 0 && <p className="mt-1 text-[11px] text-muted-foreground">Cadastre um proprietário primeiro para vinculá-lo.</p>}
          </div>
          <div><label className="text-[11px] text-muted-foreground uppercase tracking-wider">Categoria</label>
            <select value={f.category} onChange={set("category")} className="mt-1 w-full border border-border rounded-md px-3 py-2 outline-none focus:border-emerald bg-background">
              {["Apartamento","Casa","Terreno","Condomínio","Prédio","Área","Comercial"].map(c=><option key={c}>{c}</option>)}
            </select>
          </div>
          <div><label className="text-[11px] text-muted-foreground uppercase tracking-wider">Valor (R$)</label><input value={f.price} onChange={set("price")} type="number" className="mt-1 w-full border border-border rounded-md px-3 py-2 outline-none focus:border-emerald" /></div>
          <div><label className="text-[11px] text-muted-foreground uppercase tracking-wider">Cidade</label><input value={f.city} onChange={set("city")} className="mt-1 w-full border border-border rounded-md px-3 py-2 outline-none focus:border-emerald" /></div>
          <div><label className="text-[11px] text-muted-foreground uppercase tracking-wider">Estado</label><input value={f.state} onChange={set("state")} maxLength={2} className="mt-1 w-full border border-border rounded-md px-3 py-2 outline-none focus:border-emerald" /></div>
          <div><label className="text-[11px] text-muted-foreground uppercase tracking-wider">Dormitórios</label><input value={f.bedrooms} onChange={set("bedrooms")} type="number" className="mt-1 w-full border border-border rounded-md px-3 py-2 outline-none focus:border-emerald" /></div>
          <div><label className="text-[11px] text-muted-foreground uppercase tracking-wider">Área (m²)</label><input value={f.area} onChange={set("area")} type="number" className="mt-1 w-full border border-border rounded-md px-3 py-2 outline-none focus:border-emerald" /></div>
          <div><label className="text-[11px] text-muted-foreground uppercase tracking-wider">Status</label>
            <select value={f.status} onChange={set("status")} className="mt-1 w-full border border-border rounded-md px-3 py-2 outline-none focus:border-emerald bg-background">
              {["Disponível","Em negociação","Vendido"].map(s=><option key={s}>{s}</option>)}
            </select>
          </div>
          <div><label className="text-[11px] text-muted-foreground uppercase tracking-wider">Visibilidade</label>
            <select value={f.visibility} onChange={set("visibility")} className="mt-1 w-full border border-border rounded-md px-3 py-2 outline-none focus:border-emerald bg-background">
              {["Privado","Imobiliária","Rede NEXIV"].map(v=><option key={v}>{v}</option>)}
            </select>
          </div>
          <div className="col-span-2"><label className="text-[11px] text-muted-foreground uppercase tracking-wider">URL da foto</label><input value={f.image} onChange={set("image")} placeholder="https://..." className="mt-1 w-full border border-border rounded-md px-3 py-2 outline-none focus:border-emerald" /></div>
        </div>
        <div className="flex gap-2 pt-2">
          <button onClick={onClose} className="flex-1 border border-border rounded-md py-2 text-[13px] hover:border-border-strong">Cancelar</button>
          <button disabled={isPending || !f.title} onClick={() => mutate({ data: { title: f.title, category: f.category, price: Number(f.price) || 0, city: f.city, state: f.state, bedrooms: f.bedrooms ? Number(f.bedrooms) : undefined, area: Number(f.area) || 0, ownerId: f.ownerId || undefined, status: f.status, visibility: f.visibility, image: f.image || undefined } })} className="flex-1 bg-foreground text-background rounded-md py-2 text-[13px] font-medium disabled:opacity-50 inline-flex items-center justify-center gap-2">
            {isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />} Criar imóvel
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ImoveisPage() {
  const [showModal, setShowModal] = useState(false);
  const [catFilter, setCatFilter] = useState("Todos");
  const qc = useQueryClient();
  const { data: properties = [], isLoading } = useGetProperties();
  const { mutate: del } = useDeleteProperty({ mutation: { onSuccess: () => { qc.invalidateQueries({ queryKey: getGetPropertiesQueryKey() }); toast.success("Imóvel removido."); }, onError: () => toast.error("Erro ao remover.") } });

  const filtered = catFilter === "Todos" ? properties : properties.filter(p => p.category === catFilter);

  return (
    <div className="px-8 py-8 space-y-6">
      {showModal && <NovoImovelModal onClose={() => setShowModal(false)} />}
      <PageHeader
        eyebrow="Portfólio"
        title="Imóveis"
        description="Privados, da imobiliária ou publicados na Rede NEXIV — visíveis para parcerias automáticas."
        actions={
          <button onClick={() => setShowModal(true)} className="inline-flex items-center gap-1.5 rounded-md bg-foreground px-3 py-1.5 text-[12px] font-medium text-background">
            <Plus className="h-3.5 w-3.5" /> Novo imóvel
          </button>
        }
      />
      <div className="flex gap-1.5 flex-wrap">
        {cats.map((c) => (
          <button key={c} onClick={() => setCatFilter(c)} className={`rounded-full px-3 py-1.5 text-[12px] border ${c === catFilter ? "bg-foreground text-background border-foreground" : "border-border bg-surface-elevated hover:border-border-strong"}`}>{c}</button>
        ))}
      </div>
      {isLoading ? (
        <div className="flex items-center justify-center py-16 text-muted-foreground"><Loader2 className="h-5 w-5 animate-spin mr-2" /> Carregando...</div>
      ) : filtered.length === 0 ? (
        <div className="py-16 text-center text-muted-foreground text-[13px]">Nenhum imóvel cadastrado. Clique em "Novo imóvel" para começar.</div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((p) => (
            <div key={p.id} className="group surface-card overflow-hidden hover:border-border-strong transition-colors">
              <div className="aspect-[16/10] overflow-hidden bg-muted relative">
                {p.image ? <img src={p.image} alt={p.title} className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500" /> : <div className="h-full w-full flex items-center justify-center text-muted-foreground text-[12px]">Sem foto</div>}
                <div className="absolute top-2.5 left-2.5 flex gap-1.5"><span className="rounded-md bg-background/95 backdrop-blur px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider">{p.category}</span></div>
                <div className="absolute top-2.5 right-2.5">
                  <span className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] backdrop-blur ${p.visibility === "Rede NEXIV" ? "bg-emerald/90 text-emerald-foreground" : p.visibility === "Imobiliária" ? "bg-foreground/90 text-background" : "bg-background/95"}`}>
                    {p.visibility === "Rede NEXIV" ? <Globe className="h-2.5 w-2.5" /> : p.visibility === "Imobiliária" ? <Users2 className="h-2.5 w-2.5" /> : <Lock className="h-2.5 w-2.5" />}{p.visibility}
                  </span>
                </div>
              </div>
              <div className="p-4 space-y-2.5">
                <div>
                  <div className="font-medium leading-tight">{p.title}</div>
                  <div className="mt-1 flex items-center gap-1 text-[11px] text-muted-foreground"><MapPin className="h-3 w-3" /> {p.city}{p.state ? `, ${p.state}` : ""}</div>
                </div>
                <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
                  {p.bedrooms && <span className="inline-flex items-center gap-1"><Bed className="h-3 w-3" />{p.bedrooms} dorm.</span>}
                  {p.area > 0 && <span className="inline-flex items-center gap-1"><Ruler className="h-3 w-3" />{p.area}m²</span>}
                </div>
                {(p.highlights ?? []).length > 0 && <div className="flex flex-wrap gap-1">{(p.highlights ?? []).slice(0, 3).map(h => <span key={h} className="rounded-full bg-muted px-2 py-0.5 text-[10px] text-muted-foreground">{h}</span>)}</div>}
                {p.ownerName && <div className="text-[11px] text-muted-foreground"><span className="font-medium text-foreground">Prop.:</span> {p.ownerName}</div>}
                <div className="flex items-end justify-between pt-2 border-t border-border">
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Valor</div>
                    <div className="font-display text-[22px] leading-none">{fmtBRL(p.price)}</div>
                  </div>
                  <div className="flex gap-1">
                    <button className="grid h-8 w-8 place-items-center rounded-md border border-border text-muted-foreground hover:text-foreground hover:border-border-strong"><Share2 className="h-3.5 w-3.5" /></button>
                    <button onClick={() => del({ id: p.id })} className="grid h-8 w-8 place-items-center rounded-md border border-border text-muted-foreground hover:bg-rose/10 hover:text-rose hover:border-rose/30"><Trash2 className="h-3.5 w-3.5" /></button>
                    <button className="rounded-md bg-foreground text-background px-2.5 py-1.5 text-[11px] font-medium">+ Negócio</button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
