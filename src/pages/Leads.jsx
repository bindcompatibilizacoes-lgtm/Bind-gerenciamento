import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Search, Users, TrendingUp, DollarSign, AlertCircle, TableIcon } from "lucide-react";
import LeadForm from "@/components/leads/LeadForm";
import LeadKanbanCard from "@/components/leads/LeadKanbanCard";
import ConvertedLeadCard from "@/components/leads/ConvertedLeadCard";
import ConvertedLeadsTable from "@/components/leads/ConvertedLeadsTable";
import { generateNextClientCode } from "@/lib/generateClientCode";

const STAGES = [
  { key: "novo", label: "Novo Lead", color: "bg-slate-100 border-slate-300", header: "bg-slate-200 text-slate-700" },
  { key: "contato_feito", label: "Contato Feito", color: "bg-blue-50 border-blue-200", header: "bg-blue-100 text-blue-700" },
  { key: "proposta_enviada", label: "Proposta Enviada", color: "bg-yellow-50 border-yellow-200", header: "bg-yellow-100 text-yellow-700" },
  { key: "negociacao", label: "Negociação", color: "bg-orange-50 border-orange-200", header: "bg-orange-100 text-orange-700" },
  { key: "convertido", label: "Convertido ✓", color: "bg-green-50 border-green-200", header: "bg-green-100 text-green-700" },
  { key: "perdido", label: "Perdido", color: "bg-red-50 border-red-200", header: "bg-red-100 text-red-700" }
];

export default function Leads() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingLead, setEditingLead] = useState(null);
  const [deletingLead, setDeletingLead] = useState(null);
  const [activeTab, setActiveTab] = useState("kanban");

  const { data: leads = [] } = useQuery({
    queryKey: ["leads"],
    queryFn: () => base44.entities.Lead.list("-created_date")
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Lead.create(data),
    onSuccess: () => { queryClient.invalidateQueries(["leads"]); setShowForm(false); }
  });

  const convertToCrmMutation = useMutation({
    mutationFn: async (lead) => {
      const client_code = await generateNextClientCode();
      const today = new Date().toISOString().split("T")[0];
      // Salva data de conversão e valor fechado no lead
      await base44.entities.Lead.update(lead.id, {
        conversion_date: today,
        closed_value: lead.closed_value || lead.estimated_value || null
      });
      return base44.entities.Client.create({
        client_code,
        name: lead.name,
        email: lead.email,
        phone: lead.phone,
        notes: lead.notes ? `Lead convertido.\n${lead.notes}` : "Lead convertido."
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["leads"]);
      queryClient.invalidateQueries(["clients"]);
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Lead.update(id, data).then(res => ({ res, data })),
    onSuccess: ({ data }, variables) => {
      queryClient.invalidateQueries(["leads"]);
      setEditingLead(null);
      if (data.stage === "convertido" && variables.previousStage !== "convertido") {
        convertToCrmMutation.mutate(data);
      }
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Lead.delete(id),
    onSuccess: () => { queryClient.invalidateQueries(["leads"]); setDeletingLead(null); }
  });

  const filtered = leads.filter(l =>
    !search ||
    l.name?.toLowerCase().includes(search.toLowerCase()) ||
    l.company?.toLowerCase().includes(search.toLowerCase())
  );

  const getByStage = (stage) => {
    // Exclude converted leads from kanban pipeline stages
    if (stage === "convertido") {
      return filtered.filter(l => l.stage === stage);
    }
    return filtered.filter(l => l.stage === stage && l.stage !== "convertido");
  };

  const totalEstimated = leads
    .filter(l => l.stage !== "perdido" && l.stage !== "convertido")
    .reduce((sum, l) => sum + (l.estimated_value || 0), 0);

  const converted = leads.filter(l => l.stage === "convertido").length;

  const overdue = leads.filter(l =>
    l.next_action_date &&
    new Date(l.next_action_date) < new Date() &&
    l.stage !== "convertido" &&
    l.stage !== "perdido"
  ).length;

  const handleStageChange = (lead, newStage) => {
    updateMutation.mutate({ id: lead.id, data: { stage: newStage }, previousStage: lead.stage });
    if (newStage === "convertido" && lead.stage !== "convertido") {
      convertToCrmMutation.mutate(lead);
    }
  };

  return (
    <div className="p-6 min-h-screen bg-slate-50">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Leads</h1>
          <p className="text-slate-500 mt-1">{leads.length} leads cadastrados</p>
        </div>
        <Button onClick={() => setShowForm(true)} className="gap-2">
          <Plus className="w-4 h-4" />
          Novo Lead
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-lg border border-slate-200 p-4">
          <div className="flex items-center gap-2 text-slate-500 text-sm mb-1">
            <Users className="w-4 h-4" /> Total de Leads
          </div>
          <p className="text-2xl font-bold text-slate-900">{leads.length}</p>
        </div>
        <div className="bg-white rounded-lg border border-slate-200 p-4">
          <div className="flex items-center gap-2 text-slate-500 text-sm mb-1">
            <DollarSign className="w-4 h-4" /> Valor em Aberto
          </div>
          <p className="text-2xl font-bold text-green-600">
            R$ {totalEstimated.toLocaleString("pt-BR", { minimumFractionDigits: 0 })}
          </p>
        </div>
        <div className="bg-white rounded-lg border border-slate-200 p-4">
          <div className="flex items-center gap-2 text-slate-500 text-sm mb-1">
            <TrendingUp className="w-4 h-4" /> Convertidos
          </div>
          <p className="text-2xl font-bold text-blue-600">{converted}</p>
        </div>
        <div className="bg-white rounded-lg border border-slate-200 p-4">
          <div className="flex items-center gap-2 text-slate-500 text-sm mb-1">
            <AlertCircle className="w-4 h-4" /> Ações Atrasadas
          </div>
          <p className={`text-2xl font-bold ${overdue > 0 ? "text-red-600" : "text-slate-400"}`}>{overdue}</p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="mb-4">
          <TabsTrigger value="kanban" className="gap-2">
            <TrendingUp className="w-4 h-4" /> Pipeline
          </TabsTrigger>
          <TabsTrigger value="convertidos" className="gap-2">
            <TableIcon className="w-4 h-4" /> Convertidos
          </TabsTrigger>
        </TabsList>

        <TabsContent value="kanban">
          {/* Search */}
          <div className="relative mb-6 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="Buscar lead..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>

          {/* Kanban */}
          <div className="flex gap-4 overflow-x-auto pb-4">
            {STAGES.filter(s => s.key !== "convertido").map(stage => {
              const stageLeads = getByStage(stage.key);
              const stageValue = stageLeads.reduce((s, l) => s + (l.estimated_value || 0), 0);
              return (
                <div key={stage.key} className={`flex-shrink-0 w-64 rounded-xl border-2 ${stage.color}`}>
                  <div className={`rounded-t-lg px-3 py-2 ${stage.header}`}>
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-sm">{stage.label}</span>
                      <span className="bg-white/60 text-xs font-bold px-2 py-0.5 rounded-full">
                        {stageLeads.length}
                      </span>
                    </div>
                    {stageValue > 0 && (
                      <p className="text-xs mt-0.5 opacity-80">
                        R$ {stageValue.toLocaleString("pt-BR", { minimumFractionDigits: 0 })}
                      </p>
                    )}
                  </div>
                  <div className="p-2 space-y-2 min-h-[120px] max-h-[calc(100vh-380px)] overflow-y-auto">
                    {stageLeads.length === 0 ? (
                      <p className="text-xs text-slate-400 text-center py-4">Nenhum lead aqui</p>
                    ) : (
                      stageLeads.map(lead => (
                        <LeadKanbanCard
                          key={lead.id}
                          lead={lead}
                          stages={STAGES}
                          onEdit={setEditingLead}
                          onDelete={setDeletingLead}
                          onStageChange={handleStageChange}
                        />
                      ))
                    )}
                  </div>
                </div>
              );
            })}

            {/* Convertido Column */}
            {converted > 0 && (
              <div className="flex-shrink-0 w-64 rounded-xl border-2 bg-green-50 border-green-200">
                <div className="rounded-t-lg px-3 py-2 bg-green-100 text-green-700">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-sm">Convertido ✓</span>
                    <span className="bg-white/60 text-xs font-bold px-2 py-0.5 rounded-full">
                      {converted}
                    </span>
                  </div>
                  <p className="text-xs mt-0.5 opacity-80">
                    R$ {filtered.filter(l => l.stage === "convertido").reduce((s, l) => s + (l.closed_value || l.estimated_value || 0), 0).toLocaleString("pt-BR", { minimumFractionDigits: 0 })}
                  </p>
                </div>
                <div className="p-2 space-y-2 min-h-[120px] max-h-[calc(100vh-380px)] overflow-y-auto">
                  {filtered.filter(l => l.stage === "convertido").map(lead => (
                    <ConvertedLeadCard 
                      key={lead.id} 
                      lead={lead}
                      onNavigateToConverted={() => setActiveTab("convertidos")}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="convertidos">
          <ConvertedLeadsTable leads={leads} />
        </TabsContent>
      </Tabs>

      {/* Create Dialog */}
      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Novo Lead</DialogTitle>
          </DialogHeader>
          <LeadForm onSubmit={d => createMutation.mutate(d)} onCancel={() => setShowForm(false)} />
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={!!editingLead} onOpenChange={() => setEditingLead(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Editar Lead</DialogTitle>
          </DialogHeader>
          <LeadForm
            lead={editingLead}
            onSubmit={d => updateMutation.mutate({ id: editingLead.id, data: d, previousStage: editingLead.stage })}
            onCancel={() => setEditingLead(null)}
          />
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deletingLead} onOpenChange={() => setDeletingLead(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir lead</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir o lead "{deletingLead?.name}"? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 hover:bg-red-700"
              onClick={() => deleteMutation.mutate(deletingLead.id)}>
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}