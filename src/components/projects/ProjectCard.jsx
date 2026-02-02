import React from 'react';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreVertical, Pencil, Trash2, Calendar, User, DollarSign } from 'lucide-react';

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

export default function ProjectCard({ project, client, professional, onEdit, onDelete, index }) {
  const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 hover:shadow-md transition-all duration-300"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-slate-900 truncate">{project.name}</h3>
          <p className="text-sm text-slate-500 mt-1">{client?.name || 'Cliente não encontrado'}</p>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8 flex-shrink-0">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onEdit(project)}>
              <Pencil className="w-4 h-4 mr-2" />
              Editar
            </DropdownMenuItem>
            <DropdownMenuItem 
              onClick={() => onDelete(project)}
              className="text-red-600 focus:text-red-600"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Excluir
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        <Badge className={DISCIPLINES[project.discipline]?.color}>
          {DISCIPLINES[project.discipline]?.name}
        </Badge>
        <Badge className={STATUS[project.status]?.color}>
          {STATUS[project.status]?.name}
        </Badge>
      </div>

      <div className="space-y-2 text-sm">
        {professional && (
          <div className="flex items-center gap-2 text-slate-500">
            <User className="w-4 h-4" />
            <span>{professional.name}</span>
          </div>
        )}
        {project.value && (
          <div className="flex items-center gap-2 text-slate-500">
            <DollarSign className="w-4 h-4" />
            <span>{formatCurrency(project.value)}</span>
          </div>
        )}
        {project.deadline && (
          <div className="flex items-center gap-2 text-slate-500">
            <Calendar className="w-4 h-4" />
            <span>Prazo: {format(new Date(project.deadline), "dd 'de' MMM", { locale: ptBR })}</span>
          </div>
        )}
      </div>
    </motion.div>
  );
}