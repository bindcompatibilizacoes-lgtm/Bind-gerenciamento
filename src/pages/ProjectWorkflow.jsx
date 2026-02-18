import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';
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
import DisciplineKanbanCard from '@/components/projects/DisciplineKanbanCard';

const statusLabels = {
  in_progress: 'Andamento',
  completed: 'Finalizado',
  review: 'Revisão',
  awaiting_interiors: 'Aguardando Interiores',
  compatibility: 'Em compatibilização'
};

const statusColors = {
  in_progress: 'bg-blue-100 border-blue-300',
  completed: 'bg-green-100 border-green-300',
  review: 'bg-yellow-100 border-yellow-300',
  awaiting_interiors: 'bg-purple-100 border-purple-300',
  compatibility: 'bg-orange-100 border-orange-300'
};

export default function ProjectWorkflow() {
  const [editingDiscipline, setEditingDiscipline] = useState(null);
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
      setEditingDiscipline(null);
    },
  });

  const getClientName = (clientId) => {
    return clients.find(c => c.id === clientId)?.name || '-';
  };

  const handleStatusChange = () => {
    if (editingDiscipline) {
      const { project, discipline } = editingDiscipline;
      const updatedDisciplines = project.discipline_professionals.map(dp => 
        dp.discipline === discipline ? { ...dp, status: selectedStatus } : dp
      );
      
      updateProjectMutation.mutate({
        id: project.id,
        data: { discipline_professionals: updatedDisciplines }
      });
    }
  };

  // Flatten disciplines from all projects into a single structure
  const allDisciplines = {};
  
  projects.forEach(project => {
    if (project.discipline_professionals && project.discipline_professionals.length > 0) {
      project.discipline_professionals.forEach(dp => {
        if (!allDisciplines[dp.status]) {
          allDisciplines[dp.status] = [];
        }
        allDisciplines[dp.status].push({
          project,
          discipline: dp.discipline,
          disciplineData: dp
        });
      });
    }
  });

  // Ensure all statuses exist
  const statusOrder = ['in_progress', 'review', 'awaiting_interiors', 'compatibility', 'completed'];
  statusOrder.forEach(status => {
    if (!allDisciplines[status]) {
      allDisciplines[status] = [];
    }
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Fluxo de Projetos</h1>
        <p className="text-slate-500 mt-1">Visualize e gerencie o status de todos os projetos</p>
      </div>

      <div className="space-y-6">
        {Object.entries(projectsByStatus).map(([status, statusProjects]) => (
          <Card key={status} className="p-6">
            <div className="mb-4 flex items-center gap-3">
              <h3 className="text-lg font-semibold text-slate-900">
                {statusLabels[status]}
              </h3>
              <Badge className={statusColors[status]}>
                {statusProjects.length} {statusProjects.length === 1 ? 'projeto' : 'projetos'}
              </Badge>
            </div>

            {statusProjects.length === 0 ? (
              <p className="text-slate-500 text-sm">Nenhum projeto neste status</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {statusProjects.map(project => (
                  <Card key={project.id} className="p-4 hover:shadow-md transition-shadow">
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex-1">
                        <h4 className="font-semibold text-slate-900 mb-1">{project.name}</h4>
                        <p className="text-sm text-slate-600">{getClientName(project.client_id)}</p>
                      </div>
                      <div className="flex gap-2">
                        <Link to={createPageUrl('ProjectDetails') + `?id=${project.id}`}>
                          <Button variant="ghost" size="sm">
                            <Eye className="w-4 h-4" />
                          </Button>
                        </Link>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => {
                            setEditingProject(project);
                            setSelectedStatus(project.status);
                          }}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>

                    {project.discipline_professionals?.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {project.discipline_professionals.map((dp, idx) => (
                          <Badge key={idx} variant="outline" className="text-xs">
                            {dp.discipline}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </Card>
                ))}
              </div>
            )}
          </Card>
        ))}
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