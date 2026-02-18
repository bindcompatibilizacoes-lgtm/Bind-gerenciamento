import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { CurrencyInput } from "@/components/ui/currency-input";

const paymentMethodOptions = [
  { value: "cash", label: "Dinheiro" },
  { value: "transfer", label: "Transferência" },
  { value: "pix", label: "PIX" },
  { value: "check", label: "Cheque" },
  { value: "card", label: "Cartão" },
  { value: "boleto", label: "Boleto" }
];

export default function PartnerCompanyPaymentForm({ payment, onSubmit, onCancel, isLoading }) {
  const [formData, setFormData] = useState(payment || {
    amount: 0,
    payment_date: new Date().toISOString().split('T')[0],
    payment_method: "transfer",
    notes: ""
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (formData.amount <= 0) {
      alert("Informe um valor válido");
      return;
    }
    // Garante que amount é um número sem problemas de conversão
    const cleanAmount = typeof formData.amount === 'number' ? formData.amount : parseFloat(formData.amount);
    onSubmit({ ...formData, amount: cleanAmount });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="amount" className="text-slate-700 font-medium">
          Valor *
        </Label>
        <CurrencyInput
          id="amount"
          value={formData.amount * 100}
          onChange={(value) => setFormData({ ...formData, amount: value / 100 })}
          placeholder="R$ 0,00"
        />
      </div>

      <div>
        <Label htmlFor="payment_date" className="text-slate-700 font-medium">
          Data do Pagamento *
        </Label>
        <Input
          id="payment_date"
          type="date"
          value={formData.payment_date}
          onChange={(e) => setFormData({ ...formData, payment_date: e.target.value })}
          required
        />
      </div>

      <div>
        <Label htmlFor="payment_method" className="text-slate-700 font-medium">
          Método de Pagamento
        </Label>
        <Select value={formData.payment_method} onValueChange={(value) => setFormData({ ...formData, payment_method: value })}>
          <SelectTrigger id="payment_method">
            <SelectValue placeholder="Selecione o método" />
          </SelectTrigger>
          <SelectContent>
            {paymentMethodOptions.map(option => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label htmlFor="notes" className="text-slate-700 font-medium">
          Observações
        </Label>
        <Textarea
          id="notes"
          value={formData.notes}
          onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
          placeholder="Adicione observações sobre o pagamento..."
          className="resize-none"
          rows={3}
        />
      </div>

      <div className="flex gap-3 justify-end pt-4">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isLoading}>
          Cancelar
        </Button>
        <Button type="submit" disabled={isLoading || formData.amount <= 0}>
          {isLoading ? "Salvando..." : "Registrar Pagamento"}
        </Button>
      </div>
    </form>
  );
}