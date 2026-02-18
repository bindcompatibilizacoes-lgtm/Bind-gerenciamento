import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { CurrencyInput } from "@/components/ui/currency-input";

export default function PartnerCompanyPaymentForm({ payment, onSubmit, onCancel, isLoading }) {
  const [formData, setFormData] = useState({
    payment_date: "",
    amount: 0,
    payment_method: "pix",
    notes: ""
  });

  useEffect(() => {
    if (payment) {
      setFormData({
        payment_date: payment.payment_date || "",
        amount: payment.amount || 0,
        payment_method: payment.payment_method || "pix",
        notes: payment.notes || ""
      });
    }
  }, [payment]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="payment_date">Data do Pagamento *</Label>
        <Input
          id="payment_date"
          type="date"
          value={formData.payment_date}
          onChange={(e) => setFormData({ ...formData, payment_date: e.target.value })}
          required
        />
      </div>

      <div>
        <Label htmlFor="amount">Valor *</Label>
        <CurrencyInput
          id="amount"
          value={formData.amount}
          onChange={(value) => setFormData({ ...formData, amount: value })}
          required
        />
      </div>

      <div>
        <Label htmlFor="payment_method">Método de Pagamento *</Label>
        <Select
          value={formData.payment_method}
          onValueChange={(value) => setFormData({ ...formData, payment_method: value })}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="pix">PIX</SelectItem>
            <SelectItem value="transfer">Transferência</SelectItem>
            <SelectItem value="cash">Dinheiro</SelectItem>
            <SelectItem value="check">Cheque</SelectItem>
            <SelectItem value="card">Cartão</SelectItem>
            <SelectItem value="boleto">Boleto</SelectItem>
          </SelectContent>
        </Select>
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

      <div className="flex justify-end gap-3 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" disabled={isLoading}>
          {isLoading ? "Salvando..." : payment ? "Atualizar" : "Registrar Pagamento"}
        </Button>
      </div>
    </form>
  );
}