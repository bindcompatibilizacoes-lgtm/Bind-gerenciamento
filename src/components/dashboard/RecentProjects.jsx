import React from 'react';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Badge } from '@/components/ui/badge';
import { Calendar, User } from 'lucide-react';

const DISCIPLINES = {
  architecture: { name: 'Arquitetura', color: 'bg-blue-100 text-blue-700' },
  structural: { name: 'Estrutural', color: 'bg-violet-100 text-violet-700' },
  hydrosanitary: { name: 'Hidrossanitário', color: 'bg-cyan-100 text-cyan-700' },
  survey: { name: 'Sondagem', color: 'bg-orange-100 text-orange-700' },
  topography: { name: 'Topografia', color: 'bg-green-100 text-green-700' },
};

const STATUS = {
  pending: { name: 'Pendente', color: 'bg-slate-100 text-slate-700' },
  in_progress: { name: 'Em Andamento', color: 'bg-amber-100 text-amber-700' },
  review: { name: 'Em Revisão', color: 'bg-purple-100 text-purple-700' },
  completed: { name: 'Concluído', color: 'bg-emerald-100 text-emerald-700' },
  cancelled: { name: 'Cancelado', color: 'bg-red-100 text-red-700' },
};

export default function RecentProjects({ projects, clients }) {
  const getClientName = (clientId) => {
    const client = clients.find(c => c.id === clientId);
    return client?.name || 'Cliente não encontrado';
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100"
    >
      <h3 className="text-lg font-semibold text-slate-900 mb-4">Projetos Recentes</h3>
      
      {projects.length === 0 ? (
        <div className="text-center py-8 text-slate-400">
          Nenhum projeto cadastrado
        </div>
      ) : (
        <div className="space-y-3">
          {projects.slice(0, 5).map((project, index) => (
            <motion.div
              key={project.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="flex items-center gap-4 p-4 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors"
            >
              <div className="flex-1 min-w-0">
                <h4 className="font-medium text-slate-900 truncate">{project.name}</h4>
                <div className="flex items-center gap-2 mt-1 text-sm text-slate-500">
                  <User className="w-3.5 h-3.5" />
                  <span className="truncate">{getClientName(project.client_id)}</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge className={DISCIPLINES[project.discipline]?.color}>
                  {DISCIPLINES[project.discipline]?.name}
                </Badge>
                <Badge className={STATUS[project.status]?.color}>
                  {STATUS[project.status]?.name}
                </Badge>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  );
}