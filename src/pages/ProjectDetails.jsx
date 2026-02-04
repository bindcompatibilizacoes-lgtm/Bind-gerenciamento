import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '../utils';
import { ArrowLeft, Trash2, Save } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

export default function ProjectDetails() {
  const navigate = useNavigate();
  const params = new URLSearchParams(window.location.search);
  const projectId = params.get('id');
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('pending');
  const queryClient = useQueryClient();

  const { data: project, isLoading } = useQuery({
    queryKey: ['project', projectId],
    queryFn: () => base44.entities.Project.filter({ id: projectId }),
    enabled: !!projectId,
    select: (data) => data?.[0],
  });

  const { data: client } = useQuery({
    queryKey: ['client', project?.client_id],
    queryFn: () => base44.entities.Client.filter({ id: project?.client_id }),
    enabled: !!project,
    select: (data) => data?.[0],
  });

  React.useEffect(() => {
    if (project) {
      setProgress(project.progress || 0);
      setStatus(project.status || 'pending');
    }
  }, [project]);

  const updateMutation = useMutation({
    mutationFn: ({ progress, status }) =>
      base44.entities.Project.update(projectId, { progress: parseInt(progress), status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project', projectId] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => base44.entities.Project.delete(projectId),
    onSuccess: () => {
      navigate(createPageUrl('Projects'));
    },
  });

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value || 0);
  };

  if (isLoading) {
    return <Skeleton className="h-screen w-full" />;
  }

  if (!project) {
    return (
      <div className="text-center py-16">
        <p className="text-slate-500">Projeto não encontrado</p>
        <Button onClick={() => navigate(createPageUrl('Projects'))} className="mt-4">
          Voltar para Projetos
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Button variant="ghost" onClick={() => navigate(createPageUrl('Projects'))}>
        <ArrowLeft className="w-4 h-4 mr-2" />
        Voltar
      </Button>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">{project.name}</h1>
            <p className="text-slate-500 mt-1">{client?.name}</p>
          </div>
          <Button variant="destructive" onClick={() => setDeleteOpen(true)}>
            <Trash2 className="w-4 h-4 mr-2" />
            Excluir
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8 pb-8 border-b border-slate-200">
          <div>
            <p className="text-sm text-slate-500">Valor do Projeto</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">{formatCurrency(project.project_value)}</p>
          </div>
          <div>
            <p className="text-sm text-slate-500">Recebido de Clientes</p>
            <p className="text-2xl font-bold text-green-600 mt-1">{formatCurrency(project.received_from_client)}</p>
          </div>
          <div>
            <p className="text-sm text-slate-500">Custo com Profissionais</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">{formatCurrency(project.professional_cost)}</p>
          </div>
          <div>
            <p className="text-sm text-slate-500">Margem</p>
            <p className="text-2xl font-bold text-blue-600 mt-1">
              {formatCurrency((project.received_from_client || 0) - (project.professional_cost || 0))}
            </p>
          </div>
        </div>

        <div className="space-y-6">
          <div>
            <label className="text-sm font-medium text-slate-900 block mb-2">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="pending">Pendente</option>
              <option value="in_progress">Em Andamento</option>
              <option value="completed">Concluído</option>
              <option value="cancelled">Cancelado</option>
            </select>
          </div>

          <div>
            <label className="text-sm font-medium text-slate-900 block mb-2">Progresso (%)</label>
            <Input
              type="number"
              min="0"
              max="100"
              value={progress}
              onChange={(e) => setProgress(e.target.value)}
            />
            <div className="mt-2 bg-slate-200 rounded-full h-2">
              <div
                className="bg-blue-600 h-2 rounded-full transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          <Button
            onClick={() => updateMutation.mutate({ progress, status })}
            disabled={updateMutation.isPending}
            className="w-full"
          >
            <Save className="w-4 h-4 mr-2" />
            Salvar Alterações
          </Button>

          {project.description && (
            <div>
              <p className="text-sm text-slate-500">Descrição</p>
              <p className="text-slate-900 mt-1">{project.description}</p>
            </div>
          )}
        </div>
      </div>

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir projeto?</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir "{project.name}"? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteMutation.mutate()}
              className="bg-red-600 hover:bg-red-700"
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}