import React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Loader2 } from 'lucide-react';

export default function MonthlyExpenseForm({ 
  open, 
  onOpenChange, 
  expense, 
  employees,
  partners,
  onSubmit, 
  isSubmitting 
}) {
  const [formData, setFormData] = React.useState({
    type: 'rent',
    name: '',
    employee_id: '',
    partner_id: '',
    amount: '',
    payment_day: 1,
    due_day: 1,
    is_active: true,
    notes: '',
  });

  React.useEffect(() => {
    if (expense) {
      setFormData({
        type: expense.type || 'rent',
        name: expense.name || '',
        employee_id: expense.employee_id || '',
        partner_id: expense.partner_id || '',
        amount: expense.amount || '',
        payment_day: expense.payment_day || 1,
        due_day: expense.due_day || 1,
        is_active: expense.is_active !== false,
        notes: expense.notes || '',
      });
    } else {
      setFormData({
        type: 'rent',
        name: '',
        employee_id: '',
        partner_id: '',
        amount: '',
        payment_day: 1,
        due_day: 1,
        is_active: true,
        notes: '',
      });
    }
  }, [expense, open]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const data = {
      ...formData,
      amount: parseFloat(formData.amount),
      payment_day: parseInt(formData.payment_day),
      due_day: parseInt(formData.due_day),
    };
    onSubmit(data);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{expense ? 'Editar Gasto Mensal' : 'Novo Gasto Mensal'}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label>Tipo *</Label>
            <Select 
              value={formData.type} 
              onValueChange={(value) => setFormData({ ...formData, type: value })}
              required
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="employee">Funcionário</SelectItem>
                <SelectItem value="management_company">Empresa Gerenciadora</SelectItem>
                <SelectItem value="rent">Aluguel</SelectItem>
                <SelectItem value="pro_labore">Pró-Labore</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {formData.type === 'employee' && (
            <div className="space-y-2">
              <Label>Funcionário *</Label>
              <Select 
                value={formData.employee_id} 
                onValueChange={(value) => setFormData({ ...formData, employee_id: value })}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o funcionário" />
                </SelectTrigger>
                <SelectContent>
                  {employees.map((e) => (
                    <SelectItem key={e.id} value={e.id}>
                      {e.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {formData.type === 'pro_labore' && (
            <div className="space-y-2">
              <Label>Sócio *</Label>
              <Select 
                value={formData.partner_id} 
                onValueChange={(value) => setFormData({ ...formData, partner_id: value })}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o sócio" />
                </SelectTrigger>
                <SelectContent>
                  {partners.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="name">Nome/Descrição *</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Ex: Salário João, Aluguel Escritório"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="amount">Valor *</Label>
            <Input
              id="amount"
              type="number"
              step="0.01"
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="due_day">Dia de Vencimento</Label>
              <Input
                id="due_day"
                type="number"
                min="1"
                max="31"
                value={formData.due_day}
                onChange={(e) => setFormData({ ...formData, due_day: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="payment_day">Dia de Pagamento</Label>
              <Input
                id="payment_day"
                type="number"
                min="1"
                max="31"
                value={formData.payment_day}
                onChange={(e) => setFormData({ ...formData, payment_day: e.target.value })}
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="is_active"
              checked={formData.is_active}
              onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
              className="rounded border-slate-300"
            />
            <Label htmlFor="is_active">Ativo</Label>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Observações</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              rows={2}
            />
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {expense ? 'Salvar' : 'Criar Gasto'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}