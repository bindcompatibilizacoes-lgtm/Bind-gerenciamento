import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Search, Pencil, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import ProjectForm from "@/components/forms/ProjectForm";
import SortSelect from "@/components/ui/sort-select";
import React from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

const disciplineLabels = {
  architecture: "Arquitetura",
  structural: "Estrutural",
  hydrosanitary: "Hidrossanitário",
  electrical: "Elétrico",
  survey: "Sondagem",
  topography: "Topografia"
};

const statusLabels = {
  pending: "Pendente",
  in_progress: "Em andamento",
  review: "Em revisão",
  completed: "Concluído",
  cancelled: "Cancelado"
};

const statusColors = {
  pending: "bg-yellow-100 text-yellow-700",
  in_progress: "bg-blue-100 text-blue-700",
  review: "bg-purple-100 text-purple-700",
  completed: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-700"
};

export default function Projects() {
  const [showForm, setShowForm] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [deletingProject, setDeletingProject] = useState(null);
  const [search, setSearch] = useState("");
  const [disciplineFilter, setDisciplineFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("-client_code");
  const [currentUser, setCurrentUser] = useState(null);
  const queryClient = useQueryClient();

  useEffect(() => {
    base44.auth.me().then(user => setCurrentUser(user)).catch(() => {});
  }, []);

  const { data: clients = [] } = useQuery({
    queryKey: ['clients'],
    queryFn: () => base44.entities.Client.list()
  });

  const { data: allProjects = [] } = useQuery({
    queryKey: ['projects'],
    queryFn: () => base44.entities.Project.list()
  });

  // Ordenar projetos baseado em sortBy
  const projects = React.useMemo(() => {
    const sorted = [...allProjects];
    if (sortBy === "-client_code" || sortBy === "client_code") {
      sorted.sort((a, b) => {
        const clientA = clients.find(c => c.id === a.client_id)?.client_code || "";
        const clientB = clients.find(c => c.id === b.client_id)?.client_code || "";
        return sortBy === "-client_code" ? clientB.localeCompare(clientA) : clientA.localeCompare(clientB);
      });
    } else if (sortBy === "name" || sortBy === "-name") {
      sorted.sort((a, b) => sortBy === "-name" ? b.name.localeCompare(a.name) : a.name.localeCompare(b.name));
    } else if (sortBy === "created_date" || sortBy === "-created_date") {
      sorted.sort((a, b) => {
        const dateA = new Date(a.created_date);
        const dateB = new Date(b.created_date);
        return sortBy === "-created_date" ? dateB - dateA : dateA - dateB;
      });
    }
    return sorted;
  }, [allProjects, clients, sortBy]);

  const { data: professionals = [] } = useQuery({
    queryKey: ['professionals'],
    queryFn: () => base44.entities.Professional.list()
  });

  const { data: partnerCompanies = [] } = useQuery({
    queryKey: ['partnerCompanies'],
    queryFn: () => base44.entities.PartnerCompany.list()
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Project.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      setShowForm(false);
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Project.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      setEditingProject(null);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Project.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      setDeletingProject(null);
    }
  });

  const getClientName = (clientId) => {
    const client = clients.find(c => c.id === clientId);
    return client?.name || "—";
  };

  const getClientCode = (clientId) => {
    const client = clients.find(c => c.id === clientId);
    return client?.client_code || "";
  };

  const getProfessionalName = (professionalId) => {
    const professional = professionals.find(p => p.id === professionalId);
    return professional?.name || "—";
  };

  const userType = currentUser?.user_type || "colaborador";
  const partnerCompanyId = currentUser?.partner_company_id;
  const professionalId = currentUser?.professional_id;

  const filteredProjects = projects.filter(project => {
    // Filtro por tipo de usuário
    if (userType === "empresa_parceira" && partnerCompanyId) {
      if (project.partner_company_id !== partnerCompanyId) return false;
    }
    if (userType === "profissional_parceiro" && professionalId) {
      const hasProfessional = project.discipline_professionals?.some(dp => dp.professional_id === professionalId);
      if (!hasProfessional) return false;
    }

    const matchesSearch = project.name?.toLowerCase().includes(search.toLowerCase()) ||
      getClientName(project.client_id).toLowerCase().includes(search.toLowerCase());
    const matchesDiscipline = disciplineFilter === "all" || 
      project.discipline_professionals?.some(dp => dp.discipline === disciplineFilter);
    const matchesStatus = statusFilter === "all" || project.status === statusFilter;
    return matchesSearch && matchesDiscipline && matchesStatus;
  });

  const formatCurrency = (value) => {
    return value ? `R$ ${value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` : "—";
  };

  const formatDate = (date) => {
    return date ? format(new Date(date), "dd/MM/yyyy") : "—";
  };

  const calculateBalance = (project) => {
    const projectValue = project.project_value || 0;
    const professionalCost = project.professional_cost || 0;
    return projectValue - professionalCost;
  };

  const calculatePendingToProfessional = (project) => {
    const cost = project.professional_cost || 0;
    const paid = project.paid_to_professional || 0;
    return cost - paid;
  };

  const calculatePendingFromClient = (project) => {
    const value = project.project_value || 0;
    const received = project.received_from_client || 0;
    return value - received;
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">Projetos</h1>
            <p className="text-slate-500 mt-1">{filteredProjects.length} projetos {userType !== "diretoria" ? "atribuídos" : "no total"}</p>
          </div>
          {userType === "diretoria" && (
            <Button onClick={() => setShowForm(true)} className="gap-2">
              <Plus className="w-4 h-4" />
              Novo projeto
            </Button>
          )}
        </div>

        {/* Filters */}
        <div className="flex flex-col lg:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <Input
              placeholder="Buscar projetos..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 bg-white"
            />
          </div>
          <div className="flex gap-3">
            <SortSelect
              value={sortBy}
              onValueChange={setSortBy}
              options={[
                { value: "-client_code", label: "Código (decrescente)", icon: "desc" },
                { value: "client_code", label: "Código (crescente)", icon: "asc" },
                { value: "name", label: "Nome (A-Z)", icon: "alpha" },
                { value: "-name", label: "Nome (Z-A)", icon: "alpha" },
                { value: "-created_date", label: "Mais recentes", icon: "date" },
                { value: "created_date", label: "Mais antigos", icon: "date" }
              ]}
            />
            <Select value={disciplineFilter} onValueChange={setDisciplineFilter}>
              <SelectTrigger className="w-40 bg-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas disciplinas</SelectItem>
                <SelectItem value="architecture">Arquitetura</SelectItem>
                <SelectItem value="structural">Estrutural</SelectItem>
                <SelectItem value="hydrosanitary">Hidrossanitário</SelectItem>
                <SelectItem value="electrical">Elétrico</SelectItem>
                <SelectItem value="survey">Sondagem</SelectItem>
                <SelectItem value="topography">Topografia</SelectItem>
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-40 bg-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos status</SelectItem>
                <SelectItem value="pending">Pendente</SelectItem>
                <SelectItem value="in_progress">Em andamento</SelectItem>
                <SelectItem value="review">Em revisão</SelectItem>
                <SelectItem value="completed">Concluído</SelectItem>
                <SelectItem value="cancelled">Cancelado</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50">
                  <TableHead className="font-semibold">Código</TableHead>
                  <TableHead className="font-semibold">Projeto</TableHead>
                  <TableHead className="font-semibold">Cliente</TableHead>
                  <TableHead className="font-semibold">Disciplina</TableHead>
                  <TableHead className="font-semibold">Profissional</TableHead>
                  <TableHead className="font-semibold">Status</TableHead>
                  <TableHead className="font-semibold text-right">Valor</TableHead>
                  <TableHead className="font-semibold text-right">Custo Prof.</TableHead>
                  <TableHead className="font-semibold text-right">Margem</TableHead>
                  <TableHead className="font-semibold text-right">Pago Prof.</TableHead>
                  <TableHead className="font-semibold text-right">A Pagar Prof.</TableHead>
                  <TableHead className="font-semibold text-right">Recebido</TableHead>
                  <TableHead className="font-semibold text-right">A Receber</TableHead>
                  <TableHead className="font-semibold">Prazo</TableHead>
                  <TableHead className="font-semibold text-center">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredProjects.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={15} className="text-center py-8 text-slate-500">
                      Nenhum projeto encontrado
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredProjects.map((project) => {
                    const clientCode = getClientCode(project.client_id);
                    return (
                      <TableRow key={project.id} className="hover:bg-slate-50">
                        <TableCell className="font-mono text-sm text-slate-700">{clientCode || "—"}</TableCell>
                        <TableCell className="font-medium">
                          <Link 
                            to={createPageUrl("ProjectDetails") + `?id=${project.id}`}
                            className="text-blue-600 hover:text-blue-800 hover:underline"
                          >
                            {project.name}
                          </Link>
                        </TableCell>
                        <TableCell>{getClientName(project.client_id)}</TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {project.discipline_professionals?.map((dp, idx) => (
                            <span key={idx} className="text-xs px-2 py-1 rounded-md bg-slate-100 text-slate-700">
                              {disciplineLabels[dp.discipline]}
                            </span>
                          )) || "—"}
                        </div>
                      </TableCell>
                      <TableCell className="text-sm">
                        <div className="space-y-1">
                          {project.discipline_professionals?.map((dp, idx) => (
                            <div key={idx} className="text-xs">
                              <span className="font-medium">{disciplineLabels[dp.discipline]}:</span>{" "}
                              {getProfessionalName(dp.professional_id)}
                            </div>
                          )) || "—"}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={`${statusColors[project.status]} border-0 text-xs`}>
                          {statusLabels[project.status]}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right font-medium">
                        {formatCurrency(project.project_value)}
                      </TableCell>
                      <TableCell className="text-right">
                        {formatCurrency(project.professional_cost)}
                      </TableCell>
                      <TableCell className="text-right font-medium text-green-700">
                        {formatCurrency(calculateBalance(project))}
                      </TableCell>
                      <TableCell className="text-right text-blue-600">
                        {formatCurrency(project.paid_to_professional)}
                      </TableCell>
                      <TableCell className="text-right font-medium text-red-600">
                        {formatCurrency(calculatePendingToProfessional(project))}
                      </TableCell>
                      <TableCell className="text-right text-green-600">
                        {formatCurrency(project.received_from_client)}
                      </TableCell>
                      <TableCell className="text-right font-medium text-orange-600">
                        {formatCurrency(calculatePendingFromClient(project))}
                      </TableCell>
                      <TableCell className="text-sm">{formatDate(project.deadline)}</TableCell>
                      <TableCell>
                        {userType === "diretoria" && (
                          <div className="flex items-center justify-center gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              onClick={() => setEditingProject(project)}
                            >
                              <Pencil className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                              onClick={() => setDeletingProject(project)}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        )}
                      </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </div>

        {/* Summary */}
        <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-lg border border-slate-200 p-4">
            <p className="text-sm text-slate-500">Total em projetos</p>
            <p className="text-xl font-semibold text-slate-900">
              {formatCurrency(projects.reduce((sum, p) => sum + (p.project_value || 0), 0))}
            </p>
          </div>
          <div className="bg-white rounded-lg border border-slate-200 p-4">
            <p className="text-sm text-slate-500">Total custos</p>
            <p className="text-xl font-semibold text-slate-900">
              {formatCurrency(projects.reduce((sum, p) => sum + (p.professional_cost || 0), 0))}
            </p>
          </div>
          <div className="bg-white rounded-lg border border-slate-200 p-4">
            <p className="text-sm text-slate-500">A pagar profissionais</p>
            <p className="text-xl font-semibold text-red-600">
              {formatCurrency(projects.reduce((sum, p) => sum + calculatePendingToProfessional(p), 0))}
            </p>
          </div>
          <div className="bg-white rounded-lg border border-slate-200 p-4">
            <p className="text-sm text-slate-500">A receber clientes</p>
            <p className="text-xl font-semibold text-orange-600">
              {formatCurrency(projects.reduce((sum, p) => sum + calculatePendingFromClient(p), 0))}
            </p>
          </div>
        </div>
      </div>

      {/* Create Dialog */}
      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Novo projeto</DialogTitle>
          </DialogHeader>
          <ProjectForm
            clients={clients}
            professionals={professionals}
            partnerCompanies={partnerCompanies}
            onSubmit={(data) => createMutation.mutate(data)}
            onCancel={() => setShowForm(false)}
            isLoading={createMutation.isPending}
          />
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={!!editingProject} onOpenChange={() => setEditingProject(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Editar projeto</DialogTitle>
          </DialogHeader>
          <ProjectForm
            project={editingProject}
            clients={clients}
            professionals={professionals}
            partnerCompanies={partnerCompanies}
            onSubmit={(data) => updateMutation.mutate({ id: editingProject.id, data })}
            onCancel={() => setEditingProject(null)}
            isLoading={updateMutation.isPending}
          />
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deletingProject} onOpenChange={() => setDeletingProject(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir projeto</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir o projeto "{deletingProject?.name}"? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 hover:bg-red-700"
              onClick={() => deleteMutation.mutate(deletingProject.id)}
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}