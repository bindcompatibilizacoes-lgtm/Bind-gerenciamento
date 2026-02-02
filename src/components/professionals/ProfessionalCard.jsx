import React from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreVertical, Pencil, Trash2, Mail, Phone, DollarSign } from 'lucide-react';

const SPECIALTIES = {
  architecture: { name: 'Arquitetura', color: 'bg-blue-100 text-blue-700', gradient: 'from-blue-500 to-blue-600' },
  structural: { name: 'Estrutural', color: 'bg-violet-100 text-violet-700', gradient: 'from-violet-500 to-violet-600' },
  hydrosanitary: { name: 'Hidrossanitário', color: 'bg-cyan-100 text-cyan-700', gradient: 'from-cyan-500 to-cyan-600' },
  survey: { name: 'Sondagem', color: 'bg-orange-100 text-orange-700', gradient: 'from-orange-500 to-orange-600' },
  topography: { name: 'Topografia', color: 'bg-green-100 text-green-700', gradient: 'from-green-500 to-green-600' },
};

export default function ProfessionalCard({ professional, projectCount, onEdit, onDelete, index }) {
  const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const specialty = SPECIALTIES[professional.specialty] || SPECIALTIES.architecture;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 hover:shadow-md transition-all duration-300"
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${specialty.gradient} flex items-center justify-center text-white font-semibold text-lg`}>
            {professional.name?.charAt(0)?.toUpperCase()}
          </div>
          <div>
            <h3 className="font-semibold text-slate-900">{professional.name}</h3>
            <Badge className={`${specialty.color} mt-1`}>
              {specialty.name}
            </Badge>
          </div>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onEdit(professional)}>
              <Pencil className="w-4 h-4 mr-2" />
              Editar
            </DropdownMenuItem>
            <DropdownMenuItem 
              onClick={() => onDelete(professional)}
              className="text-red-600 focus:text-red-600"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Excluir
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="mt-4 space-y-2">
        {professional.email && (
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <Mail className="w-4 h-4" />
            <span>{professional.email}</span>
          </div>
        )}
        {professional.phone && (
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <Phone className="w-4 h-4" />
            <span>{professional.phone}</span>
          </div>
        )}
        {professional.hourly_rate && (
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <DollarSign className="w-4 h-4" />
            <span>{formatCurrency(professional.hourly_rate)}/hora</span>
          </div>
        )}
      </div>

      <div className="mt-4 pt-4 border-t border-slate-100">
        <p className="text-sm text-slate-500">
          {projectCount} projeto{projectCount !== 1 ? 's' : ''} atribuído{projectCount !== 1 ? 's' : ''}
        </p>
      </div>
    </motion.div>
  );
}