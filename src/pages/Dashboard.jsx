import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  Users,
  DollarSign,
  TrendingUp,
  Plus,
  Building2,
  FolderKanban,
  AlertCircle,
  CheckCircle2,
  Zap } from
"lucide-react";
import { createPageUrl } from "@/utils";
import { Link } from "react-router-dom";
import ProjectForm from "@/components/forms/ProjectForm";
import ProjectDistributionChart from "@/components/dashboard/ProjectDistributionChart";
import PartnerPaymentsSummary from "@/components/dashboard/PartnerPaymentsSummary";
import ProfessionalPaymentsSummary from "@/components/dashboard/ProfessionalPaymentsSummary";
import ProfessionalProjectsList from "@/components/dashboard/ProfessionalProjectsList";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export default function Dashboard() {
  const [showProjectForm, setShowProjectForm] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const queryClient = useQueryClient();

  useEffect(() => {
    base44.auth.me().then(user => setCurrentUser(user)).catch(() => {});
  }, []);

  const { data: clients = [] } = useQuery({
    queryKey: ['clients'],
    queryFn: () => base44.entities.Client.list('client_code')
  });

  const { data: projects = [] } = useQuery({
    queryKey: ['projects'],
    queryFn: () => base44.entities.Project.list('client_code')
  });

  const { data: professionals = [] } = useQuery({
    queryKey: ['professionals'],
    queryFn: () => base44.entities.Professional.list()
  });

  const { data: monthlyExpenses = [] } = useQuery({
    queryKey: ['monthlyExpenses'],
    queryFn: () => base44.entities.MonthlyExpense.list()
  });

  const { data: employees = [] } = useQuery({
    queryKey: ['employees'],
    queryFn: () => base44.entities.Employee.list()
  });

  const { data: partnerCompanies = [] } = useQuery({
    queryKey: ['partnerCompanies'],
    queryFn: () => base44.entities.PartnerCompany.list()
  });

  const createProjectMutation = useMutation({
    mutationFn: (data) => base44.entities.Project.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      setShowProjectForm(false);
    }
  });

  const totalValue = projects.reduce((sum, p) => sum + (p.project_value || 0), 0);
  const activeProjects = projects.filter((p) => p.status === "in_progress").length;
  const completedProjects = projects.filter((p) => p.status === "completed").length;
  
  const statusLabels = {
    in_progress: 'Andamento',
    completed: 'Finalizado',
    review: 'Revisão',
    awaiting_interiors: 'Aguardando Interiores',
    compatibility: 'Em compatibilização'
  };
  
  const statusColors = {
    in_progress: 'bg-blue-100 text-blue-800',
    completed: 'bg-green-100 text-green-800',
    review: 'bg-yellow-100 text-yellow-800',
    awaiting_interiors: 'bg-purple-100 text-purple-800',
    compatibility: 'bg-orange-100 text-orange-800'
  };
  
  // Organizar projetos e disciplinas por status
  const projectsByStatus = {
    in_progress: [],
    review: [],
    awaiting_interiors: [],
    compatibility: [],
    completed: [],
  };

  const disciplineLabels = {
    architectural: 'Arquitetônico',
    structural: 'Estrutural',
    electrical: 'Elétrico',
    hydrosanitary: 'Hidrossanitário',
    fireprotection: 'Prevenção de incêndio',
    survey: 'Sondagem',
    lighting: 'Luminotécnico',
    hvac: 'HVAC',
    landscaping: 'Paisagismo',
    foundation: 'Fundação',
    interiors: 'Interiores',
  };

  projects.forEach(project => {
    const disciplinesByStatusForProject = {};
    
    project.discipline_professionals?.forEach(dp => {
      const status = dp.status || 'in_progress';
      if (!disciplinesByStatusForProject[status]) {
        disciplinesByStatusForProject[status] = [];
      }
      disciplinesByStatusForProject[status].push(dp);
    });

    Object.keys(disciplinesByStatusForProject).forEach(status => {
      if (projectsByStatus[status]) {
        projectsByStatus[status].push({
          id: project.id,
          name: project.name,
          clientId: project.client_id,
          disciplines: disciplinesByStatusForProject[status],
        });
      }
    });
  });

  const getClientName = (clientId) => {
    const client = clients.find((c) => c.id === clientId);
    return client?.name || "—";
  };

  const getClientCode = (clientId) => {
    const client = clients.find((c) => c.id === clientId);
    return client?.client_code || "";
  };

  const getProfessionalName = (professionalId) => {
    const professional = professionals.find((p) => p.id === professionalId);
    return professional?.name || "";
  };

  // Alertas de vencimento
  const getDuePayments = () => {
    const today = new Date();
    const currentDay = today.getDate();
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();

    return monthlyExpenses.
    filter((expense) => expense.is_active && expense.due_day).
    map((expense) => {
      const dueDate = new Date(currentYear, currentMonth, expense.due_day);
      const daysUntilDue = Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24));

      return {
        ...expense,
        dueDate,
        daysUntilDue,
        isOverdue: daysUntilDue < 0,
        isDueSoon: daysUntilDue >= 0 && daysUntilDue <= 7
      };
    }).
    filter((expense) => expense.isOverdue || expense.isDueSoon).
    sort((a, b) => a.daysUntilDue - b.daysUntilDue);
  };

  const duePayments = getDuePayments();
  
  const userType = currentUser?.user_type || "colaborador";
  const isDiretoria = userType === "diretoria";
  const showFinancials = isDiretoria;
  const isPartnerCompany = userType === "empresa_parceira";
  const isProfessional = userType === "profissional_parceiro";
  const partnerCompanyId = currentUser?.partner_company_id;
  const professionalId = currentUser?.professional_id;

  // Filtrar projetos para parceiros
  const userProjects = isPartnerCompany 
    ? projects.filter(p => p.partner_company_id === partnerCompanyId)
    : isProfessional
    ? projects.filter(p => p.discipline_professionals?.some(dp => dp.professional_id === professionalId))
    : projects;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      <div className="mx-auto px-4 py-12 max-w-7xl sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-12">
          <div>
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-2">Dashboard</h1>
            <p className="text-slate-400">Visão geral do seu negócio</p>
          </div>
          {isDiretoria && (
            <Button 
              onClick={() => setShowProjectForm(true)} 
              className="w-fit gap-2 bg-white text-slate-900 hover:bg-slate-100 font-semibold"
            >
              <Plus className="w-4 h-4" />
              Novo projeto
            </Button>
          )}
        </div>

        {/* Alertas de Vencimentos */}
        {isDiretoria && duePayments.length > 0 && (
          <div className="mb-8 bg-red-950/30 border border-red-700/50 rounded-xl p-4 flex gap-3">
            <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <h3 className="font-semibold text-red-300 text-sm mb-2">Pagamentos para atenção</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {duePayments.slice(0, 4).map(e => (
                  <div key={e.id} className="text-xs text-red-200">
                    <span className="font-medium">{e.name}</span>
                    <span className="text-red-300"> — {e.daysUntilDue < 0 ? `${Math.abs(e.daysUntilDue)}d atrasado` : `Vence em ${e.daysUntilDue}d`}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* KPIs Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
          {/* Clientes */}
          <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6 hover:bg-slate-800/70 transition-colors">
            <div className="flex items-center justify-between mb-3">
              <Users className="w-5 h-5 text-blue-400" />
              <span className="text-2xl font-bold text-white">{clients.length}</span>
            </div>
            <p className="text-slate-400 text-sm">Clientes</p>
          </div>

          {/* Projetos Ativos */}
          <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6 hover:bg-slate-800/70 transition-colors">
            <div className="flex items-center justify-between mb-3">
              <FolderKanban className="w-5 h-5 text-emerald-400" />
              <span className="text-2xl font-bold text-white">{activeProjects}</span>
            </div>
            <p className="text-slate-400 text-sm">Em andamento</p>
            <p className="text-slate-500 text-xs mt-1">{completedProjects} concluídos</p>
          </div>

          {/* Financeiro */}
          {showFinancials && (
            <>
              <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6 hover:bg-slate-800/70 transition-colors">
                <div className="flex items-center justify-between mb-3">
                  <DollarSign className="w-5 h-5 text-amber-400" />
                  <span className="text-xl font-bold text-white">R$ {(totalValue / 1000).toFixed(0)}k</span>
                </div>
                <p className="text-slate-400 text-sm">Valor total</p>
              </div>

              <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6 hover:bg-slate-800/70 transition-colors">
                <div className="flex items-center justify-between mb-3">
                  <Building2 className="w-5 h-5 text-purple-400" />
                  <span className="text-2xl font-bold text-white">{professionals.length}</span>
                </div>
                <p className="text-slate-400 text-sm">Profissionais</p>
              </div>
            </>
          )}
        </div>

        {/* Partner/Professional Content */}
        {isPartnerCompany && partnerCompanyId && (
          <div className="mb-12">
            <PartnerPaymentsSummary projects={userProjects} partnerCompanyId={partnerCompanyId} />
          </div>
        )}

        {isProfessional && professionalId && (
          <div className="mb-12 space-y-8">
            <ProfessionalPaymentsSummary projects={userProjects} professionalId={professionalId} />
            <ProfessionalProjectsList projects={userProjects} professionalId={professionalId} clients={clients} />
          </div>
        )}

        {/* Direção Content */}
        {isDiretoria && (
          <>
            {/* Chart */}
            <div className="mb-12">
              <h2 className="text-xl font-bold text-white mb-4">Distribuição de Projetos</h2>
              <ProjectDistributionChart projects={projects} clients={clients} />
            </div>

            {/* Status Grid */}
            <div>
              <h2 className="text-xl font-bold text-white mb-4">Status de Disciplinas por Projeto</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {Object.entries(projectsByStatus).map(([status, statusProjects]) => {
                  if (statusProjects.length === 0) return null;
                  
                  const statusIcons = {
                    in_progress: <Zap className="w-4 h-4" />,
                    review: <AlertCircle className="w-4 h-4" />,
                    awaiting_interiors: <Zap className="w-4 h-4" />,
                    compatibility: <AlertCircle className="w-4 h-4" />,
                    completed: <CheckCircle2 className="w-4 h-4" />
                  };

                  const statusBgColors = {
                    in_progress: 'bg-blue-950/30 border-blue-700/50',
                    review: 'bg-yellow-950/30 border-yellow-700/50',
                    awaiting_interiors: 'bg-purple-950/30 border-purple-700/50',
                    compatibility: 'bg-orange-950/30 border-orange-700/50',
                    completed: 'bg-green-950/30 border-green-700/50'
                  };

                  const statusTextColors = {
                    in_progress: 'text-blue-300',
                    review: 'text-yellow-300',
                    awaiting_interiors: 'text-purple-300',
                    compatibility: 'text-orange-300',
                    completed: 'text-green-300'
                  };

                  const totalDisciplines = statusProjects.reduce((sum, p) => sum + p.disciplines.length, 0);

                  return (
                    <Card key={status} className={`${statusBgColors[status]} border rounded-lg p-4`}>
                      <div className="flex items-center gap-2 mb-3">
                        <div className={statusTextColors[status]}>
                          {statusIcons[status]}
                        </div>
                        <h3 className="font-semibold text-white text-sm">{statusLabels[status]}</h3>
                        <Badge className="ml-auto text-xs">{totalDisciplines} disciplinas</Badge>
                      </div>
                      
                      <div className="space-y-2 max-h-64 overflow-y-auto">
                        {statusProjects.map(project => {
                          const clientCode = getClientCode(project.clientId);
                          return (
                            <div key={project.id} className="bg-slate-900/40 rounded p-2">
                              <p className="font-medium text-white text-xs mb-1">
                                {clientCode && <span className="text-slate-400 text-[10px]">#{clientCode}</span>} {project.name}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    </Card>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </div>

      {/* New Project Dialog */}
      <Dialog open={showProjectForm} onOpenChange={setShowProjectForm}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Novo projeto</DialogTitle>
          </DialogHeader>
          <ProjectForm
            clients={clients}
            professionals={professionals}
            onSubmit={(data) => createProjectMutation.mutate(data)}
            onCancel={() => setShowProjectForm(false)}
            isLoading={createProjectMutation.isPending} />

        </DialogContent>
      </Dialog>
    </div>);

}