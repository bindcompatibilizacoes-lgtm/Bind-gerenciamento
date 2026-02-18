import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CurrencyInput } from "@/components/ui/currency-input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Loader2 } from "lucide-react";

const specialties = [
  { value: "architectural", label: "Arquitetônico" },
  { value: "architectural_survey", label: "Levantamento arquitetônico" },
  { value: "structural", label: "Estrutural" },
  { value: "electrical", label: "Elétrico" },
  { value: "hydrosanitary", label: "Hidrossanitário" },
  { value: "fireprotection", label: "Prevenção de incêndio" },
  { value: "lighting", label: "Luminotécnico" },
  { value: "hvac", label: "HVAC" },
  { value: "landscaping", label: "Paisagismo" },
  { value: "survey", label: "Sondagem" },
  { value: "topography", label: "Topografia" },
  { value: "foundation", label: "Fundação" },
  { value: "interiors", label: "Interiores" },
  { value: "compatibility", label: "Compatibilização" }
];

export default function ProfessionalForm({ professional, onSubmit, onCancel, isLoading }) {
  const [formData, setFormData] = useState({
    name: professional?.name || "",
    specialty: professional?.specialty || [],
    email: professional?.email || "",
    phone: professional?.phone || "",
    square_meter_rate: professional?.square_meter_rate || "",
    bank_name: professional?.bank_name || "",
    agency: professional?.agency || "",
    account: professional?.account || "",
    account_type: professional?.account_type || "",
    pix_key: professional?.pix_key || ""
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      ...formData,
      square_meter_rate: formData.square_meter_rate ? Number(formData.square_meter_rate) : null
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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

          <div className="space-y-2">
            <Label>Especialidades *</Label>
            <div className="border rounded-lg p-4 space-y-2 bg-slate-50">
              {specialties.map((s) => (
                <div key={s.value} className="flex items-center space-x-2">
                  <Checkbox
                    id={s.value}
                    checked={formData.specialty.includes(s.value)}
                    onCheckedChange={(checked) => {
                      if (checked) {
                        setFormData({ ...formData, specialty: [...formData.specialty, s.value] });
                      } else {
                        setFormData({ ...formData, specialty: formData.specialty.filter(sp => sp !== s.value) });
                      }
                    }}
                  />
                  <label
                    htmlFor={s.value}
                    className="text-sm leading-none cursor-pointer"
                  >
                    {s.label}
                  </label>
                </div>
              ))}
            </div>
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
          <Label htmlFor="square_meter_rate">Valor por m² (R$)</Label>
          <CurrencyInput
            id="square_meter_rate"
            value={formData.square_meter_rate}
            onChange={(value) => setFormData({ ...formData, square_meter_rate: value })}
            placeholder="0,00"
          />
        </div>

        <div className="pt-4 border-t">
          <h3 className="font-semibold text-slate-900 mb-4">Dados de pagamento</h3>
          
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="bank_name">Banco</Label>
                <Input
                  id="bank_name"
                  value={formData.bank_name}
                  onChange={(e) => setFormData({ ...formData, bank_name: e.target.value })}
                  placeholder="Nome do banco"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="account_type">Tipo de conta</Label>
                <Select
                  value={formData.account_type}
                  onValueChange={(value) => setFormData({ ...formData, account_type: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="corrente">Conta corrente</SelectItem>
                    <SelectItem value="poupanca">Poupança</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="agency">Agência</Label>
                <Input
                  id="agency"
                  value={formData.agency}
                  onChange={(e) => setFormData({ ...formData, agency: e.target.value })}
                  placeholder="0000"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="account">Conta</Label>
                <Input
                  id="account"
                  value={formData.account}
                  onChange={(e) => setFormData({ ...formData, account: e.target.value })}
                  placeholder="00000-0"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="pix_key">Chave PIX</Label>
              <Input
                id="pix_key"
                value={formData.pix_key}
                onChange={(e) => setFormData({ ...formData, pix_key: e.target.value })}
                placeholder="CPF, email, telefone ou chave aleatória"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="flex gap-3 justify-end pt-4 border-t">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" disabled={isLoading}>
          {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          {professional ? "Salvar alterações" : "Cadastrar profissional"}
        </Button>
      </div>
    </form>
  );
}