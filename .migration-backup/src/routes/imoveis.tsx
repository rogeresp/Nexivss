import { createFileRoute } from "@tanstack/react-router";
import { Plus, MapPin, Bed, Ruler, Share2, Lock, Globe, Users2 } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { properties, fmtBRL } from "@/lib/nexiv-data";

export const Route = createFileRoute("/imoveis")({
  head: () => ({ meta: [{ title: "Imóveis · NEXIV" }] }),
  component: () => {
    const cats = ["Todos", "Apartamento", "Casa", "Terreno", "Área", "Comercial"];
    return (
      <div className="px-8 py-8 space-y-6">
        <PageHeader
          eyebrow="Portfólio"
          title="Imóveis"
          description="Privados, da imobiliária ou publicados na Rede NEXIV — visíveis para parcerias automáticas."
          actions={
            <button className="inline-flex items-center gap-1.5 rounded-md bg-foreground px-3 py-1.5 text-[12px] font-medium text-background">
              <Plus className="h-3.5 w-3.5" /> Novo imóvel
            </button>
          }
        />
        <div className="flex gap-1.5 flex-wrap">
          {cats.map((c, i) => (
            <button key={c} className={`rounded-full px-3 py-1.5 text-[12px] border ${i === 0 ? "bg-foreground text-background border-foreground" : "border-border bg-surface-elevated hover:border-border-strong"}`}>{c}</button>
          ))}
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {properties.map((p) => (
            <div key={p.id} className="group surface-card overflow-hidden hover:border-border-strong transition-colors">
              <div className="aspect-[16/10] overflow-hidden bg-muted relative">
                <img src={p.image} alt={p.title} className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute top-2.5 left-2.5 flex gap-1.5">
                  <span className="rounded-md bg-background/95 backdrop-blur px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider">{p.category}</span>
                </div>
                <div className="absolute top-2.5 right-2.5">
                  <span className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] backdrop-blur ${
                    p.visibility === "Rede NEXIV" ? "bg-emerald/90 text-emerald-foreground" :
                    p.visibility === "Imobiliária" ? "bg-foreground/90 text-background" :
                    "bg-background/95"
                  }`}>
                    {p.visibility === "Rede NEXIV" ? <Globe className="h-2.5 w-2.5" /> :
                     p.visibility === "Imobiliária" ? <Users2 className="h-2.5 w-2.5" /> :
                     <Lock className="h-2.5 w-2.5" />}
                    {p.visibility}
                  </span>
                </div>
              </div>
              <div className="p-4 space-y-2.5">
                <div>
                  <div className="font-medium leading-tight">{p.title}</div>
                  <div className="mt-1 flex items-center gap-1 text-[11px] text-muted-foreground">
                    <MapPin className="h-3 w-3" /> {p.city}, {p.state}
                  </div>
                </div>
                <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
                  {p.bedrooms && <span className="inline-flex items-center gap-1"><Bed className="h-3 w-3" />{p.bedrooms} dorm.</span>}
                  <span className="inline-flex items-center gap-1"><Ruler className="h-3 w-3" />{p.area}m²</span>
                </div>
                <div className="flex flex-wrap gap-1">
                  {p.highlights.slice(0, 3).map(h => (
                    <span key={h} className="rounded-full bg-muted px-2 py-0.5 text-[10px] text-muted-foreground">{h}</span>
                  ))}
                </div>
                <div className="flex items-end justify-between pt-2 border-t border-border">
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Valor</div>
                    <div className="font-display text-[22px] leading-none">{fmtBRL(p.price)}</div>
                  </div>
                  <div className="flex gap-1">
                    <button className="grid h-8 w-8 place-items-center rounded-md border border-border text-muted-foreground hover:text-foreground hover:border-border-strong"><Share2 className="h-3.5 w-3.5" /></button>
                    <button className="rounded-md bg-foreground text-background px-2.5 py-1.5 text-[11px] font-medium">+ Negócio</button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  },
});
