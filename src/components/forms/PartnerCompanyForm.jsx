import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CurrencyInput } from "@/components/ui/currency-input";
import { Loader2 } from "lucide-react";

export default function PartnerCompanyForm({ company, onSubmit, onCancel, isLoading }) {
  const [formData, setFormData] = useState({
    name: company?.name || "",
    cnpj: company?.cnpj || "",
    contact_person: company?.contact_person || "",
    email: company?.email || "",
    phone: company?.phone || "",
    monthly_payment: company?.monthly_payment || "",
    payment_day: company?.payment_day || "",
    notes: company?.notes || ""
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      ...formData,
      monthly_payment: formData.monthly_payment ? Number(formData.monthly_payment) : 0,
      payment_day: formData.payment_day ? Number(formData.payment_day) : null
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Nome da empresa *</Label>
        <Input
          id="name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="cnpj">CNPJ</Label>
        <Input
          id="cnpj"
          value={formData.cnpj}
          onChange={(e) => setFormData({ ...formData, cnpj: e.target.value })}
          placeholder="00.000.000/0000-00"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="contact_person">Pessoa de contato</Label>
        <Input
          id="contact_person"
          value={formData.contact_person}
          onChange={(e) => setFormData({ ...formData, contact_person: e.target.value })}
        />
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
            placeholder="(00) 00000-0000"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="monthly_payment">Valor mensal fixo</Label>
          <CurrencyInput
            id="monthly_payment"
            value={formData.monthly_payment}
            onChange={(value) => setFormData({ ...formData, monthly_payment: value })}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="payment_day">Dia do pagamento</Label>
          <Input
            id="payment_day"
            type="number"
            min="1"
            max="31"
            value={formData.payment_day}
            onChange={(e) => setFormData({ ...formData, payment_day: e.target.value })}
            placeholder="1-31"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="notes">Observações</Label>
        <Textarea
          id="notes"
          value={formData.notes}
          onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
          rows={3}
        />
      </div>

      <div className="flex gap-3 justify-end pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" disabled={isLoading}>
          {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          {company ? "Salvar" : "Criar"}
        </Button>
      </div>
    </form>
  );
}