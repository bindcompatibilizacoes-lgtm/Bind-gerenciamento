import React from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { ExternalLink, Calendar } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const stageLabels = {
  andamento: 'Em Andamento',
  finalizados: 'Finalizados',
  revisao: 'Em Revisão',
  aguardando_interiores: 'Aguardando Interiores',
  compatibilizacao: 'Em Compatibilização'
};

const stageColors = {
  andamento: 'bg-blue-100 text-blue-800 border-blue-200',
  finalizados: 'bg-green-100 text-green-800 border-green-200',
  revisao: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  aguardando_interiores: 'bg-purple-100 text-purple-800 border-purple-200',
  compatibilizacao: 'bg-orange-100 text-orange-800 border-orange-200'
};

export default function ProjectWorkflowList({ projects, clients, stage }) {
  const stageProjects = projects.filter(p => 
    p.workflow_stages && p.workflow_stages.includes(stage)
  );

  if (stageProjects.length === 0) {
    return (
      <Card className="p-6">
        <p className="text-sm text-slate-500 text-center">Nenhum projeto nesta etapa</p>
      </Card>
    );
  }

  const getClientName = (clientId) => {
    return clients.find(c => c.id === clientId)?.name || '-';
  };

  return (
    <div className="space-y-3">
      {stageProjects.map((project) => (
        <Card key={project.id} className="p-4 hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-2">
                <h4 className="font-semibold text-slate-900 truncate">{project.name}</h4>
                <Link 
                  to={createPageUrl('ProjectDetails') + `?id=${project.id}`}
                  className="text-slate-400 hover:text-slate-600 flex-shrink-0"
                >
                  <ExternalLink className="w-4 h-4" />
                </Link>
              </div>
              
              <p className="text-sm text-slate-600 mb-2">Cliente: {getClientName(project.client_id)}</p>
              
              {project.deadline && (
                <div className="flex items-center gap-1 text-xs text-slate-500">
                  <Calendar className="w-3 h-3" />
                  Prazo: {format(new Date(project.deadline), 'dd/MM/yyyy', { locale: ptBR })}
                </div>
              )}
              
              {project.workflow_stages && project.workflow_stages.length > 1 && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {project.workflow_stages
                    .filter(s => s !== stage)
                    .map((s) => (
                      <Badge 
                        key={s} 
                        variant="outline" 
                        className={`text-xs ${stageColors[s]}`}
                      >
                        {stageLabels[s]}
                      </Badge>
                    ))}
                </div>
              )}
            </div>
            
            <div className="flex flex-col items-end gap-2 flex-shrink-0">
              {project.progress !== undefined && (
                <div className="text-right">
                  <div className="text-xs text-slate-500">Progresso</div>
                  <div className="text-sm font-semibold text-slate-900">{project.progress}%</div>
                </div>
              )}
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}