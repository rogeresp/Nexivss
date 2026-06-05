import { createFileRoute } from "@tanstack/react-router";
import { MessageCircle, MapPin, Handshake } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { networkBrokers } from "@/lib/nexiv-data";

export const Route = createFileRoute("/rede")({
  head: () => ({ meta: [{ title: "Rede de Corretores · NEXIV" }] }),
  component: () => (
    <div className="px-8 py-8 space-y-6">
      <PageHeader
        eyebrow="Rede NEXIV"
        title="Corretores parceiros"
        description="Encontre quem complementa o seu portfólio. A IA já sugere as melhores parcerias para cada negócio."
      />
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-3">
        {networkBrokers.map((b) => (
          <div key={b.id} className="surface-card p-5 text-center hover:border-border-strong transition-colors">
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-full gradient-emerald text-emerald-foreground font-display text-[20px]">
              {b.avatar}
            </div>
            <div className="mt-3 font-medium">{b.name}</div>
            <div className="mt-1 text-[11px] text-muted-foreground inline-flex items-center gap-1">
              <MapPin className="h-3 w-3" /> {b.city}, {b.state}
            </div>
            <div className="mt-3 rounded-md bg-muted px-2 py-1 text-[11px]">{b.specialty}</div>
            <div className="mt-3 flex items-center justify-center gap-1 text-[11px] text-emerald">
              <Handshake className="h-3 w-3" /> {b.partnerships} parcerias
            </div>
            <button className="mt-4 w-full rounded-md bg-foreground text-background py-1.5 text-[12px] inline-flex items-center justify-center gap-1.5">
              <MessageCircle className="h-3.5 w-3.5" /> Conversar
            </button>
          </div>
        ))}
      </div>
    </div>
  ),
});
