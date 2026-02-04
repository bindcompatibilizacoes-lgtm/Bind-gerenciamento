import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2 } from "lucide-react";
import { CurrencyInput } from "@/components/ui/currency-input";

const expenseTypes = [
  { value: "employee", label: "Funcionário" },
  { value: "management_company", label: "Empresa de Administração" },
  { value: "rent", label: "Aluguel" },
  { value: "pro_labore", label: "Pró-labore" },
  { value: "fixed_expense", label: "Gasto Fixo" }
];

export default function MonthlyExpenseForm({ expense, onSubmit, onCancel, isLoading }) {
  const { data: employees = [] } = useQuery({
    queryKey: ['employees'],
    queryFn: () => base44.entities.Employee.list(),
  });

  const { data: partners = [] } = useQuery({
    queryKey: ['partners'],
    queryFn: () => base44.entities.Partner.list(),
  });

  const [formData, setFormData] = useState({
    type: expense?.type || "employee",
    name: expense?.name || "",
    employee_id: expense?.employee_id || "",
    partner_id: expense?.partner_id || "",
    amount: expense?.amount || 0,
    payment_day: expense?.payment_day || 1,
    due_day: expense?.due_day || 1,
    notes: expense?.notes || "",
    is_active: expense?.is_active !== undefined ? expense.is_active : true
  });

  // Auto-fill name, amount, and days when employee or partner is selected
  useEffect(() => {
    if (formData.type === "employee" && formData.employee_id) {
      const employee = employees.find(e => e.id === formData.employee_id);
      if (employee) {
        setFormData(prev => ({
          ...prev,
          name: employee.name,
          amount: employee.monthly_salary || 0,
          payment_day: employee.payment_day || 1
        }));
      }
    }
  }, [formData.employee_id, formData.type, employees]);

  useEffect(() => {
    if (formData.type === "pro_labore" && formData.partner_id) {
      const partner = partners.find(p => p.id === formData.partner_id);
      if (partner) {
        setFormData(prev => ({
          ...prev,
          name: partner.name,
          amount: partner.pro_labore_amount || 0
        }));
      }
    }
  }, [formData.partner_id, formData.type, partners]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label>Tipo de gasto *</Label>
        <Select
          value={formData.type}
          onValueChange={(value) => setFormData({ ...formData, type: value })}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {expenseTypes.map((type) => (
              <SelectItem key={type.value} value={type.value}>
                {type.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {(formData.type === "employee" || formData.type === "pro_labore") && (
        <div className="space-y-2">
          <Label>{formData.type === "employee" ? "Funcionário *" : "Sócio *"}</Label>
          <Select
            value={formData.type === "employee" ? (formData.employee_id || "") : (formData.partner_id || "")}
            onValueChange={(value) => {
              if (formData.type === "employee") {
                setFormData({ ...formData, employee_id: value });
              } else {
                setFormData({ ...formData, partner_id: value });
              }
            }}
          >
            <SelectTrigger>
              <SelectValue placeholder="Selecionar..." />
            </SelectTrigger>
            <SelectContent>
              {formData.type === "employee" 
                ? employees.map(emp => (
                    <SelectItem key={emp.id} value={emp.id}>
                      {emp.name}
                    </SelectItem>
                  ))
                : partners.map(partner => (
                    <SelectItem key={partner.id} value={partner.id}>
                      {partner.name}
                    </SelectItem>
                  ))
              }
            </SelectContent>
          </Select>
        </div>
      )}

      <div className="space-y-2">
        <Label>Nome *</Label>
        <Input
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="Ex: João Silva, Empresa XYZ"
          required
        />
      </div>

      <div className="space-y-2">
        <Label>Valor mensal (R$) *</Label>
        <CurrencyInput
          value={formData.amount}
          onChange={(value) => setFormData({ ...formData, amount: value })}
          placeholder="0,00"
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Dia do pagamento</Label>
          <Input
            type="number"
            min="1"
            max="31"
            value={formData.payment_day}
            onChange={(e) => setFormData({ ...formData, payment_day: parseInt(e.target.value) || 1 })}
          />
        </div>

        <div className="space-y-2">
          <Label>Dia de vencimento</Label>
          <Input
            type="number"
            min="1"
            max="31"
            value={formData.due_day}
            onChange={(e) => setFormData({ ...formData, due_day: parseInt(e.target.value) || 1 })}
          />
        </div>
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
        <Button type="submit" disabled={isLoading}>
          {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          {expense ? "Salvar" : "Criar"}
        </Button>
      </div>
    </form>
  );
}