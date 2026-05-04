import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Pencil, Trash2, Calendar, DollarSign, User, ArrowRight } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Link } from "react-router-dom";

const sourceLabels = {
  indicacao: "Indicação",
  instagram: "Instagram",
  site: "Site",
  linkedin: "LinkedIn",
  evento: "Evento",
  outro: "Outro"
};

const sourceColors = {
  indicacao: "bg-purple-100 text-purple-700",
  instagram: "bg-pink-100 text-pink-700",
  site: "bg-blue-100 text-blue-700",
  linkedin: "bg-sky-100 text-sky-700",
  evento: "bg-orange-100 text-orange-700",
  outro: "bg-gray-100 text-gray-700"
};

export default function LeadKanbanCard({ lead, onEdit, onDelete, onStageChange, stages }) {
  const isOverdue = lead.next_action_date && new Date(lead.next_action_date) < new Date();
  const isConverted = lead.stage === "convertido";

  if (isConverted) {
    return (
      <div className="bg-white rounded-lg border border-slate-200 p-3 shadow-sm hover:shadow-md transition-shadow">
        <p className="font-medium text-slate-900 text-sm mb-3">{lead.name}</p>
        <Link to="/Clients">
          <Button variant="outline" size="sm" className="w-full gap-2">
            <ArrowRight className="w-3 h-3" />
            Ir para CRM
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg border border-slate-200 p-3 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex-1 min-w-0">
          <p className="font-medium text-slate-900 text-sm truncate">{lead.name}</p>
          {lead.company && <p className="text-xs text-slate-500 truncate">{lead.company}</p>}
        </div>
        <div className="flex gap-1 shrink-0">
          <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => onEdit(lead)}>
            <Pencil className="w-3 h-3" />
          </Button>
          <Button variant="ghost" size="icon" className="h-6 w-6 text-red-500 hover:text-red-700" onClick={() => onDelete(lead)}>
            <Trash2 className="w-3 h-3" />
          </Button>
        </div>
      </div>

      <div className="space-y-1.5 mb-2">
        {lead.estimated_value && (
          <div className="flex items-center gap-1 text-xs text-slate-600">
            <DollarSign className="w-3 h-3 text-green-500" />
            R$ {lead.estimated_value.toLocaleString("pt-BR", { minimumFractionDigits: 0 })}
          </div>
        )}
        {lead.responsible && (
          <div className="flex items-center gap-1 text-xs text-slate-500">
            <User className="w-3 h-3" />
            {lead.responsible}
          </div>
        )}
        {lead.next_action_date && (
          <div className={`flex items-center gap-1 text-xs ${isOverdue ? "text-red-600 font-medium" : "text-slate-500"}`}>
            <Calendar className="w-3 h-3" />
            {format(new Date(lead.next_action_date + "T00:00:00"), "dd/MM/yyyy", { locale: ptBR })}
            {isOverdue && " ⚠️"}
          </div>
        )}
        {lead.next_action && (
          <p className="text-xs text-slate-500 italic truncate">→ {lead.next_action}</p>
        )}
      </div>

      {lead.source && (
        <span className={`inline-block text-xs px-2 py-0.5 rounded-full font-medium ${sourceColors[lead.source] || "bg-gray-100 text-gray-700"}`}>
          {sourceLabels[lead.source] || lead.source}
        </span>
      )}

      {/* Quick stage change */}
      <div className="mt-2 pt-2 border-t border-slate-100">
        <select
          className="w-full text-xs border border-slate-200 rounded px-1.5 py-1 bg-white text-slate-600"
          value={lead.stage}
          onChange={e => onStageChange(lead, e.target.value)}
        >
          {stages.map(s => (
            <option key={s.key} value={s.key}>{s.label}</option>
          ))}
        </select>
      </div>
    </div>
  );
}