import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Slider } from "@/components/ui/slider";
import { 
  ArrowLeft, 
  Calendar, 
  User, 
  DollarSign, 
  Pencil,
  Trash2,
  Clock
} from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Link, useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import ProjectForm from "@/components/forms/ProjectForm";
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

const disciplineLabels = {
  architecture: "Arquitetura",
  structural: "Estrutural",
  hydrosanitary: "Hidrossanitário",
  survey: "Sondagem",
  topography: "Topografia"
};

const disciplineColors = {
  architecture: "bg-blue-100 text-blue-700 border-blue-200",
  structural: "bg-violet-100 text-violet-700 border-violet-200",
  hydrosanitary: "bg-cyan-100 text-cyan-700 border-cyan-200",
  survey: "bg-amber-100 text-amber-700 border-amber-200",
  topography: "bg-emerald-100 text-emerald-700 border-emerald-200"
};

const statusLabels = {
  pending: "Pendente",
  in_progress: "Em andamento",
  review: "Em revisão",
  completed: "Concluído",
  cancelled: "Cancelado"
};

const statusColors = {
  pending: "bg-slate-100 text-slate-700",
  in_progress: "bg-blue-100 text-blue-700",
  review: "bg-amber-100 text-amber-700",
  completed: "bg-emerald-100 text-emerald-700",
  cancelled: "bg-rose-100 text-rose-700"
};

export default function ProjectDetails() {
  const urlParams = new URLSearchParams(window.location.search);
  const projectId = urlParams.get("id");
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [showEditForm, setShowEditForm] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [progressValue, setProgressValue] = useState(null);

  const { data: project, isLoading } = useQuery({
    queryKey: ['project', projectId],
    queryFn: () => base44.entities.Project.filter({ id: projectId }).then(res => res[0]),
    enabled: !!projectId
  });

  const { data: clients = [] } = useQuery({
    queryKey: ['clients'],
    queryFn: () => base44.entities.Client.list()
  });

  const { data: professionals = [] } = useQuery({
    queryKey: ['professionals'],
    queryFn: () => base44.entities.Professional.list()
  });

  const updateMutation = useMutation({
    mutationFn: (data) => base44.entities.Project.update(projectId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project', projectId] });
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      setShowEditForm(false);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: () => base44.entities.Project.delete(projectId),
    onSuccess: () => {
      navigate(createPageUrl("Projects"));
    }
  });

  const client = clients.find(c => c.id === project?.client_id);
  const professional = professionals.find(p => p.id === project?.professional_id);

  const handleProgressChange = (value) => {
    setProgressValue(value[0]);
  };

  const saveProgress = () => {
    if (progressValue !== null) {
      updateMutation.mutate({ progress: progressValue });
      setProgressValue(null);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <Card className="p-8 text-center border-0 shadow-sm">
          <h2 className="text-xl font-semibold text-slate-900 mb-2">Projeto não encontrado</h2>
          <p className="text-slate-500 mb-4">O projeto que você está procurando não existe.</p>
          <Link to={createPageUrl("Projects")}>
            <Button>Voltar para projetos</Button>
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <Link to={createPageUrl("Projects")} className="inline-flex items-center gap-2 text-slate-600 hover:text-slate-900 mb-6 transition-colors">
          <ArrowLeft className="w-4 h-4" />
          Voltar para projetos
        </Link>

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-8">
          <div>
            <div className="flex flex-wrap items-center gap-3 mb-2">
              <h1 className="text-2xl font-semibold text-slate-900">{project.name}</h1>
              <Badge className={`${statusColors[project.status]} border-0`}>
                {statusLabels[project.status]}
              </Badge>
            </div>
            <p className="text-slate-500">Cliente: {client?.name || "—"}</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setShowEditForm(true)} className="gap-2">
              <Pencil className="w-4 h-4" />
              Editar
            </Button>
            <Button variant="outline" className="text-red-600 hover:text-red-700 hover:bg-red-50" onClick={() => setShowDeleteConfirm(true)}>
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Info */}
          <div className="lg:col-span-2 space-y-6">
            {/* Progress Card */}
            <Card className="p-6 border-0 shadow-sm">
              <h3 className="font-semibold text-slate-900 mb-4">Progresso do projeto</h3>
              <div className="space-y-4">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Andamento</span>
                  <span className="font-semibold text-slate-900">
                    {progressValue !== null ? progressValue : project.progress || 0}%
                  </span>
                </div>
                <Slider
                  value={[progressValue !== null ? progressValue : (project.progress || 0)]}
                  onValueChange={handleProgressChange}
                  max={100}
                  step={5}
                  className="py-4"
                />
                {progressValue !== null && progressValue !== project.progress && (
                  <div className="flex gap-2 justify-end">
                    <Button variant="outline" size="sm" onClick={() => setProgressValue(null)}>
                      Cancelar
                    </Button>
                    <Button size="sm" onClick={saveProgress} disabled={updateMutation.isPending}>
                      Salvar
                    </Button>
                  </div>
                )}
              </div>
            </Card>

            {/* Description */}
            {project.description && (
              <Card className="p-6 border-0 shadow-sm">
                <h3 className="font-semibold text-slate-900 mb-3">Descrição</h3>
                <p className="text-slate-600 whitespace-pre-wrap">{project.description}</p>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Details Card */}
            <Card className="p-6 border-0 shadow-sm">
              <h3 className="font-semibold text-slate-900 mb-4">Detalhes</h3>
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-slate-500 mb-1">Disciplina</p>
                  <Badge variant="outline" className={`${disciplineColors[project.discipline]}`}>
                    {disciplineLabels[project.discipline]}
                  </Badge>
                </div>

                {professional && (
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-violet-100 flex items-center justify-center">
                      <User className="w-4 h-4 text-violet-600" />
                    </div>
                    <div>
                      <p className="text-sm text-slate-500">Profissional</p>
                      <p className="font-medium text-slate-900">{professional.name}</p>
                    </div>
                  </div>
                )}

                {project.value && (
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center">
                      <DollarSign className="w-4 h-4 text-emerald-600" />
                    </div>
                    <div>
                      <p className="text-sm text-slate-500">Valor</p>
                      <p className="font-medium text-slate-900">
                        R$ {project.value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                      </p>
                    </div>
                  </div>
                )}

                {project.start_date && (
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center">
                      <Calendar className="w-4 h-4 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-sm text-slate-500">Início</p>
                      <p className="font-medium text-slate-900">
                        {format(new Date(project.start_date), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
                      </p>
                    </div>
                  </div>
                )}

                {project.deadline && (
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center">
                      <Clock className="w-4 h-4 text-amber-600" />
                    </div>
                    <div>
                      <p className="text-sm text-slate-500">Prazo</p>
                      <p className="font-medium text-slate-900">
                        {format(new Date(project.deadline), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </Card>
          </div>
        </div>
      </div>

      {/* Edit Dialog */}
      <Dialog open={showEditForm} onOpenChange={setShowEditForm}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Editar projeto</DialogTitle>
          </DialogHeader>
          <ProjectForm
            project={project}
            clients={clients}
            professionals={professionals}
            onSubmit={(data) => updateMutation.mutate(data)}
            onCancel={() => setShowEditForm(false)}
            isLoading={updateMutation.isPending}
          />
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir projeto</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir o projeto "{project.name}"? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 hover:bg-red-700"
              onClick={() => deleteMutation.mutate()}
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}