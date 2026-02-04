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

export default function PartnerForm({ open, onOpenChange, partner, onSubmit, isSubmitting }) {
  const [formData, setFormData] = React.useState({
    name: '',
    cpf: '',
    email: '',
    phone: '',
    ownership_percentage: '',
    pro_labore_amount: '',
    bank_name: '',
    agency: '',
    account: '',
    account_type: 'corrente',
    pix_key: '',
    notes: '',
  });

  React.useEffect(() => {
    if (partner) {
      setFormData({
        name: partner.name || '',
        cpf: partner.cpf || '',
        email: partner.email || '',
        phone: partner.phone || '',
        ownership_percentage: partner.ownership_percentage || '',
        pro_labore_amount: partner.pro_labore_amount || '',
        bank_name: partner.bank_name || '',
        agency: partner.agency || '',
        account: partner.account || '',
        account_type: partner.account_type || 'corrente',
        pix_key: partner.pix_key || '',
        notes: partner.notes || '',
      });
    } else {
      setFormData({
        name: '',
        cpf: '',
        email: '',
        phone: '',
        ownership_percentage: '',
        pro_labore_amount: '',
        bank_name: '',
        agency: '',
        account: '',
        account_type: 'corrente',
        pix_key: '',
        notes: '',
      });
    }
  }, [partner, open]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const data = {
      ...formData,
      ownership_percentage: formData.ownership_percentage ? parseFloat(formData.ownership_percentage) : null,
      pro_labore_amount: formData.pro_labore_amount ? parseFloat(formData.pro_labore_amount) : null,
    };
    onSubmit(data);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{partner ? 'Editar Sócio' : 'Novo Sócio'}</DialogTitle>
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
              <Label htmlFor="cpf">CPF</Label>
              <Input
                id="cpf"
                value={formData.cpf}
                onChange={(e) => setFormData({ ...formData, cpf: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="ownership_percentage">% Participação</Label>
              <Input
                id="ownership_percentage"
                type="number"
                step="0.01"
                min="0"
                max="100"
                value={formData.ownership_percentage}
                onChange={(e) => setFormData({ ...formData, ownership_percentage: e.target.value })}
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

          <div className="space-y-2">
            <Label htmlFor="pro_labore_amount">Pró-Labore</Label>
            <Input
              id="pro_labore_amount"
              type="number"
              step="0.01"
              value={formData.pro_labore_amount}
              onChange={(e) => setFormData({ ...formData, pro_labore_amount: e.target.value })}
            />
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
              {partner ? 'Salvar' : 'Criar Sócio'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}