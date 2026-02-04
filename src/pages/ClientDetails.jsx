import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '../utils';
import { ArrowLeft, Mail, Phone, MapPin, Calendar } from 'lucide-react';

export default function ClientDetails() {
  const navigate = useNavigate();
  const params = new URLSearchParams(window.location.search);
  const clientId = params.get('id');

  const { data: client, isLoading: loadingClient } = useQuery({
    queryKey: ['client', clientId],
    queryFn: () => base44.entities.Client.filter({ id: clientId }),
    enabled: !!clientId,
    select: (data) => data?.[0],
  });

  const { data: projects = [], isLoading: loadingProjects } = useQuery({
    queryKey: ['projects', clientId],
    queryFn: () => base44.entities.Project.filter({ client_id: clientId }),
    enabled: !!clientId,
  });

  const isLoading = loadingClient || loadingProjects;

  if (isLoading) {
    return <Skeleton className="h-screen w-full" />;
  }

  if (!client) {
    return (
      <div className="text-center py-16">
        <p className="text-slate-500">Cliente não encontrado</p>
        <Button onClick={() => navigate(createPageUrl('Clients'))} className="mt-4">
          Voltar para Clientes
        </Button>
      </div>
    );
  }

  const totalProjectValue = projects.reduce((sum, p) => sum + (p.project_value || 0), 0);

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
  };

  return (
    <div className="space-y-6">
      <Button variant="ghost" onClick={() => navigate(createPageUrl('Clients'))}>
        <ArrowLeft className="w-4 h-4 mr-2" />
        Voltar
      </Button>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
        <h1 className="text-3xl font-bold text-slate-900 mb-6">{client.name}</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {client.email && (
            <div className="flex items-start gap-3">
              <Mail className="w-5 h-5 text-slate-400 mt-1" />
              <div>
                <p className="text-sm text-slate-500">Email</p>
                <p className="text-slate-900">{client.email}</p>
              </div>
            </div>
          )}
          {client.phone && (
            <div className="flex items-start gap-3">
              <Phone className="w-5 h-5 text-slate-400 mt-1" />
              <div>
                <p className="text-sm text-slate-500">Telefone</p>
                <p className="text-slate-900">{client.phone}</p>
              </div>
            </div>
          )}
          {client.address && (
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-slate-400 mt-1" />
              <div>
                <p className="text-sm text-slate-500">Endereço</p>
                <p className="text-slate-900">{client.address}</p>
              </div>
            </div>
          )}
          {client.construction_address && (
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-slate-400 mt-1" />
              <div>
                <p className="text-sm text-slate-500">Endereço da Obra</p>
                <p className="text-slate-900">{client.construction_address}</p>
              </div>
            </div>
          )}
        </div>

        <div className="border-t border-slate-200 pt-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Projetos ({projects.length})</h2>

          {projects.length === 0 ? (
            <p className="text-slate-500">Nenhum projeto vinculado</p>
          ) : (
            <div className="space-y-3">
              {projects.map((project) => (
                <div key={project.id} className="bg-slate-50 rounded-lg p-4 flex justify-between items-start">
                  <div>
                    <p className="font-medium text-slate-900">{project.name}</p>
                    <p className="text-sm text-slate-500 mt-1">
                      Valor: {formatCurrency(project.project_value || 0)}
                    </p>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium ${
                      project.status === 'completed'
                        ? 'bg-green-100 text-green-700'
                        : project.status === 'in_progress'
                        ? 'bg-blue-100 text-blue-700'
                        : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {project.status}
                  </span>
                </div>
              ))}
            </div>
          )}

          <div className="mt-6 pt-6 border-t border-slate-200">
            <p className="text-sm text-slate-500">Total em Projetos</p>
            <p className="text-2xl font-bold text-slate-900">{formatCurrency(totalProjectValue)}</p>
          </div>
        </div>
      </div>
    </div>
  );
}