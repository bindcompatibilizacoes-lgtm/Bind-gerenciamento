import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Shield, Users, Trash2, Edit, CheckCircle2, XCircle, UserPlus } from "lucide-react";

const actionConfig = {
  user_invited: { icon: UserPlus, color: "bg-blue-100 text-blue-800", label: "Usuário convidado" },
  user_approved: { icon: CheckCircle2, color: "bg-green-100 text-green-800", label: "Usuário aprovado" },
  user_rejected: { icon: XCircle, color: "bg-red-100 text-red-800", label: "Usuário rejeitado" },
  user_deleted: { icon: Trash2, color: "bg-red-100 text-red-800", label: "Usuário deletado" },
  user_role_changed: { icon: Shield, color: "bg-purple-100 text-purple-800", label: "Função alterada" },
  user_edited: { icon: Edit, color: "bg-amber-100 text-amber-800", label: "Usuário editado" },
};

export default function AuditLogViewer() {
  const [filterAction, setFilterAction] = useState("all");

  const { data: logs = [], isLoading } = useQuery({
    queryKey: ["auditLogs"],
    queryFn: () => base44.entities.AuditLog.list("-created_date", 100),
  });

  const filteredLogs = filterAction === "all" 
    ? logs 
    : logs.filter(log => log.action === filterAction);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-slate-900">Histórico de Auditoria</h3>
        <Select value={filterAction} onValueChange={setFilterAction}>
          <SelectTrigger className="w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas as ações</SelectItem>
            <SelectItem value="user_invited">Usuários convidados</SelectItem>
            <SelectItem value="user_approved">Usuários aprovados</SelectItem>
            <SelectItem value="user_rejected">Usuários rejeitados</SelectItem>
            <SelectItem value="user_deleted">Usuários deletados</SelectItem>
            <SelectItem value="user_role_changed">Funções alteradas</SelectItem>
            <SelectItem value="user_edited">Usuários editados</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        {isLoading ? (
          <div className="text-center py-8 text-slate-500">Carregando...</div>
        ) : filteredLogs.length === 0 ? (
          <div className="text-center py-8 text-slate-500">Nenhum registro de auditoria</div>
        ) : (
          filteredLogs.map((log) => {
            const config = actionConfig[log.action];
            const Icon = config.icon;
            return (
              <Card key={log.id} className="border-slate-200">
                <CardContent className="pt-6">
                  <div className="flex gap-4">
                    <div className={`p-2 rounded-lg ${config.color} flex-shrink-0`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <Badge className={config.color}>{config.label}</Badge>
                        <span className="text-sm text-slate-500">
                          {log.created_date && format(new Date(log.created_date), "dd/MM/yyyy HH:mm", { locale: ptBR })}
                        </span>
                      </div>
                      <p className="text-slate-900">
                        <strong>{log.target_user_email}</strong>
                        {log.action_details?.old_role && log.action_details?.new_role && (
                          <span className="text-slate-600 ml-2">
                            (alterado de <strong>{log.action_details.old_role}</strong> para <strong>{log.action_details.new_role}</strong>)
                          </span>
                        )}
                        {log.action_details?.reason && (
                          <span className="text-slate-600 ml-2">- {log.action_details.reason}</span>
                        )}
                      </p>
                      {log.notes && (
                        <p className="text-sm text-slate-600 mt-1">{log.notes}</p>
                      )}
                    </div>
                    <div className="text-right text-sm text-slate-500 flex-shrink-0">
                      Por: <strong>{log.created_by}</strong>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}