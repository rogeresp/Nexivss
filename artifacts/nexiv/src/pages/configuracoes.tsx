import { PageHeader } from "@/components/page-header";
import { User, Building2, Bell, Shield, CreditCard, Sparkles } from "lucide-react";
import { useUser, useClerk } from "@clerk/react";

export default function ConfiguracoesPage() {
  const { user } = useUser();
  const { signOut } = useClerk();

  const sections = [
    { icon: User, t: "Perfil", d: user?.fullName ?? "Nome, foto, CRECI, especialidades" },
    { icon: Building2, t: "Workspace", d: "Multi-tenant: seu banco de dados, seus clientes, sua IA" },
    { icon: Sparkles, t: "Copiloto IA", d: "Tom de voz, automações, permissões de execução" },
    { icon: Bell, t: "Notificações", d: "WhatsApp, e-mail, push de oportunidades" },
    { icon: Shield, t: "Segurança", d: "Senha, 2FA, sessões ativas" },
    { icon: CreditCard, t: "Plano", d: "Plano Pro · próxima fatura em 12 dias" },
  ];

  return (
    <div className="px-8 py-8 max-w-5xl mx-auto space-y-6">
      <PageHeader eyebrow="Sistema" title="Configurações" description="Tudo sobre a sua conta, seu workspace e o copiloto." />
      <div className="grid md:grid-cols-2 gap-3">
        {sections.map((s) => (
          <div key={s.t} className="surface-card p-5 hover:border-border-strong transition-colors cursor-pointer">
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-lg bg-muted">
                <s.icon className="h-4 w-4" strokeWidth={1.75} />
              </div>
              <div>
                <div className="font-medium">{s.t}</div>
                <div className="text-[12px] text-muted-foreground">{s.d}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="pt-4">
        <button
          onClick={() => signOut({ redirectUrl: "/" })}
          className="rounded-md border border-rose/30 text-rose px-4 py-2 text-[13px] hover:bg-rose-soft transition-colors"
        >
          Sair da conta
        </button>
      </div>
    </div>
  );
}
