import { useState } from "react";
import { Plus, Search, Flame, MessageCircle, Phone, Mail, Filter, Loader2, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { useGetClients, useCreateClient, useDeleteClient, getGetClientsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

const tempColor = {
  quente: "bg-rose text-background",
  morno: "bg-amber text-background",
  frio: "bg-muted text-muted-foreground border border-border",
};

const STATUSES = ["Lead Novo", "Contatado", "Interessado", "Visita", "Proposta", "Fechado"];

function NovoClienteModal({ onClose }: { onClose: () => void }) {
  const qc = useQueryClient();
  const { mutate, isPending } = useCreateClient({ mutation: { onSuccess: () => { qc.invalidateQueries({ queryKey: getGetClientsQueryKey() }); toast.success("Cliente criado!"); onClose(); }, onError: () => toast.error("Erro ao criar cliente.") } });
  const [f, setF] = useState({ name: "", phone: "", email: "", city: "", state: "", interest: "", budget: "", status: "Lead Novo", temperature: "frio" });
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF(p => ({ ...p, [k]: e.target.value }));
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-md bg-background border border-border rounded-xl shadow-2xl p-6 space-y-4" onClick={e => e.stopPropagation()}>
        <h3 className="font-display text-[20px]">Novo cliente</h3>
        <div className="grid grid-cols-2 gap-3 text-[13px]">
          <div className="col-span-2"><label className="text-[11px] text-muted-foreground uppercase tracking-wider">Nome *</label><input value={f.name} onChange={set("name")} className="mt-1 w-full border border-border rounded-md px-3 py-2 outline-none focus:border-emerald" /></div>
          <div><label className="text-[11px] text-muted-foreground uppercase tracking-wider">Telefone</label><input value={f.phone} onChange={set("phone")} className="mt-1 w-full border border-border rounded-md px-3 py-2 outline-none focus:border-emerald" /></div>
          <div><label className="text-[11px] text-muted-foreground uppercase tracking-wider">E-mail</label><input value={f.email} onChange={set("email")} type="email" className="mt-1 w-full border border-border rounded-md px-3 py-2 outline-none focus:border-emerald" /></div>
          <div><label className="text-[11px] text-muted-foreground uppercase tracking-wider">Cidade</label><input value={f.city} onChange={set("city")} className="mt-1 w-full border border-border rounded-md px-3 py-2 outline-none focus:border-emerald" /></div>
          <div><label className="text-[11px] text-muted-foreground uppercase tracking-wider">Estado</label><input value={f.state} onChange={set("state")} maxLength={2} className="mt-1 w-full border border-border rounded-md px-3 py-2 outline-none focus:border-emerald" /></div>
          <div className="col-span-2"><label className="text-[11px] text-muted-foreground uppercase tracking-wider">Interesse</label><input value={f.interest} onChange={set("interest")} className="mt-1 w-full border border-border rounded-md px-3 py-2 outline-none focus:border-emerald" /></div>
          <div><label className="text-[11px] text-muted-foreground uppercase tracking-wider">Faixa de investimento</label><input value={f.budget} onChange={set("budget")} className="mt-1 w-full border border-border rounded-md px-3 py-2 outline-none focus:border-emerald" /></div>
          <div><label className="text-[11px] text-muted-foreground uppercase tracking-wider">Temperatura</label>
            <select value={f.temperature} onChange={set("temperature")} className="mt-1 w-full border border-border rounded-md px-3 py-2 outline-none focus:border-emerald bg-background">
              <option value="frio">Frio</option><option value="morno">Morno</option><option value="quente">Quente</option>
            </select>
          </div>
          <div className="col-span-2"><label className="text-[11px] text-muted-foreground uppercase tracking-wider">Status</label>
            <select value={f.status} onChange={set("status")} className="mt-1 w-full border border-border rounded-md px-3 py-2 outline-none focus:border-emerald bg-background">
              {STATUSES.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
        </div>
        <div className="flex gap-2 pt-2">
          <button onClick={onClose} className="flex-1 border border-border rounded-md py-2 text-[13px] hover:border-border-strong">Cancelar</button>
          <button disabled={isPending || !f.name} onClick={() => mutate({ data: { name: f.name, phone: f.phone, email: f.email, city: f.city, state: f.state, interest: f.interest, budget: f.budget, status: f.status, temperature: f.temperature } })} className="flex-1 bg-foreground text-background rounded-md py-2 text-[13px] font-medium disabled:opacity-50 inline-flex items-center justify-center gap-2">
            {isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />} Criar cliente
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ClientesPage() {
  const [showModal, setShowModal] = useState(false);
  const [search, setSearch] = useState("");
  const qc = useQueryClient();
  const { data: clients = [], isLoading } = useGetClients();
  const { mutate: del } = useDeleteClient({ mutation: { onSuccess: () => { qc.invalidateQueries({ queryKey: getGetClientsQueryKey() }); toast.success("Cliente removido."); }, onError: () => toast.error("Erro ao remover.") } });

  const filtered = clients.filter(c => !search || c.name.toLowerCase().includes(search.toLowerCase()) || c.email.toLowerCase().includes(search.toLowerCase()) || c.city.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="px-8 py-8 space-y-6">
      {showModal && <NovoClienteModal onClose={() => setShowModal(false)} />}
      <PageHeader
        eyebrow="Pipeline humano"
        title="Clientes"
        description="Quem está comprando, quem está esperando, quem precisa de uma ligação agora."
        actions={
          <button onClick={() => setShowModal(true)} className="inline-flex items-center gap-1.5 rounded-md bg-foreground px-3 py-1.5 text-[12px] font-medium text-background">
            <Plus className="h-3.5 w-3.5" /> Novo cliente
          </button>
        }
      />

      <div className="flex items-center gap-2">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar por nome, interesse, cidade…" className="h-9 w-full rounded-md border border-border bg-surface-elevated pl-8 pr-3 text-[13px] outline-none focus:border-emerald" />
        </div>
        <button className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface-elevated px-3 py-1.5 text-[12px]"><Filter className="h-3.5 w-3.5" /> Quentes</button>
        <button className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface-elevated px-3 py-1.5 text-[12px]">Status</button>
      </div>

      <div className="surface-card overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center py-16 text-muted-foreground"><Loader2 className="h-5 w-5 animate-spin mr-2" /> Carregando...</div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center text-muted-foreground text-[13px]">{search ? "Nenhum resultado para a busca." : "Nenhum cliente cadastrado. Clique em \"Novo cliente\" para começar."}</div>
        ) : (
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
              {filtered.map((c) => (
                <tr key={c.id} className="border-t border-border hover:bg-muted/50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <div className="grid h-8 w-8 place-items-center rounded-full bg-foreground text-background text-[11px] font-medium">{c.name.split(" ").map(p => p[0]).slice(0, 2).join("")}</div>
                      <div><div className="font-medium">{c.name}</div><div className="text-[11px] text-muted-foreground">{c.email}</div></div>
                    </div>
                  </td>
                  <td className="px-4 py-3">{c.interest}</td>
                  <td className="px-4 py-3 font-mono tabular-nums">{c.budget}</td>
                  <td className="px-4 py-3 text-muted-foreground">{c.city}{c.state ? `, ${c.state}` : ""}</td>
                  <td className="px-4 py-3"><span className="rounded-md border border-border bg-surface px-2 py-0.5 text-[11px]">{c.status}</span></td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium ${tempColor[c.temperature as keyof typeof tempColor] ?? "bg-muted text-muted-foreground"}`}>
                      {c.temperature === "quente" && <Flame className="h-2.5 w-2.5" />}{c.temperature}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <button className="grid h-7 w-7 place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"><MessageCircle className="h-3.5 w-3.5" /></button>
                      <button className="grid h-7 w-7 place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"><Phone className="h-3.5 w-3.5" /></button>
                      <button className="grid h-7 w-7 place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"><Mail className="h-3.5 w-3.5" /></button>
                      <button onClick={() => del({ id: c.id })} className="grid h-7 w-7 place-items-center rounded-md text-muted-foreground hover:bg-rose/10 hover:text-rose"><Trash2 className="h-3.5 w-3.5" /></button>
                      <button className="ml-1 rounded-md bg-foreground text-background px-2 py-1 text-[11px] font-medium hover:bg-foreground/90">+ Negócio</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
