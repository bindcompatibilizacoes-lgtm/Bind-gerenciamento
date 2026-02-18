import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Edit, Eye, Loader2 } from 'lucide-react';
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

const statusBorderColors = {
  in_progress: 'border-l-blue-500',
  completed: 'border-l-green-500',
  review: 'border-l-yellow-500',
  awaiting_interiors: 'border-l-purple-500',
  compatibility: 'border-l-orange-500'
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

export default function ProjectWorkflow() {
  const [editingDiscipline, setEditingDiscipline] = useState(null);
  const [disciplineDates, setDisciplineDates] = useState({});
  const [selectedStatus, setSelectedStatus] = useState('');
  const queryClient = useQueryClient();

  // Ler parâmetros da URL para destacar disciplina específica
  const urlParams = new URLSearchParams(window.location.search);
  const highlightProjectId = urlParams.get('project');
  const highlightDiscipline = urlParams.get('discipline');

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
          status: selectedStatus || dp.status || 'in_progress',
        };
      }
      return dp;
    });

    updateProjectMutation.mutate({
      id: editingDiscipline.project.id,
      data: { discipline_professionals: updatedDisciplines }
    });
  };

  const handleDisciplineStatusChange = (project, discipline, newStatus) => {
    const updatedDisciplines = project.discipline_professionals.map(dp => {
      if (dp.discipline === discipline) {
        return {
          ...dp,
          status: newStatus,
        };
      }
      return dp;
    });

    updateProjectMutation.mutate({
      id: project.id,
      data: { discipline_professionals: updatedDisciplines }
    });
  };

  const getClientName = (clientId) => {
    return clients.find(c => c.id === clientId)?.name || '-';
  };

  const getProfessionalName = (professionalId) => {
    return professionals.find(p => p.id === professionalId)?.name || '-';
  };

  // Organizar disciplinas por status
  const disciplinesByStatus = {
    in_progress: [],
    review: [],
    awaiting_interiors: [],
    compatibility: [],
    completed: [],
  };

  projects.forEach(project => {
    project.discipline_professionals?.forEach(dp => {
      const status = dp.status || 'in_progress';
      disciplinesByStatus[status].push({
        ...dp,
        project: project,
        projectName: project.name,
        clientId: project.client_id,
      });
    });
  });

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Fluxo de Projetos</h1>
        <p className="text-slate-500 mt-1">Gestão visual das disciplinas dos projetos</p>
      </div>

      <div className="flex gap-6 overflow-x-auto pb-4">
        {Object.entries(disciplinesByStatus).map(([status, disciplines]) => (
          <div key={status} className="flex-shrink-0 w-80">
            <Card className="h-full">
              <div className="p-4 border-b bg-slate-50">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-slate-900">{statusLabels[status]}</h3>
                  <Badge className={statusColors[status]}>
                    {disciplines.length}
                  </Badge>
                </div>
              </div>

              <div className="p-3 space-y-3 max-h-[calc(100vh-280px)] overflow-y-auto">
                {disciplines.length === 0 ? (
                  <p className="text-slate-400 text-sm text-center py-8">Nenhuma disciplina</p>
                ) : (
                  disciplines.map((dp, idx) => {
                    const isHighlighted = highlightProjectId === dp.project.id && highlightDiscipline === dp.discipline;
                    
                    return (
                    <Card 
                      key={`${dp.project.id}-${dp.discipline}-${idx}`} 
                      className={`p-3 hover:shadow-md transition-all border-l-4 ${
                        isHighlighted 
                          ? 'border-l-yellow-500 bg-yellow-50 shadow-lg ring-2 ring-yellow-300' 
                          : statusBorderColors[status]
                      }`}
                    >
                      <div className="mb-2">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1">
                            <Badge variant="outline" className="text-xs font-medium mb-1">
                              {disciplineLabels[dp.discipline] || dp.discipline}
                            </Badge>
                            <h4 className="font-semibold text-xs text-slate-900 mt-1">{dp.projectName}</h4>
                            <p className="text-xs text-slate-500">{getClientName(dp.clientId)}</p>
                          </div>
                          <div className="flex gap-1">
                            <Link to={createPageUrl('ProjectDetails') + `?id=${dp.project.id}`}>
                              <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                                <Eye className="w-3 h-3" />
                              </Button>
                            </Link>
                            <Button 
                              variant="ghost" 
                              size="sm"
                              className="h-6 w-6 p-0"
                              onClick={() => {
                                setEditingDiscipline({ project: dp.project, discipline: dp.discipline, data: dp });
                                setSelectedStatus(dp.status || 'in_progress');
                                setDisciplineDates({
                                  start_date: dp.start_date || '',
                                  completion_date: dp.completion_date || ''
                                });
                              }}
                            >
                              <Edit className="w-3 h-3 text-slate-500" />
                            </Button>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-1 mt-2 pt-2 border-t">
                        <p className="text-xs text-slate-600">
                          {getProfessionalName(dp.professional_id)}
                        </p>
                        {(dp.start_date || dp.completion_date) && (
                          <div className="text-xs text-slate-500 space-y-0.5">
                            {dp.start_date && (
                              <div>Início: {format(new Date(dp.start_date), 'dd/MM/yyyy')}</div>
                            )}
                            {dp.completion_date && (
                              <div>Fim: {format(new Date(dp.completion_date), 'dd/MM/yyyy')}</div>
                            )}
                          </div>
                        )}
                      </div>

                      <div className="mt-2">
                        <Select 
                          value={dp.status || 'in_progress'} 
                          onValueChange={(newStatus) => handleDisciplineStatusChange(dp.project, dp.discipline, newStatus)}
                        >
                          <SelectTrigger className="h-7 text-xs">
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
                    </Card>
                    );
                  })
                )}
              </div>
            </Card>
          </div>
        ))}
      </div>

      <Dialog open={!!editingDiscipline} onOpenChange={() => setEditingDiscipline(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Editar Disciplina</DialogTitle>
          </DialogHeader>

          <div className="space-y-4 mt-4">
            <div className="space-y-1">
              <p className="text-sm text-slate-900 font-medium">{editingDiscipline?.project.name}</p>
              <p className="text-sm text-slate-600">
                {disciplineLabels[editingDiscipline?.discipline] || editingDiscipline?.discipline}
              </p>
            </div>

            <div className="space-y-2">
              <Label>Status</Label>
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