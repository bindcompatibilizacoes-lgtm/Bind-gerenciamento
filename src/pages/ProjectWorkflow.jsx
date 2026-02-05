import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Edit, Eye, Calendar, Loader2 } from 'lucide-react';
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
import { Input } from '@/components/ui/input';
import { format } from 'date-fns';

const statusLabels = {
  in_progress: 'Andamento',
  completed: 'Finalizado',
  review: 'Revisão',
  awaiting_interiors: 'Aguardando Interiores',
  compatibility: 'Em compatibilização'
};

const statusColors = {
  in_progress: 'bg-blue-100 text-blue-800 border-blue-200',
  completed: 'bg-green-100 text-green-800 border-green-200',
  review: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  awaiting_interiors: 'bg-purple-100 text-purple-800 border-purple-200',
  compatibility: 'bg-orange-100 text-orange-800 border-orange-200'
};

const disciplineLabels = {
  architecture: 'Arquitetura',
  structure: 'Estrutura',
  electrical: 'Elétrica',
  hydraulic: 'Hidráulica',
  hvac: 'HVAC',
  gas: 'Gás',
  fire: 'Incêndio',
  interiors: 'Interiores'
};

export default function ProjectWorkflow() {
  const [editingDiscipline, setEditingDiscipline] = useState(null);
  const [disciplineDates, setDisciplineDates] = useState({});
  const queryClient = useQueryClient();

  const { data: projects = [] } = useQuery({
    queryKey: ['projects'],
    queryFn: () => base44.entities.Project.list('-created_date'),
  });

  const { data: clients = [] } = useQuery({
    queryKey: ['clients'],
    queryFn: () => base44.entities.Client.list(),
  });

  const { data: professionals = [] } = useQuery({
    queryKey: ['professionals'],
    queryFn: () => base44.entities.Professional.list(),
  });

  const updateProjectMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Project.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      setEditingDiscipline(null);
    },
  });

  const handleDisciplineDatesSave = () => {
    if (!editingDiscipline) return;

    const updatedDisciplines = editingDiscipline.project.discipline_professionals.map(dp => {
      if (dp.discipline === editingDiscipline.discipline) {
        return {
          ...dp,
          start_date: disciplineDates.start_date || dp.start_date,
          completion_date: disciplineDates.completion_date || dp.completion_date,
        };
      }
      return dp;
    });

    updateProjectMutation.mutate({
      id: editingDiscipline.project.id,
      data: { discipline_professionals: updatedDisciplines }
    });
  };

  const getClientName = (clientId) => {
    return clients.find(c => c.id === clientId)?.name || '-';
  };

  const getProfessionalName = (professionalId) => {
    return professionals.find(p => p.id === professionalId)?.name || '-';
  };

  const projectsByStatus = {
    in_progress: projects.filter(p => p.status === 'in_progress'),
    review: projects.filter(p => p.status === 'review'),
    awaiting_interiors: projects.filter(p => p.status === 'awaiting_interiors'),
    compatibility: projects.filter(p => p.status === 'compatibility'),
    completed: projects.filter(p => p.status === 'completed'),
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Fluxo de Projetos</h1>
        <p className="text-slate-500 mt-1">Gestão visual das disciplinas dos projetos</p>
      </div>

      <div className="flex gap-6 overflow-x-auto pb-4">
        {Object.entries(projectsByStatus).map(([status, statusProjects]) => (
          <div key={status} className="flex-shrink-0 w-80">
            <Card className="h-full">
              <div className="p-4 border-b bg-slate-50">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-slate-900">{statusLabels[status]}</h3>
                  <Badge className={statusColors[status]}>
                    {statusProjects.length}
                  </Badge>
                </div>
              </div>

              <div className="p-3 space-y-3 max-h-[calc(100vh-280px)] overflow-y-auto">
                {statusProjects.length === 0 ? (
                  <p className="text-slate-400 text-sm text-center py-8">Nenhum projeto</p>
                ) : (
                  statusProjects.map(project => (
                    <Card key={project.id} className="p-3 hover:shadow-md transition-shadow border-l-4 border-l-slate-300">
                      <div className="mb-2">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="font-semibold text-sm text-slate-900 flex-1">{project.name}</h4>
                          <Link to={createPageUrl('ProjectDetails') + `?id=${project.id}`}>
                            <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                              <Eye className="w-3 h-3" />
                            </Button>
                          </Link>
                        </div>
                        <p className="text-xs text-slate-500 mt-1">{getClientName(project.client_id)}</p>
                      </div>

                      {project.discipline_professionals?.length > 0 ? (
                        <div className="space-y-2 mt-3 pt-2 border-t">
                          {project.discipline_professionals.map((dp, idx) => (
                            <div key={idx} className="bg-slate-50 rounded-lg p-2 hover:bg-slate-100 transition-colors">
                              <div className="flex items-center justify-between mb-1">
                                <Badge variant="outline" className="text-xs font-medium">
                                  {disciplineLabels[dp.discipline] || dp.discipline}
                                </Badge>
                                <Button 
                                  variant="ghost" 
                                  size="sm"
                                  className="h-5 w-5 p-0"
                                  onClick={() => {
                                    setEditingDiscipline({ project, discipline: dp.discipline, data: dp });
                                    setDisciplineDates({
                                      start_date: dp.start_date || '',
                                      completion_date: dp.completion_date || ''
                                    });
                                  }}
                                >
                                  <Calendar className="w-3 h-3 text-slate-500" />
                                </Button>
                              </div>
                              <p className="text-xs text-slate-600">
                                {getProfessionalName(dp.professional_id)}
                              </p>
                              {(dp.start_date || dp.completion_date) && (
                                <div className="text-xs text-slate-500 mt-1 space-y-0.5">
                                  {dp.start_date && (
                                    <div>Início: {format(new Date(dp.start_date), 'dd/MM/yyyy')}</div>
                                  )}
                                  {dp.completion_date && (
                                    <div>Conclusão: {format(new Date(dp.completion_date), 'dd/MM/yyyy')}</div>
                                  )}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs text-slate-400 mt-2">Sem disciplinas</p>
                      )}
                    </Card>
                  ))
                )}
              </div>
            </Card>
          </div>
        ))}
      </div>

      <Dialog open={!!editingDiscipline} onOpenChange={() => setEditingDiscipline(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Editar Datas da Disciplina</DialogTitle>
          </DialogHeader>

          <div className="space-y-4 mt-4">
            <div className="space-y-1">
              <p className="text-sm text-slate-900 font-medium">{editingDiscipline?.project.name}</p>
              <p className="text-sm text-slate-600">
                {disciplineLabels[editingDiscipline?.discipline] || editingDiscipline?.discipline}
              </p>
            </div>

            <div className="space-y-2">
              <Label>Data de Início</Label>
              <Input
                type="date"
                value={disciplineDates.start_date || ''}
                onChange={(e) => setDisciplineDates({ ...disciplineDates, start_date: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label>Data de Conclusão</Label>
              <Input
                type="date"
                value={disciplineDates.completion_date || ''}
                onChange={(e) => setDisciplineDates({ ...disciplineDates, completion_date: e.target.value })}
              />
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button type="button" variant="outline" onClick={() => setEditingDiscipline(null)}>
                Cancelar
              </Button>
              <Button 
                onClick={handleDisciplineDatesSave}
                disabled={updateProjectMutation.isPending}
              >
                {updateProjectMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Salvar
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}