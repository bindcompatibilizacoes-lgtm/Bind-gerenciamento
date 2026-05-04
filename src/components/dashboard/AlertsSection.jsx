import { Card } from "@/components/ui/card";
import { AlertCircle, CheckCircle2 } from "lucide-react";

export default function AlertsSection({ duePayments }) {
  if (duePayments.length === 0) return null;

  return (
    <Card className="border-orange-200 bg-orange-50 p-4">
      <div className="flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
        <div className="flex-1">
          <h3 className="font-semibold text-orange-900 text-sm mb-2">
            Atenção: Pagamentos próximos ao vencimento
          </h3>
          <div className="space-y-2">
            {duePayments.map(expense => (
              <div key={expense.id} className="flex items-center justify-between bg-white rounded p-2">
                <span className="text-sm text-slate-900">{expense.name}</span>
                <span className={`text-xs font-semibold ${
                  expense.isOverdue 
                    ? 'text-red-600 bg-red-100 px-2 py-1 rounded' 
                    : 'text-orange-600 bg-orange-100 px-2 py-1 rounded'
                }`}>
                  {expense.isOverdue ? `Atrasado por ${Math.abs(expense.daysUntilDue)} dias` : `Vence em ${expense.daysUntilDue} dias`}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Card>
  );
}