import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DollarSign, TrendingUp, TrendingDown } from "lucide-react";

export default function ProfessionalPaymentsSummary({ projects, professionalId }) {
  // Calcular totais baseado nas disciplinas vinculadas ao profissional
  let totalCost = 0;
  let totalPaid = 0;
  
  projects.forEach(project => {
    const professionalDisciplines = project.discipline_professionals?.filter(
      dp => dp.professional_id === professionalId
    ) || [];
    
    professionalDisciplines.forEach(dp => {
      totalCost += dp.professional_cost || 0;
      totalPaid += dp.paid_amount || 0;
    });
  });
  
  const totalPending = totalCost - totalPaid;
  
  const formatCurrency = (value) => {
    return `R$ ${value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`;
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-slate-600 flex items-center gap-2">
            <DollarSign className="w-4 h-4" />
            Valor Total dos Serviços
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-2xl font-bold text-slate-900">{formatCurrency(totalCost)}</p>
          <p className="text-xs text-slate-500 mt-1">{projects.length} projetos</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-slate-600 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-green-600" />
            Valor Recebido
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-2xl font-bold text-green-600">{formatCurrency(totalPaid)}</p>
          <p className="text-xs text-slate-500 mt-1">
            {totalCost > 0 ? `${((totalPaid / totalCost) * 100).toFixed(1)}% pago` : "—"}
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
            {totalCost > 0 ? `${((totalPending / totalCost) * 100).toFixed(1)}% pendente` : "—"}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}