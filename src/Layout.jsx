import { Link, useLocation, Navigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Button } from "@/components/ui/button";
import {
  LayoutDashboard,
  Users,
  FolderKanban,
  Building2,
  DollarSign,
  UserCog,
  GitBranch,
  Menu,
  X,
  LogOut } from
"lucide-react";
import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { cn } from "@/lib/utils";

const allNavItems = [
{ name: "Início", icon: LayoutDashboard, page: "Dashboard", allowedTypes: ["diretoria", "colaborador", "empresa_parceira", "profissional_parceiro"] },
{ name: "Clientes", icon: Users, page: "Clients", allowedTypes: ["diretoria", "colaborador"] },
{ name: "Projetos", icon: FolderKanban, page: "Projects", allowedTypes: ["diretoria", "empresa_parceira"] },
{ name: "Fluxo de Projetos", icon: GitBranch, page: "ProjectWorkflow", allowedTypes: ["diretoria", "colaborador"] },
{ name: "Profissionais", icon: Building2, page: "Professionals", allowedTypes: ["diretoria"] },
{ name: "Empresas Parceiras", icon: Building2, page: "PartnerCompanies", allowedTypes: ["diretoria"] },
{ name: "Sócios", icon: Users, page: "Partners", allowedTypes: ["diretoria"] },
{ name: "Funcionários", icon: Users, page: "Employees", allowedTypes: ["diretoria"] },
{ name: "Financeiro", icon: DollarSign, page: "Financial", allowedTypes: ["diretoria"] },
{ name: "Usuários", icon: UserCog, page: "UserManagement", allowedTypes: ["diretoria"] }];


export default function Layout({ children, currentPageName }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    base44.auth.me().
    then((user) => {
      setCurrentUser(user);
      setLoading(false);
    }).
    catch(() => setLoading(false));
  }, []);

  const handleLogout = () => {
    base44.auth.logout();
  };

  // Se usuário não está aprovado, redireciona para PendingApproval
  if (!loading && currentUser && currentUser.approval_status === 'pending' && currentPageName !== 'PendingApproval') {
    return <Navigate to={createPageUrl('PendingApproval')} replace />;
  }

  // Se for página de PendingApproval, não mostra layout
  if (currentPageName === 'PendingApproval') {
    return children;
  }

  // Filtrar itens de navegação baseado no tipo de usuário
  const userType = currentUser?.user_type || "colaborador";
  const navItems = allNavItems.filter(item => item.allowedTypes.includes(userType));

  return (
    <div className="min-h-screen bg-[#ebebeb] flex">
      {/* Sidebar Desktop */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 bg-[#dedede] border-r border-slate-300 rounded-r-3xl overflow-hidden">
        <div className="flex-1 flex flex-col overflow-y-auto">
          {/* Logo */}
          <Link to={createPageUrl("Dashboard")} className="bg-[#f2f2f2] p-6 flex items-center justify-center border-b border-slate-200">
            <img src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/697a78bf7c5bf12f7c176bb8/2f14534be_BIND.png" alt="Bind Logo" className="h-48 w-auto" />
          </Link>

          {/* Navigation */}
          <nav className="px-3 py-6 flex-1 space-y-1">
            {navItems.map((item) =>
            <Link key={item.page} to={createPageUrl(item.page)}>
                <div className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer transition-all duration-200 text-sm font-medium",
                  currentPageName === item.page
                    ? "bg-slate-800 text-white shadow-sm"
                    : "text-slate-600 hover:bg-slate-200 hover:text-slate-900"
                )}>
                  <item.icon className="w-4 h-4 shrink-0" />
                  {item.name}
                </div>
              </Link>
            )}
          </nav>

          {/* Logout */}
          <div className="p-3 border-t border-slate-300">
            <div
              onClick={handleLogout}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer text-sm font-medium text-slate-600 hover:bg-slate-200 hover:text-slate-900 transition-all duration-200">
              <LogOut className="w-4 h-4 shrink-0" />
              Sair
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Sidebar */}
      {sidebarOpen &&
      <div className="lg:hidden fixed inset-0 z-50 bg-slate-900/50" onClick={() => setSidebarOpen(false)}>
          <aside className="fixed inset-y-0 left-0 w-64 bg-[#dedede] shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-6 border-b border-slate-300">
              <Link to={createPageUrl("Dashboard")} className="flex items-center justify-center">
                <img src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/697a78bf7c5bf12f7c176bb8/2f14534be_BIND.png" alt="Bind Logo" className="h-48 w-auto" />
              </Link>
              <Button variant="ghost" size="icon" onClick={() => setSidebarOpen(false)}>
                <X className="w-5 h-5" />
              </Button>
            </div>

            <nav className="px-3 py-6 space-y-1">
              {navItems.map((item) =>
            <Link key={item.page} to={createPageUrl(item.page)} onClick={() => setSidebarOpen(false)}>
                  <div className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer transition-all duration-200 text-sm font-medium",
                    currentPageName === item.page
                      ? "bg-slate-800 text-white shadow-sm"
                      : "text-slate-600 hover:bg-slate-200 hover:text-slate-900"
                  )}>
                    <item.icon className="w-4 h-4 shrink-0" />
                    {item.name}
                  </div>
                </Link>
            )}
            </nav>

            <div className="absolute bottom-0 left-0 right-0 p-3 border-t border-slate-300">
              <div
                onClick={handleLogout}
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer text-sm font-medium text-slate-600 hover:bg-slate-200 hover:text-slate-900 transition-all duration-200">
                <LogOut className="w-4 h-4 shrink-0" />
                Sair
              </div>
            </div>
          </aside>
        </div>
      }

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile Header */}
        <header className="lg:hidden bg-[#dedede] border-b border-slate-300 px-4 py-3 flex items-center justify-between sticky top-0 z-40">
          <Button variant="ghost" size="icon" onClick={() => setSidebarOpen(true)}>
            <Menu className="w-5 h-5" />
          </Button>
          <span className="font-semibold text-slate-900">Gestão de Projetos</span>
          <div className="w-9" />
        </header>

        <main className="flex-1 p-4 lg:p-6">
          <div className="bg-white rounded-3xl min-h-full p-6 shadow-sm">
            {children}
          </div>
        </main>
      </div>
    </div>);

}