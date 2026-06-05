import { createFileRoute } from "@tanstack/react-router";
import { Bot, Sparkles, FileUp, Mic, Image as ImageIcon, FileText } from "lucide-react";
import { PageHeader } from "@/components/page-header";

export const Route = createFileRoute("/assistente")({
  head: () => ({ meta: [{ title: "Assistente IA · NEXIV" }] }),
  component: () => (
    <div className="px-8 py-8 max-w-5xl mx-auto space-y-8">
      <PageHeader
        eyebrow="Copiloto"
        title="Sua equipe de inteligência imobiliária"
        description="O copiloto NEXIV está em todas as páginas — toque no botão flutuante. Aqui você vê tudo que ele pode fazer."
      />

      <div className="rounded-2xl gradient-emerald p-8 text-emerald-foreground">
        <div className="flex items-start gap-4">
          <div className="grid h-12 w-12 place-items-center rounded-xl bg-emerald-foreground/15 backdrop-blur">
            <Bot className="h-6 w-6" strokeWidth={1.5} />
          </div>
          <div className="flex-1">
            <div className="text-[11px] uppercase tracking-wider opacity-80">Modo agente</div>
            <h2 className="font-display text-[28px] leading-tight mt-1">Não apenas responde. Executa.</h2>
            <p className="mt-2 text-[14px] opacity-90 max-w-2xl">
              Cadastra clientes, importa planilhas, gera anúncios, cruza oportunidades, prepara ligações,
              identifica permutas multi-partes — tudo a partir de uma conversa.
            </p>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-3">
        {[
          { icon: FileUp, t: "Importação Inteligente", d: "Envie PDF, XLSX, CSV, DOCX. A IA identifica colunas, corrige inconsistências e cria registros." },
          { icon: Mic, t: "IA de Captação", d: "Áudio do WhatsApp, texto solto, foto de anúncio — vira cliente, proprietário ou imóvel cadastrado." },
          { icon: ImageIcon, t: "OCR + Visão", d: "Fotos do imóvel identificam suítes, piscina, churrasqueira e geram descrição + anúncio prontos." },
          { icon: Sparkles, t: "Motor de Matches", d: "Cruzamentos automáticos entre clientes, ativos, permutas e a rede de corretores." },
          { icon: FileText, t: "IA de Anúncios", d: "Título, descrição, hashtags, versões para Instagram, Facebook e portais — em segundos." },
          { icon: Bot, t: "Ações no sistema", d: "“Cadastre…”, “Mostre…”, “Crie negócio…” — a IA opera o CRM por você." },
        ].map((x) => (
          <div key={x.t} className="surface-card p-5 hover:border-border-strong transition-colors">
            <div className="grid h-10 w-10 place-items-center rounded-lg bg-muted">
              <x.icon className="h-4 w-4" strokeWidth={1.75} />
            </div>
            <div className="mt-3 font-medium">{x.t}</div>
            <div className="mt-1 text-[12px] text-muted-foreground leading-relaxed">{x.d}</div>
          </div>
        ))}
      </div>

      <div className="surface-card p-6">
        <div className="text-[11px] uppercase tracking-wider text-muted-foreground">Exemplos de comandos</div>
        <div className="mt-3 grid sm:grid-cols-2 gap-2">
          {[
            "Cadastre um cliente que procura apto 3 dorm em Pinheiros até 1,5 mi",
            "Importe este PDF de carteira de imóveis",
            "Quais clientes estão quentes hoje?",
            "Crie anúncio Instagram da Cobertura Jardins",
            "Encontre permutas multi-partes acima de 5 mi",
            "Quem na rede tem compradores para casa em Jurerê?",
          ].map((q) => (
            <div key={q} className="rounded-lg border border-border bg-surface px-3 py-2.5 text-[13px] hover:border-emerald cursor-pointer">
              <span className="text-emerald mr-2">›</span>{q}
            </div>
          ))}
        </div>
      </div>
    </div>
  ),
});
