import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Eye } from 'lucide-react';
import { createPageUrl } from '@/utils';
import { Link } from 'react-router-dom';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';

const statusLabels = {
  in_progress: 'Andamento',
  completed: 'Finalizado',
  review: 'Revisão',
  awaiting_interiors: 'Aguardando Interiores',
  compatibility: 'Em compatibilização'
};

const statusColors = {
  in_progress: 'bg-blue-500',
  completed: 'bg-green-500',
  review: 'bg-yellow-500',
  awaiting_interiors: 'bg-purple-500',
  compatibility: 'bg-orange-500'
};

const statusBadgeColors = {
  in_progress: 'bg-blue-100 text-blue-800',
  completed: 'bg-green-100 text-green-800',
  review: 'bg-yellow-100 text-yellow-800',
  awaiting_interiors: 'bg-purple-100 text-purple-800',
  compatibility: 'bg-orange-100 text-orange-800'
};

export default function ProjectWorkflow() {
  const [editingProject, setEditingProject] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState('');
  const queryClient = useQueryClient();

  const { data: projects = [] } = useQuery({
    queryKey: ['projects'],
    queryFn: () => base44.entities.Project.list('-created_date'),
  });

  const { data: clients = [] } = useQuery({
    queryKey: ['clients'],
    queryFn: () => base44.entities.Client.list(),
  });

  const updateProjectMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Project.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      setEditingProject(null);
    },
  });

  const handleStatusChange = () => {
    if (editingProject && selectedStatus) {
      updateProjectMutation.mutate({
        id: editingProject.id,
        data: { status: selectedStatus }
      });
    }
  };

  const getClientCode = (clientId) => {
    return clients.find(c => c.id === clientId)?.client_code || '';
  };

  const projectsByStatus = {
    in_progress: projects.filter(p => p.status === 'in_progress'),
    review: projects.filter(p => p.status === 'review'),
    awaiting_interiors: projects.filter(p => p.status === 'awaiting_interiors'),
    compatibility: projects.filter(p => p.status === 'compatibility'),
    completed: projects.filter(p => p.status === 'completed'),
  };

  return (
    <div className="h-full flex flex-col">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Fluxo de Projetos</h1>
        <p className="text-slate-500 mt-1">Visualize e gerencie o status de todos os projetos</p>
      </div>

      <div className="flex-1 overflow-x-auto">
        <div className="flex gap-4 h-full min-w-max pb-4">
          {Object.entries(projectsByStatus).map(([status, statusProjects]) => (
            <div key={status} className="flex-shrink-0 w-80">
              <div className="bg-slate-100 rounded-lg p-3 mb-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-slate-900 flex items-center gap-2">
                    <div className={`w-3 h-3 rounded-full ${statusColors[status]}`}></div>
                    {statusLabels[status]}
                  </h3>
                  <Badge variant="secondary" className="text-xs">
                    {statusProjects.length}
                  </Badge>
                </div>
              </div>

              <div className="space-y-3 max-h-[calc(100vh-250px)] overflow-y-auto pr-2">
                {statusProjects.length === 0 ? (
                  <p className="text-sm text-slate-400 text-center py-8">Nenhum projeto</p>
                ) : (
                  statusProjects.map(project => {
                    const clientCode = getClientCode(project.client_id);
                    return (
                      <Link 
                        key={project.id}
                        to={createPageUrl('ProjectDetails') + `?id=${project.id}`}
                      >
                        <Card className="p-3 hover:shadow-md transition-all cursor-pointer group">
                          <div className="flex items-start justify-between mb-2">
                            <h4 className="font-medium text-slate-900 text-sm group-hover:text-blue-600 transition-colors">
                              {clientCode && <span className="text-slate-500 font-mono mr-1">#{clientCode}</span>}
                              {project.name}
                            </h4>
                            <Button 
                              variant="ghost" 
                              size="sm"
                              className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                              onClick={(e) => {
                                e.preventDefault();
                                setEditingProject(project);
                                setSelectedStatus(project.status);
                              }}
                            >
                              <Eye className="w-3 h-3" />
                            </Button>
                          </div>
                          {project.discipline_professionals?.length > 0 && (
                            <div className="flex flex-wrap gap-1">
                              {project.discipline_professionals.map((dp, idx) => (
                                <span key={idx} className="text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                                  {dp.discipline}
                                </span>
                              ))}
                            </div>
                          )}
                        </Card>
                      </Link>
                    );
                  })
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <Dialog open={!!editingProject} onOpenChange={() => setEditingProject(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Alterar Status do Projeto</DialogTitle>
          </DialogHeader>

          <div className="space-y-4 mt-4">
            <div>
              <p className="text-sm text-slate-600 mb-2">Projeto: <span className="font-semibold">{editingProject?.name}</span></p>
            </div>

            <div className="space-y-2">
              <Label>Novo Status</Label>
              <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="in_progress">Andamento</SelectItem>
                  <SelectItem value="review">Revisão</SelectItem>
                  <SelectItem value="awaiting_interiors">Aguardando Interiores</SelectItem>
                  <SelectItem value="compatibility">Em compatibilização</SelectItem>
                  <SelectItem value="completed">Finalizado</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button type="button" variant="outline" onClick={() => setEditingProject(null)}>
                Cancelar
              </Button>
              <Button 
                onClick={handleStatusChange}
                disabled={updateProjectMutation.isPending || !selectedStatus}
              >
                Salvar
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}