import { useState, useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Loader2 } from "lucide-react";

const paymentMethods = [
  { value: "cash", label: "Dinheiro" },
  { value: "transfer", label: "Transferência" },
  { value: "pix", label: "PIX" },
  { value: "check", label: "Cheque" },
  { value: "card", label: "Cartão" },
  { value: "boleto", label: "Boleto" }
];

export default function ExpensePaymentForm({ onSubmit, onCancel, isLoading }) {
  const { data: monthlyExpenses = [] } = useQuery({
    queryKey: ['monthlyExpenses'],
    queryFn: () => base44.entities.MonthlyExpense.list(),
  });

  const today = new Date().toISOString().split('T')[0];
  const currentMonth = today.substring(0, 7);

  const [formData, setFormData] = useState({
    payment_date: today,
    month: currentMonth,
    payment_method: "transfer",
    notes: ""
  });

  const [selectedExpenses, setSelectedExpenses] = useState(
    monthlyExpenses.filter(e => e.is_active).map(e => e.id)
  );

  const activeExpenses = monthlyExpenses.filter(e => e.is_active);

  const handleToggleExpense = (expenseId) => {
    setSelectedExpenses(prev =>
      prev.includes(expenseId)
        ? prev.filter(id => id !== expenseId)
        : [...prev, expenseId]
    );
  };

  const totalAmount = useMemo(() => {
    return activeExpenses
      .filter(e => selectedExpenses.includes(e.id))
      .reduce((sum, e) => sum + (e.amount || 0), 0);
  }, [selectedExpenses, activeExpenses]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      ...formData,
      selectedExpenses
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label>Mês de Referência *</Label>
        <Input
          type="month"
          value={formData.month}
          onChange={(e) => setFormData({ ...formData, month: e.target.value })}
          required
        />
      </div>

      <div className="space-y-2">
        <Label>Data do Pagamento *</Label>
        <Input
          type="date"
          value={formData.payment_date}
          onChange={(e) => setFormData({ ...formData, payment_date: e.target.value })}
          required
        />
      </div>

      <div className="space-y-2">
        <Label>Gastos a Registrar *</Label>
        <div className="space-y-2 max-h-[300px] overflow-y-auto border rounded-lg p-3">
          {activeExpenses.length === 0 ? (
            <p className="text-sm text-slate-500 italic">Nenhum gasto ativo para registrar</p>
          ) : (
            activeExpenses.map(expense => (
              <div key={expense.id} className="flex items-center gap-3 p-2 hover:bg-slate-50 rounded">
                <Checkbox
                  checked={selectedExpenses.includes(expense.id)}
                  onCheckedChange={() => handleToggleExpense(expense.id)}
                  id={expense.id}
                />
                <label htmlFor={expense.id} className="flex-1 cursor-pointer">
                  <div className="flex justify-between">
                    <span className="font-medium text-slate-900">{expense.name}</span>
                    <span className="text-slate-600">R$ {(expense.amount || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                  </div>
                </label>
              </div>
            ))
          )}
        </div>
        {selectedExpenses.length > 0 && (
          <p className="text-sm font-semibold text-slate-900 pt-2">
            Total: R$ {totalAmount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label>Forma de Pagamento</Label>
        <Select
          value={formData.payment_method}
          onValueChange={(value) => setFormData({ ...formData, payment_method: value })}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {paymentMethods.map((method) => (
              <SelectItem key={method.value} value={method.value}>
                {method.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label>Observações</Label>
        <Textarea
          value={formData.notes}
          onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
          placeholder="Observações adicionais..."
          rows={3}
        />
      </div>

      <div className="flex justify-end gap-3 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" disabled={isLoading || selectedExpenses.length === 0}>
          {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          Registrar {selectedExpenses.length} {selectedExpenses.length === 1 ? "Pagamento" : "Pagamentos"}
        </Button>
      </div>
    </form>
  );
}