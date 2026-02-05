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
{ name: "Início", icon: LayoutDashboard, page: "Dashboard", roles: ["Diretoria", "Colaborador", "Empresa parceira", "Profissional parceiro"] },
{ name: "Clientes", icon: Users, page: "Clients", roles: ["Diretoria", "Colaborador"] },
{ name: "Projetos", icon: FolderKanban, page: "Projects", roles: ["Diretoria", "Empresa parceira", "Profissional parceiro"] },
{ name: "Fluxo de Projetos", icon: GitBranch, page: "ProjectWorkflow", roles: ["Diretoria", "Colaborador"] },
{ name: "Profissionais", icon: Building2, page: "Professionals", roles: ["Diretoria"] },
{ name: "Empresas Parceiras", icon: Building2, page: "PartnerCompanies", roles: ["Diretoria"] },
{ name: "Sócios", icon: Users, page: "Partners", roles: ["Diretoria"] },
{ name: "Funcionários", icon: Users, page: "Employees", roles: ["Diretoria"] },
{ name: "Financeiro", icon: DollarSign, page: "Financial", roles: ["Diretoria"] },
{ name: "Usuários", icon: UserCog, page: "UserManagement", roles: ["Diretoria"] }];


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

  // Filtrar itens do menu baseado no perfil do usuário
  const userRole = currentUser?.user_role || "Colaborador";
  const navItems = allNavItems.filter(item => item.roles.includes(userRole));

  const handleLogout = () => {
    base44.auth.logout();
  };

  // Se usuário não está aprovado, redireciona para PendingApproval
  if (!loading && currentUser && currentUser.approval_status === 'pending' && currentPageName !== 'PendingApproval') {
    return <Navigate to={createPageUrl('PendingApproval')} replace />;
  }

  // Validar vinculação obrigatória para Empresa parceira e Profissional parceiro
  if (!loading && currentUser && currentUser.approval_status === 'approved') {
    if (currentUser.user_role === 'Empresa parceira' && !currentUser.partner_company_id && currentPageName !== 'PendingApproval') {
      return <Navigate to={createPageUrl('PendingApproval')} replace />;
    }
    if (currentUser.user_role === 'Profissional parceiro' && !currentUser.partner_professional_id && currentPageName !== 'PendingApproval') {
      return <Navigate to={createPageUrl('PendingApproval')} replace />;
    }
  }

  // Se for página de PendingApproval, não mostra layout
  if (currentPageName === 'PendingApproval') {
    return children;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar Desktop */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 bg-white border-r border-slate-200">
        <div className="flex-1 flex flex-col overflow-y-auto">
          {/* Logo */}
          <Link to={createPageUrl("Dashboard")} className="bg-[#f2f2f2] p-6 flex items-center justify-center border-b border-slate-200">
            <img src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/697a78bf7c5bf12f7c176bb8/2f14534be_BIND.png" alt="Bind Logo" className="h-48 w-auto" />
          </Link>

          {/* Navigation */}
          <nav className="bg-[#dedede] text-zinc-950 px-4 py-6 flex-1 space-y-1">
            {navItems.map((item) =>
            <Link key={item.page} to={createPageUrl(item.page)}>
                <Button
                variant="ghost"
                className={cn(
                  "w-full justify-start gap-3 text-slate-600 hover:text-slate-900 hover:bg-slate-100",
                  currentPageName === item.page && "bg-slate-100 text-slate-900"
                )}>

                  <item.icon className="w-5 h-5" />
                  {item.name}
                </Button>
              </Link>
            )}
          </nav>

          {/* Logout */}
          <div className="p-4 border-t border-slate-200">
            <Button
              variant="ghost"
              className="w-full justify-start gap-3 text-slate-600 hover:text-slate-900"
              onClick={handleLogout}>

              <LogOut className="w-5 h-5" />
              Sair
            </Button>
          </div>
        </div>
      </aside>

      {/* Mobile Sidebar */}
      {sidebarOpen &&
      <div className="lg:hidden fixed inset-0 z-50 bg-slate-900/50" onClick={() => setSidebarOpen(false)}>
          <aside className="fixed inset-y-0 left-0 w-64 bg-white shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-6 border-b border-slate-200">
              <Link to={createPageUrl("Dashboard")} className="flex items-center justify-center">
                <img src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/697a78bf7c5bf12f7c176bb8/2f14534be_BIND.png" alt="Bind Logo" className="h-48 w-auto" />
              </Link>
              <Button variant="ghost" size="icon" onClick={() => setSidebarOpen(false)}>
                <X className="w-5 h-5" />
              </Button>
            </div>

            <nav className="px-4 py-6 space-y-1">
              {navItems.map((item) =>
            <Link key={item.page} to={createPageUrl(item.page)} onClick={() => setSidebarOpen(false)}>
                  <Button
                variant="ghost"
                className={cn(
                  "w-full justify-start gap-3 text-slate-600 hover:text-slate-900 hover:bg-slate-100",
                  currentPageName === item.page && "bg-slate-100 text-slate-900"
                )}>

                    <item.icon className="w-5 h-5" />
                    {item.name}
                  </Button>
                </Link>
            )}
            </nav>

            <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-slate-200">
              <Button
              variant="ghost"
              className="w-full justify-start gap-3 text-slate-600 hover:text-slate-900"
              onClick={handleLogout}>

                <LogOut className="w-5 h-5" />
                Sair
              </Button>
            </div>
          </aside>
        </div>
      }

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile Header */}
        <header className="lg:hidden bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between sticky top-0 z-40">
          <Button variant="ghost" size="icon" onClick={() => setSidebarOpen(true)}>
            <Menu className="w-5 h-5" />
          </Button>
          <span className="font-semibold text-slate-900">Gestão de Projetos</span>
          <div className="w-9" />
        </header>

        <main className="flex-1">
          {children}
        </main>
      </div>
    </div>);

}