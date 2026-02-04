import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2 } from "lucide-react";

export default function PartnerForm({ partner, onSubmit, onCancel, isSubmitting }) {
  const [formData, setFormData] = useState(partner || {
    name: "",
    cpf: "",
    email: "",
    phone: "",
    ownership_percentage: "",
    pro_labore_amount: "",
    bank_name: "",
    agency: "",
    account: "",
    account_type: "corrente",
    pix_key: "",
    notes: ""
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      ...formData,
      ownership_percentage: formData.ownership_percentage ? Number(formData.ownership_percentage) : undefined,
      pro_labore_amount: formData.pro_labore_amount ? Number(formData.pro_labore_amount) : undefined
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="name">Nome *</Label>
          <Input
            id="name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
          />
        </div>

        <div>
          <Label htmlFor="cpf">CPF</Label>
          <Input
            id="cpf"
            value={formData.cpf}
            onChange={(e) => setFormData({ ...formData, cpf: e.target.value })}
          />
        </div>

        <div>
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          />
        </div>

        <div>
          <Label htmlFor="phone">Telefone</Label>
          <Input
            id="phone"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
          />
        </div>

        <div>
          <Label htmlFor="ownership_percentage">Porcentagem de Participação (%)</Label>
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

        <div>
          <Label htmlFor="pro_labore_amount">Valor Mensal Pró-Labore (R$)</Label>
          <Input
            id="pro_labore_amount"
            type="number"
            step="0.01"
            min="0"
            value={formData.pro_labore_amount}
            onChange={(e) => setFormData({ ...formData, pro_labore_amount: e.target.value })}
          />
        </div>
      </div>

      <div className="space-y-4 pt-4 border-t">
        <h3 className="font-semibold text-slate-900">Dados Bancários</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="bank_name">Banco</Label>
            <Input
              id="bank_name"
              value={formData.bank_name}
              onChange={(e) => setFormData({ ...formData, bank_name: e.target.value })}
            />
          </div>

          <div>
            <Label htmlFor="agency">Agência</Label>
            <Input
              id="agency"
              value={formData.agency}
              onChange={(e) => setFormData({ ...formData, agency: e.target.value })}
            />
          </div>

          <div>
            <Label htmlFor="account">Conta</Label>
            <Input
              id="account"
              value={formData.account}
              onChange={(e) => setFormData({ ...formData, account: e.target.value })}
            />
          </div>

          <div>
            <Label htmlFor="account_type">Tipo de Conta</Label>
            <Select
              value={formData.account_type}
              onValueChange={(value) => setFormData({ ...formData, account_type: value })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="corrente">Corrente</SelectItem>
                <SelectItem value="poupanca">Poupança</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="md:col-span-2">
            <Label htmlFor="pix_key">Chave PIX</Label>
            <Input
              id="pix_key"
              value={formData.pix_key}
              onChange={(e) => setFormData({ ...formData, pix_key: e.target.value })}
            />
          </div>
        </div>
      </div>

      <div>
        <Label htmlFor="notes">Observações</Label>
        <Textarea
          id="notes"
          value={formData.notes}
          onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
          rows={3}
        />
      </div>

      <div className="flex justify-end gap-3">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          {partner ? "Atualizar" : "Cadastrar"}
        </Button>
      </div>
    </form>
  );
}