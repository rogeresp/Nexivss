import { useSignIn, useSignUp } from "@clerk/react";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useLocation } from "wouter";

interface AuthPageProps {
  initialMode?: "signin" | "signup";
}

export default function AuthPage({ initialMode = "signin" }: AuthPageProps) {
  const { signIn, setActive: setSignInActive, isLoaded: signInLoaded } = useSignIn();
  const { signUp, setActive: setSignUpActive, isLoaded: signUpLoaded } = useSignUp();
  const [, navigate] = useLocation();
  const [mode, setMode] = useState<"signin" | "signup">(initialMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [pendingVerification, setPendingVerification] = useState(false);
  const [code, setCode] = useState("");

  const handleEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!signInLoaded || !signUpLoaded) return;
    setBusy(true);
    try {
      if (mode === "signup") {
        const nameParts = name.trim().split(" ");
        const firstName = nameParts[0] ?? "";
        const lastName = nameParts.slice(1).join(" ") || undefined;
        await signUp.create({ emailAddress: email, password, firstName, lastName });
        await signUp.prepareEmailAddressVerification({ strategy: "email_code" });
        setPendingVerification(true);
        toast.success("Código enviado para o seu e-mail.");
      } else {
        const result = await signIn.create({ identifier: email, password });
        if (result.status === "complete") {
          await setSignInActive({ session: result.createdSessionId });
          navigate("/");
        } else {
          toast.error("Autenticação incompleta. Verifique seu e-mail ou senha.");
        }
      }
    } catch (err: unknown) {
      const clerkErr = err as { errors?: { message: string; longMessage?: string }[] };
      const msg = clerkErr?.errors?.[0]?.longMessage
        ?? clerkErr?.errors?.[0]?.message
        ?? "Erro ao acessar a conta.";
      toast.error(traduzirErroClerk(msg));
    } finally {
      setBusy(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!signUpLoaded) return;
    setBusy(true);
    try {
      const result = await signUp.attemptEmailAddressVerification({ code });
      if (result.status === "complete") {
        await setSignUpActive({ session: result.createdSessionId });
        navigate("/");
      } else {
        toast.error("Verificação incompleta. Tente novamente.");
      }
    } catch (err: unknown) {
      const clerkErr = err as { errors?: { message: string; longMessage?: string }[] };
      const msg = clerkErr?.errors?.[0]?.longMessage
        ?? clerkErr?.errors?.[0]?.message
        ?? "Código inválido.";
      toast.error(traduzirErroClerk(msg));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-background">
      <div className="hidden lg:flex flex-col justify-between p-12 bg-foreground text-background relative overflow-hidden">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="grid h-8 w-8 place-items-center rounded-md bg-background text-foreground">
              <span className="font-display text-[17px] leading-none">N</span>
            </div>
            <div className="font-display text-[22px] tracking-tight">NEXIV</div>
          </div>
        </div>
        <div className="space-y-6 relative z-10">
          <div className="text-[11px] uppercase tracking-[0.2em] text-background/60">
            Inteligência imobiliária
          </div>
          <h1 className="font-display text-[44px] leading-[1.05]">
            Encontre oportunidades.<br />
            Conecte corretores.<br />
            Gere negócios.
          </h1>
          <p className="text-[15px] text-background/70 max-w-md leading-relaxed">
            NEXIV é a plataforma de inteligência que opera o seu mercado imobiliário —
            permutas, parcerias e matches gerados por IA, em um só lugar.
          </p>
        </div>
        <div className="text-[11px] text-background/40">
          © {new Date().getFullYear()} NEXIV · Inteligência imobiliária
        </div>
        <div className="absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-emerald/30 blur-3xl" />
      </div>

      <div className="flex items-center justify-center p-6 lg:p-12">
        <div className="w-full max-w-sm space-y-6">
          <div>
            <div className="lg:hidden flex items-center gap-2 mb-6">
              <div className="grid h-7 w-7 place-items-center rounded-md bg-foreground text-background">
                <span className="font-display text-[15px] leading-none">N</span>
              </div>
              <span className="font-display text-[18px]">NEXIV</span>
            </div>
            <h2 className="font-display text-[32px] leading-tight">
              {pendingVerification
                ? "Confirme seu e-mail."
                : mode === "signin"
                ? "Bem-vindo de volta."
                : "Crie sua conta."}
            </h2>
            <p className="text-[13px] text-muted-foreground mt-1">
              {pendingVerification
                ? "Digite o código enviado para o seu e-mail."
                : mode === "signin"
                ? "Entre para acessar sua central inteligente."
                : "Comece a operar com inteligência imobiliária."}
            </p>
          </div>

          {pendingVerification ? (
            <form onSubmit={handleVerify} className="space-y-3">
              <div>
                <label className="text-[11px] uppercase tracking-wider text-muted-foreground">
                  Código de verificação
                </label>
                <input
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  required
                  autoComplete="one-time-code"
                  className="mt-1 w-full rounded-md border border-border bg-surface-elevated px-3 py-2 text-[13px] focus:border-emerald focus:ring-1 focus:ring-emerald/30 outline-none"
                  placeholder="123456"
                />
              </div>
              <button
                type="submit"
                disabled={busy}
                className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-foreground text-background py-2.5 text-[13px] font-medium hover:bg-foreground/90 disabled:opacity-50"
              >
                {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Verificar e-mail
              </button>
              <button
                type="button"
                onClick={() => setPendingVerification(false)}
                className="w-full text-center text-[12px] text-muted-foreground hover:text-foreground"
              >
                Voltar ao login
              </button>
            </form>
          ) : (
            <form onSubmit={handleEmail} className="space-y-3">
              {mode === "signup" && (
                <div>
                  <label className="text-[11px] uppercase tracking-wider text-muted-foreground">Nome completo</label>
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    autoComplete="name"
                    className="mt-1 w-full rounded-md border border-border bg-surface-elevated px-3 py-2 text-[13px] focus:border-emerald focus:ring-1 focus:ring-emerald/30 outline-none"
                    placeholder="Seu nome"
                  />
                </div>
              )}
              <div>
                <label className="text-[11px] uppercase tracking-wider text-muted-foreground">E-mail</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                  className="mt-1 w-full rounded-md border border-border bg-surface-elevated px-3 py-2 text-[13px] focus:border-emerald focus:ring-1 focus:ring-emerald/30 outline-none"
                  placeholder="voce@imobiliaria.com"
                />
              </div>
              <div>
                <label className="text-[11px] uppercase tracking-wider text-muted-foreground">Senha</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={8}
                  autoComplete={mode === "signup" ? "new-password" : "current-password"}
                  className="mt-1 w-full rounded-md border border-border bg-surface-elevated px-3 py-2 text-[13px] focus:border-emerald focus:ring-1 focus:ring-emerald/30 outline-none"
                  placeholder="••••••••"
                />
              </div>
              <button
                type="submit"
                disabled={busy}
                className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-foreground text-background py-2.5 text-[13px] font-medium hover:bg-foreground/90 disabled:opacity-50"
              >
                {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                {mode === "signin" ? "Entrar" : "Criar conta"}
              </button>
            </form>
          )}

          {!pendingVerification && (
            <div className="text-center text-[12px] text-muted-foreground">
              {mode === "signin" ? "Ainda não tem conta?" : "Já tem conta?"}{" "}
              <button
                type="button"
                onClick={() => {
                  setMode(mode === "signin" ? "signup" : "signin");
                  setEmail("");
                  setPassword("");
                  setName("");
                }}
                className="text-emerald hover:underline font-medium"
              >
                {mode === "signin" ? "Criar conta" : "Entrar"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function traduzirErroClerk(msg: string): string {
  const m = msg.toLowerCase();
  if (m.includes("password") && (m.includes("incorrect") || m.includes("invalid")))
    return "Senha incorreta. Tente novamente.";
  if (m.includes("identifier") || m.includes("email") && m.includes("not found"))
    return "E-mail não encontrado. Verifique o endereço ou crie uma conta.";
  if (m.includes("too many") || m.includes("rate limit"))
    return "Muitas tentativas. Aguarde alguns minutos e tente novamente.";
  if (m.includes("already exists") || m.includes("already taken"))
    return "Este e-mail já está cadastrado. Tente fazer login.";
  if (m.includes("weak") || m.includes("pwned") || m.includes("common"))
    return "Senha muito fraca. Use letras, números e símbolos.";
  if (m.includes("verification") || m.includes("verify"))
    return "Código de verificação inválido ou expirado.";
  if (m.includes("network") || m.includes("fetch"))
    return "Erro de conexão. Verifique sua internet e tente novamente.";
  return msg;
}
