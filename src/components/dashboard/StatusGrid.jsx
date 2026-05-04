import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

const STATUS_CONFIG = {
  in_progress: { label: 'Andamento', color: 'bg-blue-50 border-blue-200', badgeColor: 'bg-blue-100 text-blue-800' },
  review: { label: 'Revisão', color: 'bg-yellow-50 border-yellow-200', badgeColor: 'bg-yellow-100 text-yellow-800' },
  awaiting_interiors: { label: 'Aguardando Interiores', color: 'bg-purple-50 border-purple-200', badgeColor: 'bg-purple-100 text-purple-800' },
  compatibility: { label: 'Compatibilização', color: 'bg-orange-50 border-orange-200', badgeColor: 'bg-orange-100 text-orange-800' },
  completed: { label: 'Finalizado', color: 'bg-green-50 border-green-200', badgeColor: 'bg-green-100 text-green-800' }
};

const DISCIPLINE_LABELS = {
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

export default function StatusGrid({ projectsByStatus, getClientCode }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {Object.entries(projectsByStatus).map(([status, statusProjects]) => {
        if (statusProjects.length === 0) return null;
        
        const config = STATUS_CONFIG[status];
        const totalDisciplines = statusProjects.reduce((sum, p) => sum + p.disciplines.length, 0);

        return (
          <Card key={status} className={`border ${config.color} p-4 transition-all hover:shadow-md`}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-slate-900 text-sm">{config.label}</h3>
              <Badge className={config.badgeColor}>{totalDisciplines}</Badge>
            </div>
            
            <div className="space-y-3 max-h-72 overflow-y-auto">
              {statusProjects.map(project => {
                const clientCode = getClientCode(project.clientId);
                return (
                  <div key={project.id} className="bg-white rounded border border-slate-200 p-3">
                    <p className="font-medium text-slate-900 text-sm mb-2">
                      {clientCode && <span className="text-slate-500 text-xs mr-2">#{clientCode}</span>}
                      {project.name}
                    </p>
                    <div className="space-y-1">
                      {project.disciplines.slice(0, 3).map((dp, idx) => (
                        <Link
                          key={idx}
                          to={`${createPageUrl('ProjectWorkflow')}?project=${project.id}&discipline=${dp.discipline}`}
                          className="block text-xs text-slate-600 hover:text-slate-900 transition-colors"
                        >
                          • {DISCIPLINE_LABELS[dp.discipline] || dp.discipline}
                        </Link>
                      ))}
                      {project.disciplines.length > 3 && (
                        <p className="text-xs text-slate-500 italic mt-1">
                          +{project.disciplines.length - 3} mais
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        );
      })}
    </div>
  );
}