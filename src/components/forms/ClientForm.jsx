import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Loader2 } from "lucide-react";

export default function ClientForm({ client, onSubmit, onCancel, isLoading }) {
  const [formData, setFormData] = useState({
    client_code: client?.client_code || "",
    name: client?.name || "",
    cpf: client?.cpf || "",
    email: client?.email || "",
    phone: client?.phone || "",
    address: client?.address || "",
    construction_address: client?.construction_address || "",
    payment_due_day: client?.payment_due_day || "",
    notes: client?.notes || ""
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      ...formData,
      payment_due_day: formData.payment_due_day ? Number(formData.payment_due_day) : null
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="client_code">Código do cliente (ID do projeto)</Label>
          <Input
            id="client_code"
            value={formData.client_code}
            onChange={(e) => setFormData({ ...formData, client_code: e.target.value })}
            placeholder="Ex: 001, 002, etc."
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="name">Nome completo *</Label>
          <Input
            id="name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="Nome completo do cliente"
            required
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
            <Label htmlFor="payment_due_day">Melhor dia para vencimento</Label>
            <Input
              id="payment_due_day"
              type="number"
              min="1"
              max="31"
              value={formData.payment_due_day}
              onChange={(e) => setFormData({ ...formData, payment_due_day: e.target.value })}
              placeholder="Ex: 10"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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

        <div className="space-y-2">
          <Label htmlFor="address">Endereço atual</Label>
          <Input
            id="address"
            value={formData.address}
            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
            placeholder="Endereço completo"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="construction_address">Endereço de obra</Label>
          <Input
            id="construction_address"
            value={formData.construction_address}
            onChange={(e) => setFormData({ ...formData, construction_address: e.target.value })}
            placeholder="Endereço da obra"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="notes">Observações</Label>
          <Textarea
            id="notes"
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            placeholder="Observações sobre o cliente..."
            rows={3}
          />
        </div>
      </div>

      <div className="flex gap-3 justify-end pt-4 border-t">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" disabled={isLoading}>
          {isLoading && <Loader2 className="w-4 h-4 mr-2" style={{ animation: 'spin 1s linear infinite' }} />}
          {client ? "Salvar alterações" : "Cadastrar cliente"}
        </Button>
      </div>
    </form>
  );
}