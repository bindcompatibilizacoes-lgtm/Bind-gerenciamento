import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Calendar, User } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

const disciplineLabels = {
  architecture: "Arquitetura",
  structural: "Estrutural",
  hydrosanitary: "Hidrossanitário",
  survey: "Sondagem",
  topography: "Topografia"
};

const disciplineColors = {
  architecture: "bg-blue-100 text-blue-700 border-blue-200",
  structural: "bg-violet-100 text-violet-700 border-violet-200",
  hydrosanitary: "bg-cyan-100 text-cyan-700 border-cyan-200",
  survey: "bg-amber-100 text-amber-700 border-amber-200",
  topography: "bg-emerald-100 text-emerald-700 border-emerald-200"
};

const statusLabels = {
  pending: "Pendente",
  in_progress: "Em andamento",
  review: "Em revisão",
  completed: "Concluído",
  cancelled: "Cancelado"
};

const statusColors = {
  pending: "bg-slate-100 text-slate-700",
  in_progress: "bg-blue-100 text-blue-700",
  review: "bg-amber-100 text-amber-700",
  completed: "bg-emerald-100 text-emerald-700",
  cancelled: "bg-rose-100 text-rose-700"
};

export default function ProjectCard({ project, clientName, professionalName, onClick }) {
  return (
    <Card 
      className="p-5 border-0 shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer group"
      onClick={onClick}
    >
      <div className="space-y-4">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <h3 className="font-semibold text-slate-900 group-hover:text-blue-600 transition-colors">
              {project.name}
            </h3>
            <p className="text-sm text-slate-500">{clientName}</p>
          </div>
          <Badge className={`${statusColors[project.status]} border-0 font-medium`}>
            {statusLabels[project.status]}
          </Badge>
        </div>

        <div className="flex flex-wrap gap-2">
          <Badge variant="outline" className={`${disciplineColors[project.discipline]} font-medium`}>
            {disciplineLabels[project.discipline]}
          </Badge>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-slate-500">Progresso</span>
            <span className="font-medium text-slate-900">{project.progress || 0}%</span>
          </div>
          <Progress value={project.progress || 0} className="h-2" />
        </div>

        <div className="flex items-center justify-between text-sm text-slate-500 pt-2 border-t border-slate-100">
          {professionalName && (
            <div className="flex items-center gap-1.5">
              <User className="w-4 h-4" />
              <span>{professionalName}</span>
            </div>
          )}
          {project.deadline && (
            <div className="flex items-center gap-1.5">
              <Calendar className="w-4 h-4" />
              <span>{format(new Date(project.deadline), "dd MMM", { locale: ptBR })}</span>
            </div>
          )}
        </div>

        {project.value && (
          <div className="text-right">
            <span className="text-lg font-semibold text-slate-900">
              R$ {project.value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </span>
          </div>
        )}
      </div>
    </Card>
  );
}