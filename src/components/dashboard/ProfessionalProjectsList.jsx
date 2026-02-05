import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock } from "lucide-react";
import { format, differenceInDays } from "date-fns";
import { ptBR } from "date-fns/locale";

export default function ProfessionalProjectsList({ projects, professionalId, clients }) {
  const professionalProjects = projects.filter(p => 
    p.discipline_professionals?.some(dp => dp.professional_id === professionalId)
  );

  const getClientName = (clientId) => {
    const client = clients.find(c => c.id === clientId);
    return client?.name || "—";
  };

  const getProfessionalDiscipline = (project) => {
    return project.discipline_professionals?.find(dp => dp.professional_id === professionalId);
  };

  const getDeadlineStatus = (deadline) => {
    if (!deadline) return { text: "Sem prazo", color: "bg-slate-100 text-slate-700" };
    
    const today = new Date();
    const deadlineDate = new Date(deadline);
    const daysUntil = differenceInDays(deadlineDate, today);
    
    if (daysUntil < 0) {
      return { text: `Atrasado ${Math.abs(daysUntil)} dias`, color: "bg-red-100 text-red-700" };
    } else if (daysUntil === 0) {
      return { text: "Vence hoje", color: "bg-orange-100 text-orange-700" };
    } else if (daysUntil <= 7) {
      return { text: `${daysUntil} dias`, color: "bg-yellow-100 text-yellow-700" };
    } else {
      return { text: `${daysUntil} dias`, color: "bg-green-100 text-green-700" };
    }
  };

  const disciplineStatusLabels = {
    in_progress: 'Em andamento',
    waiting_info: 'Aguardando informações',
    completed: 'Concluído'
  };

  const disciplineLabels = {
    architecture: "Arquitetura",
    structural: "Estrutural",
    hydrosanitary: "Hidrossanitário",
    electrical: "Elétrico",
    survey: "Sondagem",
    topography: "Topografia"
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Meus Projetos</CardTitle>
      </CardHeader>
      <CardContent>
        {professionalProjects.length === 0 ? (
          <p className="text-sm text-slate-500 text-center py-8">Nenhum projeto atribuído</p>
        ) : (
          <div className="space-y-3">
            {professionalProjects.map((project) => {
              const discipline = getProfessionalDiscipline(project);
              const deadline = discipline?.completion_date || project.deadline;
              const startDate = discipline?.start_date || project.start_date;
              const deadlineStatus = getDeadlineStatus(deadline);
              
              return (
                <div key={project.id} className="border border-slate-200 rounded-lg p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <h4 className="font-semibold text-slate-900">{project.name}</h4>
                      <p className="text-sm text-slate-600">{getClientName(project.client_id)}</p>
                      {discipline?.discipline && (
                        <p className="text-xs text-slate-500 mt-1">
                          {disciplineLabels[discipline.discipline]}
                        </p>
                      )}
                    </div>
                    {discipline?.status && (
                      <Badge className="bg-blue-100 text-blue-700 border-0 text-xs">
                        {disciplineStatusLabels[discipline.status] || discipline.status}
                      </Badge>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-sm">
                    {startDate && (
                      <div className="flex items-center gap-2 text-slate-600">
                        <Calendar className="w-4 h-4" />
                        <div>
                          <p className="text-xs text-slate-500">Início</p>
                          <p className="font-medium">
                            {format(new Date(startDate), "dd/MM/yyyy")}
                          </p>
                        </div>
                      </div>
                    )}
                    
                    {deadline && (
                      <div className="flex items-center gap-2 text-slate-600">
                        <Clock className="w-4 h-4" />
                        <div>
                          <p className="text-xs text-slate-500">Conclusão</p>
                          <p className="font-medium">
                            {format(new Date(deadline), "dd/MM/yyyy")}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  {deadline && (
                    <div className="pt-2 border-t border-slate-200">
                      <Badge className={`${deadlineStatus.color} border-0 text-xs`}>
                        {deadlineStatus.text}
                      </Badge>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}