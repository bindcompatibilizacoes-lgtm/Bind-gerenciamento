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
        <p className="text-slate-500 mt-1">Kanban de disciplinas por status. Cada disciplina do projeto é um cartão independente</p>
      </div>

      {/* Kanban Board */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 pb-6">
        {statusOrder.map(status => (
          <div key={status} className={`${statusColors[status]} rounded-lg p-4 border-2 min-h-[600px] flex flex-col`}>
            {/* Column Header */}
            <div className="mb-4 pb-4 border-b-2 border-current border-opacity-20">
              <h3 className="font-bold text-slate-900 text-sm mb-2">{statusLabels[status]}</h3>
              <Badge className={`${statusColors[status]} text-xs font-semibold`}>
                {allDisciplines[status].length} {allDisciplines[status].length === 1 ? 'disciplina' : 'disciplinas'}
              </Badge>
            </div>

            {/* Cards Container */}
            <div className="space-y-3 flex-1 overflow-y-auto">
              {allDisciplines[status].length === 0 ? (
                <div className="text-center py-8 text-slate-500 text-sm italic">
                  Nenhuma disciplina neste status
                </div>
              ) : (
                allDisciplines[status].map((item, idx) => (
                  <DisciplineKanbanCard
                    key={`${item.project.id}-${item.discipline}`}
                    project={item.project}
                    discipline={item.discipline}
                    clientName={getClientName(item.project.client_id)}
                    onEditDiscipline={(project, discipline) => {
                      setEditingDiscipline({ project, discipline });
                      const currentDp = project.discipline_professionals.find(dp => dp.discipline === discipline);
                      setSelectedStatus(currentDp?.status || '');
                    }}
                  />
                ))
              )}
            </div>
          </div>
        ))}
      </div>

      <Dialog open={!!editingDiscipline} onOpenChange={() => setEditingDiscipline(null)}>
         <DialogContent className="sm:max-w-md">
           <DialogHeader>
             <DialogTitle>Alterar Status da Disciplina</DialogTitle>
           </DialogHeader>

           <div className="space-y-4 mt-4">
             <div className="space-y-2">
               <p className="text-sm text-slate-600">Projeto: <span className="font-semibold">{editingDiscipline?.project?.name}</span></p>
               <p className="text-sm text-slate-600">Disciplina: <span className="font-semibold">{editingDiscipline?.discipline}</span></p>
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
               <Button type="button" variant="outline" onClick={() => setEditingDiscipline(null)}>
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