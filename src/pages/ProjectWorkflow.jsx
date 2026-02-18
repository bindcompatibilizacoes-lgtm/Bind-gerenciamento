import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Edit, Eye } from 'lucide-react';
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
import SortSelect from '@/components/ui/sort-select';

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

export default function ProjectWorkflow() {
  const [editingProject, setEditingProject] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState('');
  const [sortBy, setSortBy] = useState("-client_code");
  const queryClient = useQueryClient();

  const { data: allClients = [] } = useQuery({
    queryKey: ['clients'],
    queryFn: () => base44.entities.Client.list(),
  });

  const { data: allProjects = [] } = useQuery({
    queryKey: ['projects'],
    queryFn: () => base44.entities.Project.list(),
  });

  // Ordenar projetos
  const projects = React.useMemo(() => {
    const sorted = [...allProjects];
    if (sortBy === "-client_code" || sortBy === "client_code") {
      sorted.sort((a, b) => {
        const clientA = allClients.find(c => c.id === a.client_id)?.client_code || "";
        const clientB = allClients.find(c => c.id === b.client_id)?.client_code || "";
        return sortBy === "-client_code" ? clientB.localeCompare(clientA) : clientA.localeCompare(clientB);
      });
    } else if (sortBy === "name" || sortBy === "-name") {
      sorted.sort((a, b) => sortBy === "-name" ? b.name.localeCompare(a.name) : a.name.localeCompare(b.name));
    }
    return sorted;
  }, [allProjects, allClients, sortBy]);

  const clients = allClients;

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

  const getClientName = (clientId) => {
    return clients.find(c => c.id === clientId)?.name || '-';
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
    <div className="space-y-6">
      <div className="flex justify-between items-start gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Fluxo de Projetos</h1>
          <p className="text-slate-500 mt-1">Visualize e gerencie o status de todos os projetos</p>
        </div>
        <SortSelect
          value={sortBy}
          onValueChange={setSortBy}
          options={[
            { value: "-client_code", label: "Código (decrescente)", icon: "desc" },
            { value: "client_code", label: "Código (crescente)", icon: "asc" },
            { value: "name", label: "Nome (A-Z)", icon: "alpha" },
            { value: "-name", label: "Nome (Z-A)", icon: "alpha" }
          ]}
        />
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
                {statusProjects.map(project => {
                  const clientCode = getClientCode(project.client_id);
                  return (
                    <Card key={project.id} className="p-4 hover:shadow-md transition-shadow">
                      <div className="flex justify-between items-start mb-3">
                        <div className="flex-1">
                          <h4 className="font-semibold text-slate-900 mb-1">
                            {clientCode && <span className="text-slate-600 mr-2">#{clientCode}</span>}
                            {project.name}
                          </h4>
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
                  );
                })}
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