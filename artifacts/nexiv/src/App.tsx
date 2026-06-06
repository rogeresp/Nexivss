import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ClerkProvider, useAuth, useUser } from "@clerk/react";
import { ptBR } from "@clerk/localizations";
import { Toaster } from "sonner";
import { useEffect } from "react";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { AiAssistant } from "@/components/ai-assistant";
import { Search, Bell, Plus, Loader2 } from "lucide-react";
import { setAuthTokenGetter } from "@workspace/api-client-react";

import Dashboard from "@/pages/dashboard";
import NegociosPage from "@/pages/negocios";
import ClientesPage from "@/pages/clientes";
import ProprietariosPage from "@/pages/proprietarios";
import ImoveisPage from "@/pages/imoveis";
import PermutasPage from "@/pages/permutas";
import OportunidadesPage from "@/pages/oportunidades";
import RedePage from "@/pages/rede";
import AssistentePage from "@/pages/assistente";
import ConfiguracoesPage from "@/pages/configuracoes";
import AuthPage from "@/pages/auth";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient();
const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

function ClerkTokenWirer() {
  const { getToken, isSignedIn } = useAuth();
  useEffect(() => {
    if (isSignedIn) {
      setAuthTokenGetter(() => getToken());
    } else {
      setAuthTokenGetter(null);
    }
    return () => {
      setAuthTokenGetter(null);
    };
  }, [isSignedIn, getToken]);
  return null;
}

function TopBar() {
  const { user } = useUser();
  const initials = user?.fullName
    ? user.fullName.split(" ").map((n) => n[0]).slice(0, 2).join("").toUpperCase()
    : "??";
  return (
    <header className="sticky top-0 z-30 flex h-12 items-center gap-3 border-b border-border bg-background/80 px-3 backdrop-blur-md">
      <SidebarTrigger className="text-muted-foreground hover:text-foreground" />
      <div className="h-4 w-px bg-border" />
      <div className="flex flex-1 items-center gap-2 max-w-md">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <input
            placeholder="Buscar clientes, imóveis, negócios…"
            className="h-8 w-full rounded-md border border-border bg-surface pl-8 pr-3 text-[13px] outline-none focus:border-emerald focus:ring-1 focus:ring-emerald/30 placeholder:text-muted-foreground"
          />
          <kbd className="absolute right-2 top-1/2 -translate-y-1/2 rounded border border-border bg-background px-1.5 py-0.5 text-[10px] text-muted-foreground">⌘K</kbd>
        </div>
      </div>
      <div className="ml-auto flex items-center gap-1.5">
        <button className="inline-flex items-center gap-1.5 rounded-md bg-foreground px-2.5 py-1.5 text-[12px] font-medium text-background hover:bg-foreground/90">
          <Plus className="h-3.5 w-3.5" /> Novo negócio
        </button>
        <button className="grid h-8 w-8 place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground">
          <Bell className="h-4 w-4" />
        </button>
        <div className="ml-1 grid h-7 w-7 place-items-center rounded-full bg-emerald text-emerald-foreground text-[11px] font-medium">
          {initials}
        </div>
      </div>
    </header>
  );
}

function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background">
        <AppSidebar />
        <div className="flex flex-1 flex-col min-w-0">
          <TopBar />
          <main className="flex-1 min-w-0">{children}</main>
        </div>
        <AiAssistant />
      </div>
    </SidebarProvider>
  );
}

function AppRoutes() {
  const { isLoaded, isSignedIn } = useAuth();

  if (!isLoaded) {
    return (
      <div className="min-h-screen grid place-items-center bg-background">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!isSignedIn) {
    return (
      <Switch>
        <Route path="/sign-in" component={AuthPage} />
        <Route path="/sign-up" component={() => <AuthPage initialMode="signup" />} />
        <Route component={() => <Redirect to="/sign-in" />} />
      </Switch>
    );
  }

  return (
    <AppLayout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/negocios" component={NegociosPage} />
        <Route path="/clientes" component={ClientesPage} />
        <Route path="/proprietarios" component={ProprietariosPage} />
        <Route path="/imoveis" component={ImoveisPage} />
        <Route path="/permutas" component={PermutasPage} />
        <Route path="/oportunidades" component={OportunidadesPage} />
        <Route path="/rede" component={RedePage} />
        <Route path="/assistente" component={AssistentePage} />
        <Route path="/configuracoes" component={ConfiguracoesPage} />
        <Route path="/sign-in" component={() => <Redirect to="/" />} />
        <Route path="/sign-up" component={() => <Redirect to="/" />} />
        <Route component={NotFound} />
      </Switch>
    </AppLayout>
  );
}

function App() {
  return (
    <ClerkProvider
      publishableKey={import.meta.env.VITE_CLERK_PUBLISHABLE_KEY}
      localization={ptBR}
      signInUrl={`${basePath}/sign-in`}
      signUpUrl={`${basePath}/sign-up`}
      afterSignInUrl={`${basePath}/`}
      afterSignUpUrl={`${basePath}/`}
    >
      <QueryClientProvider client={queryClient}>
        <WouterRouter base={basePath}>
          <ClerkTokenWirer />
          <AppRoutes />
        </WouterRouter>
        <Toaster position="top-right" richColors />
      </QueryClientProvider>
    </ClerkProvider>
  );
}

export default App;
