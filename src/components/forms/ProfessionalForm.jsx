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

export default function ProfessionalForm({ open, onOpenChange, professional, onSubmit, isSubmitting }) {
  const [formData, setFormData] = React.useState({
    name: '',
    specialty: '',
    phone: '',
    email: '',
    square_meter_rate: '',
    bank_name: '',
    agency: '',
    account: '',
    account_type: 'corrente',
    pix_key: '',
  });

  React.useEffect(() => {
    if (professional) {
      setFormData({
        name: professional.name || '',
        specialty: professional.specialty || '',
        phone: professional.phone || '',
        email: professional.email || '',
        square_meter_rate: professional.square_meter_rate || '',
        bank_name: professional.bank_name || '',
        agency: professional.agency || '',
        account: professional.account || '',
        account_type: professional.account_type || 'corrente',
        pix_key: professional.pix_key || '',
      });
    } else {
      setFormData({
        name: '',
        specialty: '',
        phone: '',
        email: '',
        square_meter_rate: '',
        bank_name: '',
        agency: '',
        account: '',
        account_type: 'corrente',
        pix_key: '',
      });
    }
  }, [professional, open]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const data = {
      ...formData,
      square_meter_rate: formData.square_meter_rate ? parseFloat(formData.square_meter_rate) : null,
    };
    onSubmit(data);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{professional ? 'Editar Profissional' : 'Novo Profissional'}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label htmlFor="name">Nome *</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="specialty">Especialidade</Label>
              <Input
                id="specialty"
                value={formData.specialty}
                onChange={(e) => setFormData({ ...formData, specialty: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="square_meter_rate">Valor por m²</Label>
              <Input
                id="square_meter_rate"
                type="number"
                step="0.01"
                value={formData.square_meter_rate}
                onChange={(e) => setFormData({ ...formData, square_meter_rate: e.target.value })}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Telefone</Label>
              <Input
                id="phone"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200">
            <h3 className="font-semibold text-slate-900 mb-4">Dados Bancários</h3>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="space-y-2">
                <Label htmlFor="bank_name">Banco</Label>
                <Input
                  id="bank_name"
                  value={formData.bank_name}
                  onChange={(e) => setFormData({ ...formData, bank_name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="agency">Agência</Label>
                <Input
                  id="agency"
                  value={formData.agency}
                  onChange={(e) => setFormData({ ...formData, agency: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="space-y-2">
                <Label htmlFor="account">Conta</Label>
                <Input
                  id="account"
                  value={formData.account}
                  onChange={(e) => setFormData({ ...formData, account: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="account_type">Tipo Conta</Label>
                <select
                  id="account_type"
                  value={formData.account_type}
                  onChange={(e) => setFormData({ ...formData, account_type: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="corrente">Corrente</option>
                  <option value="poupanca">Poupança</option>
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="pix_key">Chave PIX</Label>
              <Input
                id="pix_key"
                value={formData.pix_key}
                onChange={(e) => setFormData({ ...formData, pix_key: e.target.value })}
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {professional ? 'Salvar' : 'Criar Profissional'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}