import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { 
  Plus, 
  Search, 
  MoreVertical, 
  Pencil, 
  Trash2, 
  User,
  FolderKanban,
  ChevronDown,
  ChevronUp
} from "lucide-react";
import ProfessionalForm from "@/components/forms/ProfessionalForm";
import SortSelect from "@/components/ui/sort-select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const specialtyLabels = {
  architectural: "Arquitetônico",
  architectural_survey: "Levantamento arquitetônico",
  structural: "Estrutural",
  electrical: "Elétrico",
  hydrosanitary: "Hidrossanitário",
  fireprotection: "Prevenção de incêndio",
  lighting: "Luminotécnico",
  hvac: "HVAC",
  landscaping: "Paisagismo",
  survey: "Sondagem",
  topography: "Topografia",
  foundation: "Fundação",
  interiors: "Interiores",
  compatibility: "Compatibilização"
};

const specialtyColors = {
  architectural: "bg-blue-100 text-blue-700",
  architectural_survey: "bg-indigo-100 text-indigo-700",
  structural: "bg-violet-100 text-violet-700",
  electrical: "bg-yellow-100 text-yellow-700",
  hydrosanitary: "bg-cyan-100 text-cyan-700",
  fireprotection: "bg-red-100 text-red-700",
  lighting: "bg-amber-100 text-amber-700",
  hvac: "bg-sky-100 text-sky-700",
  landscaping: "bg-green-100 text-green-700",
  survey: "bg-stone-100 text-stone-700",
  topography: "bg-emerald-100 text-emerald-700",
  foundation: "bg-slate-100 text-slate-700",
  interiors: "bg-pink-100 text-pink-700",
  compatibility: "bg-orange-100 text-orange-700"
};

export default function Professionals() {
  const [showForm, setShowForm] = useState(false);
  const [editingProfessional, setEditingProfessional] = useState(null);
  const [deletingProfessional, setDeletingProfessional] = useState(null);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("name");
  const [expandedProfessional, setExpandedProfessional] = useState(null);
  const queryClient = useQueryClient();

  const { data: professionals = [] } = useQuery({
    queryKey: ['professionals', sortBy],
    queryFn: () => base44.entities.Professional.list(sortBy)
  });

  const { data: projects = [] } = useQuery({
    queryKey: ['projects'],
    queryFn: () => base44.entities.Project.list()
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Professional.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['professionals'] });
      setShowForm(false);
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Professional.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['professionals'] });
      setEditingProfessional(null);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Professional.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['professionals'] });
      setDeletingProfessional(null);
    }
  });

  const getProfessionalProjects = (professionalId) => {
    return projects.filter(p => 
      p.discipline_professionals?.some(dp => dp.professional_id === professionalId)
    );
  };

  const getProfessionalDisciplines = (professionalId) => {
    const disciplines = new Set();
    projects.forEach(project => {
      project.discipline_professionals?.forEach(dp => {
        if (dp.professional_id === professionalId && dp.discipline) {
          disciplines.add(dp.discipline);
        }
      });
    });
    return Array.from(disciplines);
  };

  const filteredProfessionals = professionals.filter(professional =>
    professional.name?.toLowerCase().includes(search.toLowerCase()) ||
    professional.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">Profissionais</h1>
            <p className="text-slate-500 mt-1">{professionals.length} profissionais cadastrados</p>
          </div>
          <Button onClick={() => setShowForm(true)} className="gap-2">
            <Plus className="w-4 h-4" />
            Novo profissional
          </Button>
        </div>

        {/* Search and Sort */}
        <div className="flex gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <Input
              placeholder="Buscar profissionais..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 bg-white border-slate-200"
            />
          </div>
          <SortSelect
            value={sortBy}
            onValueChange={setSortBy}
            options={[
              { value: "name", label: "Nome (A-Z)", icon: "alpha" },
              { value: "-name", label: "Nome (Z-A)", icon: "alpha" },
              { value: "-created_date", label: "Mais recentes", icon: "date" },
              { value: "created_date", label: "Mais antigos", icon: "date" }
            ]}
          />
        </div>

        {/* Professionals Grid */}
        {filteredProfessionals.length === 0 ? (
          <Card className="p-12 border-0 shadow-sm text-center">
            <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-4">
              <User className="w-8 h-8 text-slate-400" />
            </div>
            <h3 className="font-semibold text-slate-900 mb-2">Nenhum profissional encontrado</h3>
            <p className="text-slate-500 mb-6">Comece cadastrando seu primeiro profissional</p>
            <Button onClick={() => setShowForm(true)} className="gap-2">
              <Plus className="w-4 h-4" />
              Cadastrar profissional
            </Button>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {filteredProfessionals.map((professional) => {
              const professionalProjects = getProfessionalProjects(professional.id);
              const professionalDisciplines = getProfessionalDisciplines(professional.id);
              const isExpanded = expandedProfessional === professional.id;

              return (
                <Card key={professional.id} className="border-0 shadow-sm hover:shadow-md transition-all duration-300">
                  <div className="p-5">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-500 to-violet-600 flex items-center justify-center text-white font-semibold text-lg">
                          {professional.name?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <h3 className="font-semibold text-slate-900">{professional.name}</h3>
                          <p className="text-sm text-slate-500">{professionalProjects.length} projetos</p>
                        </div>
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreVertical className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => setEditingProfessional(professional)}>
                            <Pencil className="w-4 h-4 mr-2" />
                            Editar
                          </DropdownMenuItem>
                          <DropdownMenuItem 
                            className="text-red-600"
                            onClick={() => setDeletingProfessional(professional)}
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Excluir
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>

                    <div className="flex flex-wrap gap-2 mb-4">
                      {(Array.isArray(professional.specialty) ? professional.specialty : [professional.specialty])
                        .filter(spec => spec && specialtyLabels[spec])
                        .map((spec) => (
                          <Badge key={spec} className={`${specialtyColors[spec]} border-0 font-medium`}>
                            {specialtyLabels[spec]}
                          </Badge>
                        ))}
                    </div>

                    <div className="text-sm text-slate-600 space-y-1 mb-4">
                      {professional.email && <div>{professional.email}</div>}
                      {professional.phone && <div>{professional.phone}</div>}
                      {professional.square_meter_rate && (
                        <div>R$ {professional.square_meter_rate.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}/m²</div>
                      )}
                    </div>

                    {professionalProjects.length > 0 && (
                      <>
                        <div className="border-t border-slate-200 pt-4">
                          <Button 
                            variant="ghost" 
                            onClick={() => setExpandedProfessional(isExpanded ? null : professional.id)}
                            className="w-full justify-between text-slate-700 hover:text-slate-900"
                          >
                            <div className="flex items-center gap-2">
                              <FolderKanban className="w-4 h-4" />
                              <span className="font-medium">Projetos vinculados ({professionalProjects.length})</span>
                            </div>
                            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                          </Button>
                        </div>

                        {isExpanded && (
                          <div className="mt-3 space-y-2">
                            {professionalProjects.map((project) => {
                              const disciplines = project.discipline_professionals?.filter(dp => dp.professional_id === professional.id) || [];
                              const statusColors = {
                                pending: "bg-slate-100 text-slate-700",
                                in_progress: "bg-blue-100 text-blue-700",
                                review: "bg-amber-100 text-amber-700",
                                completed: "bg-green-100 text-green-700",
                                cancelled: "bg-red-100 text-red-700"
                              };
                              const statusLabels = {
                                pending: "Pendente",
                                in_progress: "Em andamento",
                                review: "Em revisão",
                                completed: "Concluído",
                                cancelled: "Cancelado"
                              };

                              const totalCost = disciplines.reduce((sum, d) => sum + (d.professional_cost || 0), 0);

                              return (
                                <div key={project.id} className="p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors">
                                  <div className="flex items-center gap-2 mb-2">
                                    <h4 className="font-medium text-slate-900 truncate">{project.name}</h4>
                                    {project.status && statusLabels[project.status] && (
                                      <Badge className={`${statusColors[project.status]} border-0 text-xs`}>
                                        {statusLabels[project.status]}
                                      </Badge>
                                    )}
                                  </div>
                                  {disciplines.length > 0 && (
                                    <div className="space-y-2">
                                      <div className="flex flex-wrap gap-2">
                                        {disciplines
                                          .filter(discipline => discipline.discipline && specialtyLabels[discipline.discipline])
                                          .map((discipline, idx) => (
                                            <Badge key={idx} className={`${specialtyColors[discipline.discipline]} border-0 text-xs`}>
                                              {specialtyLabels[discipline.discipline]}
                                            </Badge>
                                          ))}
                                      </div>
                                      {totalCost > 0 && (
                                        <div className="text-sm text-slate-600">
                                          Valor total: R$ {totalCost.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                        </div>
                                      )}
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Create Dialog */}
      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Novo profissional</DialogTitle>
          </DialogHeader>
          <ProfessionalForm
            onSubmit={(data) => createMutation.mutate(data)}
            onCancel={() => setShowForm(false)}
            isLoading={createMutation.isPending}
          />
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={!!editingProfessional} onOpenChange={() => setEditingProfessional(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Editar profissional</DialogTitle>
          </DialogHeader>
          <ProfessionalForm
            professional={editingProfessional}
            onSubmit={(data) => updateMutation.mutate({ id: editingProfessional.id, data })}
            onCancel={() => setEditingProfessional(null)}
            isLoading={updateMutation.isPending}
          />
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deletingProfessional} onOpenChange={() => setDeletingProfessional(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir profissional</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir o profissional "{deletingProfessional?.name}"? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 hover:bg-red-700"
              onClick={() => deleteMutation.mutate(deletingProfessional.id)}
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}