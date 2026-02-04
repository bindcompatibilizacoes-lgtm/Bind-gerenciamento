import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { 
  ArrowLeft, 
  Plus,
  Mail,
  Phone,
  MapPin,
  Layers,
  Pencil
} from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import ClientForm from "@/components/forms/ClientForm";
import ProjectForm from "@/components/forms/ProjectForm";
import ProjectCard from "@/components/dashboard/ProjectCard";

export default function ClientDetails() {
  const urlParams = new URLSearchParams(window.location.search);
  const clientId = urlParams.get("id");
  const queryClient = useQueryClient();

  const [showEditForm, setShowEditForm] = useState(false);
  const [showProjectForm, setShowProjectForm] = useState(false);

  const { data: client, isLoading } = useQuery({
    queryKey: ['client', clientId],
    queryFn: () => base44.entities.Client.filter({ id: clientId }).then(res => res[0]),
    enabled: !!clientId
  });

  const { data: clients = [] } = useQuery({
    queryKey: ['clients'],
    queryFn: () => base44.entities.Client.list()
  });

  const { data: projects = [] } = useQuery({
    queryKey: ['projects'],
    queryFn: () => base44.entities.Project.list('-created_date')
  });

  const { data: professionals = [] } = useQuery({
    queryKey: ['professionals'],
    queryFn: () => base44.entities.Professional.list()
  });

  const updateClientMutation = useMutation({
    mutationFn: (data) => base44.entities.Client.update(clientId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['client', clientId] });
      queryClient.invalidateQueries({ queryKey: ['clients'] });
      setShowEditForm(false);
    }
  });

  const createProjectMutation = useMutation({
    mutationFn: (data) => base44.entities.Project.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      setShowProjectForm(false);
    }
  });

  const clientProjects = projects.filter(p => p.client_id === clientId);
  
  const getProfessionalName = (professionalId) => {
    const professional = professionals.find(p => p.id === professionalId);
    return professional?.name || "";
  };

  const totalValue = clientProjects.reduce((sum, p) => sum + (p.value || 0), 0);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!client) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <Card className="p-8 text-center border-0 shadow-sm">
          <h2 className="text-xl font-semibold text-slate-900 mb-2">Cliente não encontrado</h2>
          <p className="text-slate-500 mb-4">O cliente que você está procurando não existe.</p>
          <Link to={createPageUrl("Clients")}>
            <Button>Voltar para clientes</Button>
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <Link to={createPageUrl("Clients")} className="inline-flex items-center gap-2 text-slate-600 hover:text-slate-900 mb-6 transition-colors">
          <ArrowLeft className="w-4 h-4" />
          Voltar para clientes
        </Link>

        {/* Client Header */}
        <Card className="p-6 border-0 shadow-sm mb-8">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white font-bold text-2xl">
                {client.name?.charAt(0).toUpperCase()}
              </div>
              <div>
                <h1 className="text-2xl font-semibold text-slate-900">{client.name}</h1>
                <p className="text-slate-500">{clientProjects.length} projetos • R$ {totalValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} total</p>
              </div>
            </div>
            <Button variant="outline" onClick={() => setShowEditForm(true)} className="gap-2">
              <Pencil className="w-4 h-4" />
              Editar
            </Button>
          </div>

          <div className="mt-6 pt-6 border-t border-slate-100 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {client.email && (
                <div className="flex items-start gap-2 text-slate-600">
                  <Mail className="w-4 h-4 text-slate-400 mt-1" />
                  <div>
                    <p className="text-xs text-slate-500">Email</p>
                    <p>{client.email}</p>
                  </div>
                </div>
              )}
              {client.phone && (
                <div className="flex items-start gap-2 text-slate-600">
                  <Phone className="w-4 h-4 text-slate-400 mt-1" />
                  <div>
                    <p className="text-xs text-slate-500">Telefone</p>
                    <p>{client.phone}</p>
                  </div>
                </div>
              )}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {client.address && (
                <div className="flex items-start gap-2 text-slate-600">
                  <MapPin className="w-4 h-4 text-slate-400 mt-1" />
                  <div>
                    <p className="text-xs text-slate-500">Endereço atual</p>
                    <p>{client.address}</p>
                  </div>
                </div>
              )}
              {client.construction_address && (
                <div className="flex items-start gap-2 text-slate-600">
                  <MapPin className="w-4 h-4 text-slate-400 mt-1" />
                  <div>
                    <p className="text-xs text-slate-500">Endereço de obra</p>
                    <p>{client.construction_address}</p>
                  </div>
                </div>
              )}
            </div>
            {client.cpf && (
              <div className="flex items-start gap-2 text-slate-600">
                <div className="w-4 h-4 mt-1" />
                <div>
                  <p className="text-xs text-slate-500">CPF</p>
                  <p>{client.cpf}</p>
                </div>
              </div>
            )}
            {client.payment_due_day && (
              <div className="flex items-start gap-2 text-slate-600">
                <div className="w-4 h-4 mt-1" />
                <div>
                  <p className="text-xs text-slate-500">Melhor dia para vencimento</p>
                  <p>Dia {client.payment_due_day}</p>
                </div>
              </div>
            )}
          </div>

          {client.notes && (
            <div className="mt-4 pt-4 border-t border-slate-100">
              <p className="text-sm text-slate-500">Observações</p>
              <p className="text-slate-700 mt-1">{client.notes}</p>
            </div>
          )}
        </Card>

        {/* Projects Section */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <h2 className="text-xl font-semibold text-slate-900">Projetos do cliente</h2>
          <Button onClick={() => setShowProjectForm(true)} className="gap-2">
            <Plus className="w-4 h-4" />
            Novo projeto
          </Button>
        </div>

        {clientProjects.length === 0 ? (
          <Card className="p-12 border-0 shadow-sm text-center">
            <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-4">
              <Layers className="w-8 h-8 text-slate-400" />
            </div>
            <h3 className="font-semibold text-slate-900 mb-2">Nenhum projeto</h3>
            <p className="text-slate-500 mb-6">Este cliente ainda não possui projetos cadastrados</p>
            <Button onClick={() => setShowProjectForm(true)} className="gap-2">
              <Plus className="w-4 h-4" />
              Criar projeto
            </Button>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {clientProjects.map((project) => (
              <Link key={project.id} to={createPageUrl("ProjectDetails") + `?id=${project.id}`}>
                <ProjectCard
                  project={project}
                  clientName={client.name}
                  professionalName={getProfessionalName(project.professional_id)}
                />
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Edit Client Dialog */}
      <Dialog open={showEditForm} onOpenChange={setShowEditForm}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Editar cliente</DialogTitle>
          </DialogHeader>
          <ClientForm
            client={client}
            onSubmit={(data) => updateClientMutation.mutate(data)}
            onCancel={() => setShowEditForm(false)}
            isLoading={updateClientMutation.isPending}
          />
        </DialogContent>
      </Dialog>

      {/* New Project Dialog */}
      <Dialog open={showProjectForm} onOpenChange={setShowProjectForm}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Novo projeto</DialogTitle>
          </DialogHeader>
          <ProjectForm
            project={{ client_id: clientId }}
            clients={clients}
            professionals={professionals}
            onSubmit={(data) => createProjectMutation.mutate(data)}
            onCancel={() => setShowProjectForm(false)}
            isLoading={createProjectMutation.isPending}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}