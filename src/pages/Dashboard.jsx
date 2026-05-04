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
  FolderKanban } from
"lucide-react";
import { createPageUrl } from "@/utils";
import { Link } from "react-router-dom";
import StatsCard from "@/components/dashboard/StatsCard";
import MetricCard from "@/components/dashboard/MetricCard";
import StatusGrid from "@/components/dashboard/StatusGrid";
import AlertsSection from "@/components/dashboard/AlertsSection";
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
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto px-4 py-8 max-w-7xl sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Início</h1>
            <p className="text-slate-500 mt-1">Visão geral e status dos seus projetos</p>
          </div>
          {isDiretoria && (
            <Button onClick={() => setShowProjectForm(true)} className="gap-2 bg-slate-900 hover:bg-slate-800">
              <Plus className="w-4 h-4" />
              Novo projeto
            </Button>
          )}
        </div>

        {/* Alertas */}
        {isDiretoria && <AlertsSection duePayments={duePayments} />}

        {/* Métricas principais */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <MetricCard
            label="Total de clientes"
            value={clients.length}
            icon={Users}
          />

          <MetricCard
            label="Projetos ativos"
            value={activeProjects}
            description={`${completedProjects} concluídos`}
            icon={FolderKanban}
          />

          {showFinancials && (
            <>
              <MetricCard
                label="Valor total"
                value={`R$ ${totalValue.toLocaleString('pt-BR', { minimumFractionDigits: 0 })}`}
                icon={DollarSign}
              />

              <MetricCard
                label="Profissionais"
                value={professionals.length}
                icon={Building2}
              />
            </>
          )}
        </div>

        {/* Summary para Empresa Parceira */}
        {isPartnerCompany && partnerCompanyId && (
          <div className="mb-8">
            <PartnerPaymentsSummary projects={userProjects} partnerCompanyId={partnerCompanyId} />
          </div>
        )}

        {/* Summary para Profissional Parceiro */}
        {isProfessional && professionalId && (
          <div className="mb-8 space-y-6">
            <ProfessionalPaymentsSummary projects={userProjects} professionalId={professionalId} />
            <ProfessionalProjectsList projects={userProjects} professionalId={professionalId} clients={clients} />
          </div>
        )}

        {/* Distribuição por Fase */}
        {isDiretoria && (
          <div className="mb-8">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">Distribuição de Projetos</h2>
            <ProjectDistributionChart projects={projects} clients={clients} />
          </div>
        )}
        
        {/* Status dos Projetos */}
        <div>
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Status de Disciplinas</h2>
          <StatusGrid projectsByStatus={projectsByStatus} getClientCode={getClientCode} />
        </div>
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