import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DollarSign, TrendingUp, TrendingDown } from "lucide-react";

export default function PartnerPaymentsSummary({ projects, partnerCompanyId }) {
  const partnerProjects = projects.filter(p => p.partner_company_id === partnerCompanyId);
  
  const totalValue = partnerProjects.reduce((sum, p) => sum + (p.project_value || 0), 0);
  const totalPaid = partnerProjects.reduce((sum, p) => sum + (p.received_from_client || 0), 0);
  const totalPending = totalValue - totalPaid;
  
  const formatCurrency = (value) => {
    return `R$ ${value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`;
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-slate-600 flex items-center gap-2">
            <DollarSign className="w-4 h-4" />
            Valor Total dos Projetos
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-2xl font-bold text-slate-900">{formatCurrency(totalValue)}</p>
          <p className="text-xs text-slate-500 mt-1">{partnerProjects.length} projetos</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-slate-600 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-green-600" />
            Valor Pago
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-2xl font-bold text-green-600">{formatCurrency(totalPaid)}</p>
          <p className="text-xs text-slate-500 mt-1">
            {totalValue > 0 ? `${((totalPaid / totalValue) * 100).toFixed(1)}% recebido` : "—"}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-slate-600 flex items-center gap-2">
            <TrendingDown className="w-4 h-4 text-orange-600" />
            A Receber
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-2xl font-bold text-orange-600">{formatCurrency(totalPending)}</p>
          <p className="text-xs text-slate-500 mt-1">
            {totalValue > 0 ? `${((totalPending / totalValue) * 100).toFixed(1)}% pendente` : "—"}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}