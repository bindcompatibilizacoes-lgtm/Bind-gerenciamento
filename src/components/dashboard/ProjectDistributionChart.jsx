import { useState } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Calendar, FolderKanban, AlertCircle } from "lucide-react";
import { format } from "date-fns";

const DISCIPLINE_LABELS = {
  architecture: "Arquitetura",
  structural: "Estrutural",
  hydrosanitary: "Hidro",
  electrical: "Elétrica",
  survey: "Sondagem",
  topography: "Topografia"
};

const COLORS = {
  "Pendente": "#ef4444",
  "Em Andamento": "#3b82f6",
  "Revisão": "#f59e0b",
  "Próximo de Vencer": "#ec4899",
  "Concluído": "#10b981",
  "Cancelado": "#6b7280"
};

export default function ProjectDistributionChart({ projects, clients }) {
  const [selectedStatus, setSelectedStatus] = useState(null);
  const [selectedRiskDiscipline, setSelectedRiskDiscipline] = useState(null);
  const [showDialog, setShowDialog] = useState(false);
  const [showRiskDialog, setShowRiskDialog] = useState(false);

  const getProjectsForStatus = (statusKey) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let filtered = [];

    if (statusKey === "Próximo de Vencer") {
      filtered = projects.filter((p) => {
        if (!p.deadline || p.status === "completed" || p.status === "cancelled") return false;
        const deadlineDate = new Date(p.deadline);
        deadlineDate.setHours(0, 0, 0, 0);
        const daysUntilDeadline = Math.floor((deadlineDate - today) / (1000 * 60 * 60 * 24));
        return daysUntilDeadline >= 1 && daysUntilDeadline <= 7;
      });
    } else {
      const statusMap = {
        "Pendente": "pending",
        "Em Andamento": "in_progress",
        "Revisão": "review",
        "Concluído": "completed",
        "Cancelado": "cancelled"
      };
      filtered = projects.filter((p) => p.status === statusMap[statusKey]);
    }

    return filtered;
  };

  const getProjectDistributionData = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const statusCounts = {
      "Pendente": 0,
      "Em Andamento": 0,
      "Revisão": 0,
      "Próximo de Vencer": 0,
      "Concluído": 0,
      "Cancelado": 0
    };

    projects.forEach((project) => {
      if (project.status === "pending") {
        statusCounts["Pendente"]++;
      } else if (project.status === "in_progress") {
        statusCounts["Em Andamento"]++;
      } else if (project.status === "review") {
        statusCounts["Revisão"]++;
      } else if (project.status === "completed") {
        statusCounts["Concluído"]++;
      } else if (project.status === "cancelled") {
        statusCounts["Cancelado"]++;
      }

      // Verificar se está próximo de vencer (1-7 dias)
      if (project.deadline && project.status !== "completed" && project.status !== "cancelled") {
        const deadlineDate = new Date(project.deadline);
        deadlineDate.setHours(0, 0, 0, 0);
        const daysUntilDeadline = Math.floor((deadlineDate - today) / (1000 * 60 * 60 * 24));
        if (daysUntilDeadline >= 1 && daysUntilDeadline <= 7) {
          statusCounts["Próximo de Vencer"]++;
        }
      }
    });

    return Object.entries(statusCounts).
    map(([name, value]) => ({
      name,
      quantity: value
    })).
    filter((item) => item.quantity > 0);
  };

  const handleBarClick = (data) => {
    setSelectedStatus(data.name);
    setShowDialog(true);
  };

  const getRiskProjectsByDiscipline = (discipline) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return projects.filter((project) => {
      if (project.status === "completed" || project.status === "cancelled") {
        return false;
      }

      // Verificar se tem a disciplina no projeto
      if (!project.discipline_professionals) return false;

      const disciplineProfessional = project.discipline_professionals.find((dp) => dp.discipline === discipline);

      if (!disciplineProfessional || !disciplineProfessional.completion_date) {
        return false;
      }

      const completionDate = new Date(disciplineProfessional.completion_date);
      completionDate.setHours(0, 0, 0, 0);
      const daysUntilCompletion = Math.floor((completionDate - today) / (1000 * 60 * 60 * 24));

      // Disciplinas atrasadas ou próximas de vencer (até 7 dias)
      return daysUntilCompletion <= 7;
    });
  };

  const getRiskDisciplineData = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const disciplineCounts = Object.keys(DISCIPLINE_LABELS).reduce((acc, key) => {
      acc[DISCIPLINE_LABELS[key]] = 0;
      return acc;
    }, {});

    projects.forEach((project) => {
      if (project.status === "completed" || project.status === "cancelled") {
        return;
      }

      if (!project.discipline_professionals) return;

      project.discipline_professionals.forEach((dp) => {
        if (!dp.completion_date) return;

        const completionDate = new Date(dp.completion_date);
        completionDate.setHours(0, 0, 0, 0);
        const daysUntilCompletion = Math.floor((completionDate - today) / (1000 * 60 * 60 * 24));

        // Disciplinas atrasadas ou próximas de vencer (até 7 dias)
        if (daysUntilCompletion <= 7) {
          const disciplineLabel = DISCIPLINE_LABELS[dp.discipline];
          if (disciplineLabel) {
            disciplineCounts[disciplineLabel]++;
          }
        }
      });
    });

    return Object.entries(disciplineCounts).
    map(([name, value]) => ({
      name,
      quantity: value
    })).
    filter((item) => item.quantity > 0);
  };

  const handleRiskBarClick = (data) => {
    setSelectedRiskDiscipline(data.name);
    setShowRiskDialog(true);
  };

  const filteredProjects = selectedStatus ? getProjectsForStatus(selectedStatus) : [];
  const filteredRiskProjects = selectedRiskDiscipline ?
  getRiskProjectsByDiscipline(Object.keys(DISCIPLINE_LABELS).find((key) => DISCIPLINE_LABELS[key] === selectedRiskDiscipline)) :
  [];

  return (
    <>
      {/* Disciplinas em Risco */}
      <div className="space-y-4">
        <div>
          <div className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-orange-600" />
            <h2 className="text-lg font-semibold text-slate-900">Disciplinas em Risco</h2>
          </div>
          <p className="text-sm text-slate-500 mt-1">Projetos atrasados ou vencendo em até 7 dias</p>
        </div>
        <Card className="bg-zinc-100 text-card-foreground p-6 rounded-xl border shadow">
          {getRiskDisciplineData().length === 0 ?
          <div className="h-[200px] flex items-center justify-center text-slate-500">
              <p>Nenhum projeto em risco</p>
            </div> :

          <ResponsiveContainer width="100%" height={300}>
              <BarChart data={getRiskDisciplineData()}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                dataKey="name"
                angle={-45}
                textAnchor="end"
                height={100}
                interval={0} />

                <YAxis />
                <Tooltip />
                <Bar
                dataKey="quantity"
                fill="#f97316"
                radius={[8, 8, 0, 0]}
                onClick={(data) => handleRiskBarClick(data)}
                style={{ cursor: "pointer" }} />

              </BarChart>
            </ResponsiveContainer>
          }
        </Card>
      </div>

      <div className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 mb-2">Distribuição por Fase</h2>
          <p className="text-sm text-slate-500">Clique em uma barra para ver os projetos</p>
        </div>
        <Card className="bg-zinc-100 text-card-foreground p-6 rounded-xl border shadow">
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={getProjectDistributionData()}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="name"
                angle={-45}
                textAnchor="end"
                height={100}
                interval={0} />

              <YAxis />
              <Tooltip />
              <Bar
                dataKey="quantity"
                radius={[8, 8, 0, 0]}
                onClick={(data) => handleBarClick(data)}
                style={{ cursor: "pointer" }}>

                {getProjectDistributionData().map((entry, index) =>
                <Cell key={`cell-${index}`} fill={COLORS[entry.name]} />
                )}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Projects Dialog */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Projetos - {selectedStatus}</DialogTitle>
          </DialogHeader>

          {filteredProjects.length === 0 ?
          <div className="text-center py-12">
              <FolderKanban className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500">Nenhum projeto nesta categoria</p>
            </div> :

          <div className="space-y-3">
              {filteredProjects.map((project) => {
              const clientName = clients.find((c) => c.id === project.client_id)?.name || "—";
              const daysUntilDeadline = project.deadline ?
              Math.floor((new Date(project.deadline) - new Date()) / (1000 * 60 * 60 * 24)) :
              null;

              return (
                <Link key={project.id} to={createPageUrl("ProjectDetails") + `?id=${project.id}`}>
                    <div className="p-4 bg-slate-50 hover:bg-slate-100 rounded-lg transition-colors border border-slate-200 cursor-pointer">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <h3 className="font-semibold text-slate-900">{project.name}</h3>
                          <p className="text-sm text-slate-500 mt-1">{clientName}</p>
                          <div className="flex flex-wrap gap-2 mt-3">
                            <Badge variant="outline" className="text-xs">
                              {project.status === "pending" && "Pendente"}
                              {project.status === "in_progress" && "Em Andamento"}
                              {project.status === "review" && "Revisão"}
                              {project.status === "completed" && "Concluído"}
                              {project.status === "cancelled" && "Cancelado"}
                            </Badge>
                            {daysUntilDeadline !== null &&
                          <Badge
                            variant="outline"
                            className={`text-xs flex items-center gap-1 ${
                            daysUntilDeadline <= 0 ? "border-red-300 text-red-700" : "border-orange-300 text-orange-700"}`
                            }>

                                <Calendar className="w-3 h-3" />
                                {daysUntilDeadline <= 0 ?
                            `${Math.abs(daysUntilDeadline)} dias atrasado` :
                            `${daysUntilDeadline} dias`}
                              </Badge>
                          }
                          </div>
                        </div>
                        <div className="text-right">
                          {project.deadline &&
                        <p className="text-sm font-medium text-slate-900">
                              {format(new Date(project.deadline), "dd/MM/yyyy")}
                            </p>
                        }
                        </div>
                      </div>
                    </div>
                  </Link>);

            })}
            </div>
          }
        </DialogContent>
      </Dialog>

                        {/* Risk Projects Dialog */}
      <Dialog open={showRiskDialog} onOpenChange={setShowRiskDialog}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Projetos em Risco - {selectedRiskDiscipline}</DialogTitle>
          </DialogHeader>

          {filteredRiskProjects.length === 0 ?
          <div className="text-center py-12">
              <FolderKanban className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500">Nenhum projeto em risco nesta disciplina</p>
            </div> :

          <div className="space-y-3">
              {filteredRiskProjects.map((project) => {
              const clientName = clients.find((c) => c.id === project.client_id)?.name || "—";
              const disciplineProfessional = project.discipline_professionals?.find(
                (dp) => dp.discipline === Object.keys(DISCIPLINE_LABELS).find((key) => DISCIPLINE_LABELS[key] === selectedRiskDiscipline)
              );
              const daysUntilCompletion = disciplineProfessional?.completion_date ?
              Math.floor((new Date(disciplineProfessional.completion_date) - new Date()) / (1000 * 60 * 60 * 24)) :
              null;
              const isOverdue = daysUntilCompletion !== null && daysUntilCompletion < 0;

              return (
                <Link key={project.id} to={createPageUrl("ProjectDetails") + `?id=${project.id}`}>
                    <div className={`p-4 rounded-lg transition-colors border cursor-pointer ${
                  isOverdue ?
                  'bg-red-50 hover:bg-red-100 border-red-200' :
                  'bg-orange-50 hover:bg-orange-100 border-orange-200'}`
                  }>
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <h3 className="font-semibold text-slate-900">{project.name}</h3>
                          <p className="text-sm text-slate-500 mt-1">{clientName}</p>
                          <div className="flex flex-wrap gap-2 mt-3">
                            <Badge variant="outline" className="text-xs">
                              {project.status === "pending" && "Pendente"}
                              {project.status === "in_progress" && "Em Andamento"}
                              {project.status === "review" && "Revisão"}
                            </Badge>
                            {daysUntilCompletion !== null &&
                          <Badge
                            variant="outline"
                            className={`text-xs flex items-center gap-1 ${
                            isOverdue ?
                            "border-red-300 text-red-700 bg-red-50" :
                            "border-orange-300 text-orange-700 bg-orange-50"}`
                            }>

                                <Calendar className="w-3 h-3" />
                                {isOverdue ?
                            `${Math.abs(daysUntilCompletion)} dias atrasado` :
                            `${daysUntilCompletion} dias`}
                              </Badge>
                          }
                          </div>
                        </div>
                        <div className="text-right">
                          {disciplineProfessional?.completion_date &&
                        <p className="text-sm font-medium text-slate-900">
                              {format(new Date(disciplineProfessional.completion_date), "dd/MM/yyyy")}
                            </p>
                        }
                        </div>
                      </div>
                    </div>
                  </Link>);

            })}
            </div>
          }
        </DialogContent>
      </Dialog>
    </>);

}