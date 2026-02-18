import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Eye, Edit } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

const disciplineColors = {
  architectural: "bg-blue-100 text-blue-800 border-blue-300",
  architectural_survey: "bg-blue-200 text-blue-900 border-blue-400",
  structural: "bg-red-100 text-red-800 border-red-300",
  electrical: "bg-yellow-100 text-yellow-800 border-yellow-300",
  hydrosanitary: "bg-cyan-100 text-cyan-800 border-cyan-300",
  fireprotection: "bg-orange-100 text-orange-800 border-orange-300",
  lighting: "bg-amber-100 text-amber-800 border-amber-300",
  hvac: "bg-teal-100 text-teal-800 border-teal-300",
  landscaping: "bg-green-100 text-green-800 border-green-300",
  survey: "bg-slate-100 text-slate-800 border-slate-300",
  topography: "bg-purple-100 text-purple-800 border-purple-300",
  foundation: "bg-amber-200 text-amber-900 border-amber-400",
  interiors: "bg-pink-100 text-pink-800 border-pink-300",
  compatibility: "bg-indigo-100 text-indigo-800 border-indigo-300"
};

const disciplineLabels = {
  architectural: "Arquitetônico",
  architectural_survey: "Levantamento Arq.",
  structural: "Estrutural",
  electrical: "Elétrico",
  hydrosanitary: "Hidrossanitário",
  fireprotection: "Prevenção Incêndio",
  lighting: "Luminotécnico",
  hvac: "HVAC",
  landscaping: "Paisagismo",
  survey: "Sondagem",
  topography: "Topografia",
  foundation: "Fundação",
  interiors: "Interiores",
  compatibility: "Compatibilização"
};

const statusColors = {
  in_progress: "bg-blue-50 border-blue-200",
  completed: "bg-green-50 border-green-200",
  review: "bg-yellow-50 border-yellow-200",
  awaiting_interiors: "bg-purple-50 border-purple-200",
  compatibility: "bg-orange-50 border-orange-200"
};

const statusBadgeColors = {
  in_progress: "bg-blue-500 text-white",
  completed: "bg-green-500 text-white",
  review: "bg-yellow-500 text-white",
  awaiting_interiors: "bg-purple-500 text-white",
  compatibility: "bg-orange-500 text-white"
};

export default function DisciplineKanbanCard({ project, discipline, clientName, onEditDiscipline }) {
  const disciplineData = project.discipline_professionals?.find(dp => dp.discipline === discipline);
  
  if (!disciplineData) return null;

  const progressPercentage = project.progress || 0;

  return (
    <Card className={`p-4 border-2 border-l-4 cursor-move hover:shadow-md transition-shadow ${statusColors[disciplineData.status]}`}>
      <div className="space-y-3">
        {/* Header */}
        <div className="flex justify-between items-start gap-2">
          <div className="flex-1 min-w-0">
            <h4 className="font-semibold text-slate-900 text-sm truncate">{project.name}</h4>
            <p className="text-xs text-slate-600 truncate">{clientName}</p>
          </div>
          <div className="flex gap-1 flex-shrink-0">
            <Link to={createPageUrl('ProjectDetails') + `?id=${project.id}`}>
              <Button variant="ghost" size="icon" className="h-7 w-7">
                <Eye className="w-3 h-3" />
              </Button>
            </Link>
            <Button 
              variant="ghost" 
              size="icon" 
              className="h-7 w-7"
              onClick={() => onEditDiscipline(project, discipline)}
            >
              <Edit className="w-3 h-3" />
            </Button>
          </div>
        </div>

        {/* Disciplina Badge */}
        <div>
          <Badge className={`${disciplineColors[discipline]} border text-xs`}>
            {disciplineLabels[discipline]}
          </Badge>
        </div>

        {/* Status Badge */}
        <div>
          <Badge className={statusBadgeColors[disciplineData.status]}>
            {disciplineData.status === 'in_progress' ? 'Andamento' :
             disciplineData.status === 'completed' ? 'Finalizado' :
             disciplineData.status === 'review' ? 'Revisão' :
             disciplineData.status === 'awaiting_interiors' ? 'Aguardando Interiores' :
             disciplineData.status === 'compatibility' ? 'Compatibilização' : ''}
          </Badge>
        </div>

        {/* Progress Bar */}
        <div className="space-y-1">
          <div className="flex justify-between items-center">
            <span className="text-xs text-slate-600">Andamento</span>
            <span className="text-xs font-semibold text-slate-700">{progressPercentage}%</span>
          </div>
          <div className="w-full bg-slate-200 rounded-full h-2">
            <div 
              className="bg-gradient-to-r from-blue-500 to-blue-600 h-2 rounded-full transition-all"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
        </div>

        {/* Professional Info */}
        {disciplineData.professional_id && (
          <div className="text-xs bg-slate-100 rounded p-2 border border-slate-200">
            <p className="text-slate-600">Profissional designado</p>
          </div>
        )}
      </div>
    </Card>
  );
}