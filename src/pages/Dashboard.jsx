import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { format, parseISO, differenceInDays } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Users, FolderKanban, DollarSign, AlertCircle } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import StatsCard from '../components/dashboard/StatsCard';

export default function Dashboard() {
  const { data: clients = [], isLoading: loadingClients } = useQuery({
    queryKey: ['clients'],
    queryFn: () => base44.entities.Client.list(),
  });

  const { data: projects = [], isLoading: loadingProjects } = useQuery({
    queryKey: ['projects'],
    queryFn: () => base44.entities.Project.list('-created_date'),
  });

  const { data: expenses = [], isLoading: loadingExpenses } = useQuery({
    queryKey: ['expenses'],
    queryFn: () => base44.entities.MonthlyExpense.filter({ is_active: true }),
  });

  const isLoading = loadingClients || loadingProjects || loadingExpenses;

  const activeProjects = projects.filter((p) => p.status === 'in_progress').length;
  const completedProjects = projects.filter((p) => p.status === 'completed').length;
  const totalProjectValue = projects.reduce((sum, p) => sum + (p.project_value || 0), 0);

  // Alertas de vencimento de gastos
  const today = new Date();
  const overdueExpenses = expenses.filter((e) => {
    const daysUntilDue = differenceInDays(
      new Date(today.getFullYear(), today.getMonth(), e.due_day),
      today
    );
    return daysUntilDue < 0;
  });

  const upcomingExpenses = expenses.filter((e) => {
    const daysUntilDue = differenceInDays(
      new Date(today.getFullYear(), today.getMonth(), e.due_day),
      today
    );
    return daysUntilDue >= 0 && daysUntilDue <= 7;
  });

  const statusData = [
    { name: 'Pendente', value: projects.filter((p) => p.status === 'pending').length },
    { name: 'Em Andamento', value: activeProjects },
    { name: 'Concluído', value: completedProjects },
    { name: 'Cancelado', value: projects.filter((p) => p.status === 'cancelled').length },
  ];

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
  };

  if (isLoading) {
    return (
      <div className="space-y-8">
        <Skeleton className="h-8 w-48" />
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
        <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-slate-500 mt-1">Visão geral do seu negócio</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Clientes"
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
          title="Projetos Concluídos"
          value={completedProjects}
          icon={FolderKanban}
          color="purple"
        />
        <StatsCard
          title="Valor Total"
          value={formatCurrency(totalProjectValue)}
          icon={DollarSign}
          color="orange"
        />
      </div>

      {(overdueExpenses.length > 0 || upcomingExpenses.length > 0) && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6">
          <div className="flex items-start gap-4">
            <AlertCircle className="w-6 h-6 text-amber-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <h3 className="font-semibold text-amber-900">Alertas de Vencimento</h3>
              <div className="mt-3 space-y-2">
                {overdueExpenses.map((e) => (
                  <div key={e.id} className="flex items-center justify-between text-sm">
                    <span className="text-amber-800">{e.name}</span>
                    <Badge className="bg-red-100 text-red-700">Vencido</Badge>
                  </div>
                ))}
                {upcomingExpenses.map((e) => (
                  <div key={e.id} className="flex items-center justify-between text-sm">
                    <span className="text-amber-800">{e.name}</span>
                    <Badge className="bg-yellow-100 text-yellow-700">Vence em breve</Badge>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Distribuição de Projetos</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={statusData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#2563eb" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Resumo Financeiro</h3>
          <div className="space-y-4">
            <div>
              <p className="text-sm text-slate-500">Recebido de Clientes</p>
              <p className="text-2xl font-bold text-slate-900">
                {formatCurrency(projects.reduce((sum, p) => sum + (p.received_from_client || 0), 0))}
              </p>
            </div>
            <div>
              <p className="text-sm text-slate-500">Custo com Profissionais</p>
              <p className="text-2xl font-bold text-slate-900">
                {formatCurrency(projects.reduce((sum, p) => sum + (p.professional_cost || 0), 0))}
              </p>
            </div>
            <div className="pt-4 border-t border-slate-200">
              <p className="text-sm text-slate-500">Lucro Estimado</p>
              <p className="text-2xl font-bold text-green-600">
                {formatCurrency(
                  projects.reduce((sum, p) => sum + ((p.received_from_client || 0) - (p.professional_cost || 0)), 0)
                )}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}