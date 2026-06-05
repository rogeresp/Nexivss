import { Link, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  Users,
  KeyRound,
  Building2,
  ArrowLeftRight,
  Briefcase,
  Sparkles,
  Network,
  Bot,
  Settings,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarFooter,
  useSidebar,
} from "@/components/ui/sidebar";

const primary = [
  { title: "Dashboard", url: "/", icon: LayoutDashboard },
  { title: "Negócios", url: "/negocios", icon: Briefcase, badge: "9" },
  { title: "Oportunidades IA", url: "/oportunidades", icon: Sparkles, badge: "5" },
];

const records = [
  { title: "Clientes", url: "/clientes", icon: Users },
  { title: "Proprietários", url: "/proprietarios", icon: KeyRound },
  { title: "Imóveis", url: "/imoveis", icon: Building2 },
  { title: "Permutas", url: "/permutas", icon: ArrowLeftRight },
];

const network = [
  { title: "Rede de Corretores", url: "/rede", icon: Network },
  { title: "Assistente IA", url: "/assistente", icon: Bot },
];

export function AppSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isActive = (url: string) => (url === "/" ? pathname === "/" : pathname.startsWith(url));

  const renderItem = (item: { title: string; url: string; icon: typeof LayoutDashboard; badge?: string }) => (
    <SidebarMenuItem key={item.url}>
      <SidebarMenuButton asChild isActive={isActive(item.url)} tooltip={item.title}>
        <Link to={item.url} className="flex items-center gap-2.5">
          <item.icon className="h-4 w-4 shrink-0" strokeWidth={1.75} />
          {!collapsed && (
            <>
              <span className="flex-1 truncate text-[13px]">{item.title}</span>
              {item.badge && (
                <span className="rounded-md bg-emerald-soft px-1.5 py-0.5 text-[10px] font-medium text-emerald">
                  {item.badge}
                </span>
              )}
            </>
          )}
        </Link>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );

  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border">
      <SidebarHeader className="border-b border-sidebar-border px-3 py-3.5">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="grid h-7 w-7 place-items-center rounded-md bg-foreground text-background">
            <span className="font-display text-[15px] leading-none">N</span>
          </div>
          {!collapsed && (
            <div className="leading-tight">
              <div className="font-display text-[17px] tracking-tight">NEXIV</div>
              <div className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                Real estate intelligence
              </div>
            </div>
          )}
        </Link>
      </SidebarHeader>

      <SidebarContent className="px-1.5 py-2">
        <SidebarGroup>
          {!collapsed && <SidebarGroupLabel className="text-[10px] uppercase tracking-wider">Workspace</SidebarGroupLabel>}
          <SidebarGroupContent>
            <SidebarMenu>{primary.map(renderItem)}</SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          {!collapsed && <SidebarGroupLabel className="text-[10px] uppercase tracking-wider">Registros</SidebarGroupLabel>}
          <SidebarGroupContent>
            <SidebarMenu>{records.map(renderItem)}</SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          {!collapsed && <SidebarGroupLabel className="text-[10px] uppercase tracking-wider">Rede</SidebarGroupLabel>}
          <SidebarGroupContent>
            <SidebarMenu>{network.map(renderItem)}</SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border p-1.5">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild isActive={isActive("/configuracoes")} tooltip="Configurações">
              <Link to="/configuracoes" className="flex items-center gap-2.5">
                <Settings className="h-4 w-4" strokeWidth={1.75} />
                {!collapsed && <span className="text-[13px]">Configurações</span>}
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
