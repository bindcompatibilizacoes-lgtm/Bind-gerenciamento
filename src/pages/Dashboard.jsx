import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Users, FolderKanban, HardHat, DollarSign } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import StatsCard from '../components/dashboard/StatsCard';
import ProjectsByDiscipline from '../components/dashboard/ProjectsByDiscipline';
import RecentProjects from '../components/dashboard/RecentProjects';

export default function Dashboard() {
  const { data: clients = [], isLoading: loadingClients } = useQuery({
    queryKey: ['clients'],
    queryFn: () => base44.entities.Client.list(),
  });

  const { data: projects = [], isLoading: loadingProjects } = useQuery({
    queryKey: ['projects'],
    queryFn: () => base44.entities.Project.list('-created_date'),
  });

  const { data: professionals = [], isLoading: loadingProfessionals } = useQuery({
    queryKey: ['professionals'],
    queryFn: () => base44.entities.Professional.list(),
  });

  const isLoading = loadingClients || loadingProjects || loadingProfessionals;

  const totalValue = projects.reduce((sum, p) => sum + (p.value || 0), 0);
  const activeProjects = projects.filter(p => p.status === 'in_progress').length;

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  if (isLoading) {
    return (
      <div className="space-y-8">
        <div>
          <Skeleton className="h-8 w-48 mb-2" />
          <Skeleton className="h-5 w-72" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-2xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-80 rounded-2xl" />
          <Skeleton className="h-80 rounded-2xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-slate-500 mt-1">Visão geral dos seus projetos de engenharia</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Total de Clientes"
          value={clients.length}
          icon={Users}
          color="blue"
        />
        <StatsCard
          title="Projetos Ativos"
          value={activeProjects}
          icon={FolderKanban}
          color="green"
        />
        <StatsCard
          title="Profissionais"
          value={professionals.length}
          icon={HardHat}
          color="purple"
        />
        <StatsCard
          title="Valor Total"
          value={formatCurrency(totalValue)}
          icon={DollarSign}
          color="orange"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ProjectsByDiscipline projects={projects} />
        <RecentProjects projects={projects} clients={clients} />
      </div>
    </div>
  );
}