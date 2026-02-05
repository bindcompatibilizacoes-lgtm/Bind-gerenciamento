import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Users,
  DollarSign,
  TrendingUp,
  Plus,
  Building2,
  FolderKanban,
  GitBranch } from
"lucide-react";
import { createPageUrl } from "@/utils";
import StatsCard from "@/components/dashboard/StatsCard";
import ProjectForm from "@/components/forms/ProjectForm";
import ProjectDistributionChart from "@/components/dashboard/ProjectDistributionChart";
import ProjectWorkflowList from "@/components/dashboard/ProjectWorkflowList";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export default function Dashboard() {
  const [showProjectForm, setShowProjectForm] = useState(false);
  const queryClient = useQueryClient();

  const { data: clients = [] } = useQuery({
    queryKey: ['clients'],
    queryFn: () => base44.entities.Client.list()
  });

  const { data: projects = [] } = useQuery({
    queryKey: ['projects'],
    queryFn: () => base44.entities.Project.list('-created_date')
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

  const getClientName = (clientId) => {
    const client = clients.find((c) => c.id === clientId);
    return client?.name || "—";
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

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="bg-[#e6e6e6] mx-auto px-4 py-8 max-w-7xl sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">Início</h1>
            <p className="text-slate-500 mt-1">Visão geral dos seus projetos</p>
          </div>
          <Button onClick={() => setShowProjectForm(true)} className="gap-2">
            <Plus className="w-4 h-4" />
            Novo projeto
          </Button>
        </div>



        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatsCard
            title="Total de clientes"
            value={clients.length}
            icon={Users}
            color="blue" />

          <StatsCard
            title="Projetos ativos"
            value={activeProjects}
            subtitle={`${completedProjects} concluídos`}
            icon={FolderKanban}
            color="purple" />

          <StatsCard
            title="Valor total"
            value={`R$ ${totalValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`}
            icon={DollarSign}
            color="green" />

          <StatsCard
            title="Profissionais"
            value={professionals.length}
            icon={Building2}
            color="orange" />

        </div>

        {/* Distribuição por Fase */}
        <ProjectDistributionChart projects={projects} clients={clients} />

        {/* Fluxo de Projetos */}
        <Card className="p-6 mt-8">
          <div className="flex items-center gap-2 mb-6">
            <GitBranch className="w-5 h-5 text-slate-700" />
            <h2 className="text-lg font-semibold text-slate-900">Fluxo de Projetos</h2>
          </div>

          <Tabs defaultValue="andamento" className="w-full">
            <TabsList className="grid w-full grid-cols-5 mb-6">
              <TabsTrigger value="andamento">Em Andamento</TabsTrigger>
              <TabsTrigger value="finalizados">Finalizados</TabsTrigger>
              <TabsTrigger value="revisao">Em Revisão</TabsTrigger>
              <TabsTrigger value="aguardando_interiores">Aguardando Interiores</TabsTrigger>
              <TabsTrigger value="compatibilizacao">Em Compatibilização</TabsTrigger>
            </TabsList>

            <TabsContent value="andamento">
              <ProjectWorkflowList 
                projects={projects} 
                clients={clients} 
                stage="andamento" 
              />
            </TabsContent>

            <TabsContent value="finalizados">
              <ProjectWorkflowList 
                projects={projects} 
                clients={clients} 
                stage="finalizados" 
              />
            </TabsContent>

            <TabsContent value="revisao">
              <ProjectWorkflowList 
                projects={projects} 
                clients={clients} 
                stage="revisao" 
              />
            </TabsContent>

            <TabsContent value="aguardando_interiores">
              <ProjectWorkflowList 
                projects={projects} 
                clients={clients} 
                stage="aguardando_interiores" 
              />
            </TabsContent>

            <TabsContent value="compatibilizacao">
              <ProjectWorkflowList 
                projects={projects} 
                clients={clients} 
                stage="compatibilizacao" 
              />
            </TabsContent>
          </Tabs>
        </Card>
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