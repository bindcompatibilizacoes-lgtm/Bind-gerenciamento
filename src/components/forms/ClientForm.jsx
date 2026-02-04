import React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Loader2 } from 'lucide-react';

export default function ClientForm({ open, onOpenChange, client, onSubmit, isSubmitting }) {
  const [formData, setFormData] = React.useState({
    name: '',
    cpf: '',
    email: '',
    phone: '',
    address: '',
    construction_address: '',
    payment_due_day: '',
    notes: '',
  });

  React.useEffect(() => {
    if (client) {
      setFormData({
        name: client.name || '',
        cpf: client.cpf || '',
        email: client.email || '',
        phone: client.phone || '',
        address: client.address || '',
        construction_address: client.construction_address || '',
        payment_due_day: client.payment_due_day || '',
        notes: client.notes || '',
      });
    } else {
      setFormData({
        name: '',
        cpf: '',
        email: '',
        phone: '',
        address: '',
        construction_address: '',
        payment_due_day: '',
        notes: '',
      });
    }
  }, [client, open]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const data = {
      ...formData,
      payment_due_day: formData.payment_due_day ? parseInt(formData.payment_due_day) : null,
    };
    onSubmit(data);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{client ? 'Editar Cliente' : 'Novo Cliente'}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label htmlFor="name">Nome *</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Nome completo"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="cpf">CPF</Label>
              <Input
                id="cpf"
                value={formData.cpf}
                onChange={(e) => setFormData({ ...formData, cpf: e.target.value })}
                placeholder="000.000.000-00"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="email@exemplo.com"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="phone">Telefone</Label>
              <Input
                id="phone"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="(00) 00000-0000"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="payment_due_day">Dia de Vencimento</Label>
              <Input
                id="payment_due_day"
                type="number"
                min="1"
                max="31"
                value={formData.payment_due_day}
                onChange={(e) => setFormData({ ...formData, payment_due_day: e.target.value })}
                placeholder="Dia do mês"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="address">Endereço Residencial</Label>
            <Input
              id="address"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              placeholder="Rua, número, complemento"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="construction_address">Endereço da Obra</Label>
            <Input
              id="construction_address"
              value={formData.construction_address}
              onChange={(e) => setFormData({ ...formData, construction_address: e.target.value })}
              placeholder="Rua, número, complemento"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Observações</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="Informações adicionais"
              rows={3}
            />
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {client ? 'Salvar' : 'Criar Cliente'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}