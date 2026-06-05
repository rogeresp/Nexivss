import { useEffect, useRef, useState } from "react";
import { Bot, Send, Sparkles, X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

type Msg = { role: "user" | "assistant"; text: string };

const suggestions = [
  "Cadastre um cliente",
  "Quais clientes estão quentes?",
  "Encontre oportunidades de permuta",
  "Mostre imóveis acima de R$ 5 mi",
  "Quem devo ligar hoje?",
  "Crie um anúncio para Cobertura Jardins",
];

const cannedReply = (q: string) => {
  const lower = q.toLowerCase();
  if (lower.includes("quente")) {
    return "Identifiquei 3 clientes quentes:\n\n• Mariana Albuquerque — Cobertura Jardins (proposta em aberto)\n• Rafael Tomé — visita agendada amanhã\n• Luiz F. Sá — fechando permuta multi-partes\n\nPosso preparar follow-ups para os três?";
  }
  if (lower.includes("oportun") || lower.includes("permuta")) {
    return "Encontrei 5 oportunidades novas analisando seu pipeline:\n\n• Match 96% — Mariana ↔ Cobertura Jardins\n• Permuta multi-partes — Iate + Terreno + Cobertura (R$ 11 mi)\n• Incorporação — Vértice + área Vila Mariana\n• Parceria — Camila Brandão (SC) tem 3 compradores p/ Jurerê\n• Permuta — Carta consórcio ↔ apto Higienópolis\n\nQuer abrir o motor de matches?";
  }
  if (lower.includes("ligar") || lower.includes("hoje")) {
    return "Sugestão de ligações de hoje, em ordem de potencial:\n\n1. Mariana Albuquerque — fechar proposta da cobertura\n2. Construtora Vértice — apresentar área Vila Mariana\n3. Camila Brandão — alinhar parceria Jurerê\n\nPosso disparar mensagens no WhatsApp dos três?";
  }
  if (lower.includes("anúncio") || lower.includes("anuncio")) {
    return "Gerei um anúncio premium para a Cobertura Jardins:\n\n*Cobertura duplex • Jardim Europa*\n\n380m² de arquitetura assinada, 4 suítes, piscina privativa e vista 360° sobre o coração de São Paulo. Acabamentos importados, automação completa, 4 vagas.\n\n*R$ 5,4 mi — exclusividade NEXIV*\n\nQuer que eu publique no Instagram, Facebook e nos portais?";
  }
  if (lower.includes("cadast") && lower.includes("cliente")) {
    return "Pronto para cadastrar. Me diga o nome, telefone e o que ele procura — eu preencho o resto e já cruzo com o seu portfólio em busca de matches.";
  }
  return "Entendido. Analisando seu workspace agora — em segundos volto com as ações sugeridas e os registros que posso criar para você.";
};

export function AiAssistant() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([
    { role: "assistant", text: "Olá. Sou o copiloto NEXIV. Posso cadastrar registros, cruzar oportunidades e executar tarefas pra você. O que vamos fazer agora?" },
  ]);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [msgs, thinking, open]);

  const send = (text: string) => {
    if (!text.trim()) return;
    setMsgs((m) => [...m, { role: "user", text }]);
    setInput("");
    setThinking(true);
    setTimeout(() => {
      setMsgs((m) => [...m, { role: "assistant", text: cannedReply(text) }]);
      setThinking(false);
    }, 700);
  };

  return (
    <>
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="fixed bottom-6 right-6 z-50 group flex items-center gap-2 rounded-full bg-foreground pl-2 pr-4 py-2 text-background shadow-float transition-all hover:scale-[1.02]"
        >
          <span className="grid h-8 w-8 place-items-center rounded-full gradient-emerald">
            <Sparkles className="h-4 w-4 text-emerald-foreground" />
          </span>
          <span className="text-[13px] font-medium">Pergunte ao copiloto</span>
        </button>
      )}

      {open && (
        <div className="fixed bottom-6 right-6 z-50 flex h-[640px] max-h-[calc(100vh-3rem)] w-[420px] max-w-[calc(100vw-3rem)] flex-col overflow-hidden rounded-2xl border border-border bg-surface-elevated shadow-float">
          <header className="flex items-center justify-between border-b border-border bg-background px-4 py-3">
            <div className="flex items-center gap-2.5">
              <span className="grid h-8 w-8 place-items-center rounded-lg gradient-emerald">
                <Bot className="h-4 w-4 text-emerald-foreground" />
              </span>
              <div className="leading-tight">
                <div className="font-display text-[16px]">Copiloto NEXIV</div>
                <div className="text-[11px] text-muted-foreground flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald animate-pulse" />
                  Online · acesso total ao workspace
                </div>
              </div>
            </div>
            <button onClick={() => setOpen(false)} className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground">
              <X className="h-4 w-4" />
            </button>
          </header>

          <div ref={scrollRef} className="flex-1 overflow-y-auto scrollbar-thin px-4 py-4 space-y-3">
            {msgs.map((m, i) => (
              <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed ${
                    m.role === "user"
                      ? "bg-foreground text-background"
                      : "bg-muted text-foreground"
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
            {thinking && (
              <div className="flex items-center gap-2 text-[12px] text-muted-foreground">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                analisando workspace…
              </div>
            )}
          </div>

          {msgs.length <= 1 && (
            <div className="border-t border-border bg-background px-3 py-2.5">
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1.5 px-1">Sugestões</div>
              <div className="flex flex-wrap gap-1.5">
                {suggestions.map((s) => (
                  <button
                    key={s}
                    onClick={() => send(s)}
                    className="rounded-full border border-border bg-surface-elevated px-2.5 py-1 text-[11px] hover:border-emerald hover:text-emerald transition-colors"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          <form
            onSubmit={(e) => { e.preventDefault(); send(input); }}
            className="flex items-center gap-2 border-t border-border bg-surface-elevated p-2.5"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Pergunte ou peça uma ação…"
              className="flex-1 bg-transparent px-2 py-1.5 text-[13px] outline-none placeholder:text-muted-foreground"
            />
            <Button type="submit" size="sm" className="h-8 gap-1.5 bg-foreground text-background hover:bg-foreground/90">
              <Send className="h-3.5 w-3.5" />
              Enviar
            </Button>
          </form>
        </div>
      )}
    </>
  );
}
