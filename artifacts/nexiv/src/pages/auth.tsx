import { SignIn, SignUp } from "@clerk/react";
import { dark } from "@clerk/themes";

interface AuthPageProps {
  initialMode?: "signin" | "signup";
}

const clerkAppearance = {
  baseTheme: undefined as typeof dark | undefined,
  variables: {
    colorPrimary: "#10b981",
    colorText: "#111827",
    colorBackground: "#fafafa",
    colorInputBackground: "#ffffff",
    colorInputText: "#111827",
    borderRadius: "0.5rem",
    fontFamily: "Inter, sans-serif",
    fontSize: "13px",
  },
  elements: {
    card: "shadow-none border-0 p-0 bg-transparent",
    rootBox: "w-full",
    formButtonPrimary:
      "bg-gray-900 hover:bg-gray-800 text-white text-[13px] font-medium py-2.5 rounded-md",
    footerActionLink: "text-emerald-600 hover:underline font-medium",
    identityPreviewEditButtonIcon: "text-emerald-600",
    formFieldInput:
      "border border-gray-200 rounded-md text-[13px] focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500",
    headerTitle: "font-serif text-[28px] text-gray-900 tracking-tight",
    headerSubtitle: "text-gray-500 text-[13px]",
    socialButtonsBlockButton:
      "border border-gray-200 hover:bg-gray-50 text-[13px] text-gray-700 rounded-md",
    dividerLine: "bg-gray-200",
    dividerText: "text-gray-400 text-[11px]",
  },
};

function LeftPanel() {
  return (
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
  );
}

export default function AuthPage({ initialMode = "signin" }: AuthPageProps) {
  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-background">
      <LeftPanel />

      <div className="flex items-center justify-center p-6 lg:p-12">
        <div className="w-full max-w-sm">
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="grid h-7 w-7 place-items-center rounded-md bg-foreground text-background">
              <span className="font-display text-[15px] leading-none">N</span>
            </div>
            <span className="font-display text-[18px]">NEXIV</span>
          </div>

          {initialMode === "signup" ? (
            <SignUp
              routing="hash"
              afterSignUpUrl="/"
              appearance={clerkAppearance}
            />
          ) : (
            <SignIn
              routing="hash"
              afterSignInUrl="/"
              appearance={clerkAppearance}
            />
          )}
        </div>
      </div>
    </div>
  );
}
