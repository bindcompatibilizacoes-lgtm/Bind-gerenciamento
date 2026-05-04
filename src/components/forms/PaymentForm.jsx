import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CurrencyInput } from "@/components/ui/currency-input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";

const paymentTypes = [
  { value: "received_from_client", label: "Recebimento de Cliente" },
  { value: "paid_to_professional", label: "Pagamento a Profissional" },
  { value: "technical_registration", label: "Pagamento de Registro Técnico" },
  { value: "tax_payment", label: "Pagamento de Imposto" },
  { value: "pro_labore", label: "Pagamento de Pró-labore" },
  { value: "employee_salary", label: "Pagamento de Funcionário" },
  { value: "accounting", label: "Pagamento de Contabilidade" },
  { value: "office_rent", label: "Pagamento de Aluguel de Sala" },
  { value: "extra_expenses", label: "Pagamento de Gastos Extras" },
];

const disciplineOptions = [
  { value: "arquitetura", label: "Arquitetura" },
  { value: "eletrico", label: "Elétrico" },
  { value: "hidrossanitario", label: "Hidrossanitário" },
  { value: "estrutural", label: "Estrutural" },
  { value: "ar_condicionado", label: "Ar Condicionado" },
  { value: "incendio", label: "Incêndio" },
  { value: "interiores", label: "Interiores" },
  { value: "paisagismo", label: "Paisagismo" },
  { value: "outros", label: "Outros" },
];

const paymentMethods = [
  { value: "cash", label: "Dinheiro" },
  { value: "transfer", label: "Transferência" },
  { value: "pix", label: "PIX" },
  { value: "check", label: "Cheque" },
  { value: "card", label: "Cartão" },
  { value: "boleto", label: "Boleto" }
];

export default function PaymentForm({ payment, onSubmit, onCancel, isLoading }) {
  const [formData, setFormData] = useState({
    type: payment?.type || "",
    project_id: payment?.project_id || "",
    client_id: payment?.client_id || "",
    professional_id: payment?.professional_id || "",
    partner_company_id: payment?.partner_company_id || "",
    amount: payment?.amount || "",
    payment_date: payment?.payment_date || new Date().toISOString().split('T')[0],
    payment_method: payment?.payment_method || "",
    receipt_file_url: payment?.receipt_file_url || "",
    notes: payment?.notes || "",
    disciplines: payment?.disciplines || []
  });

  const [isPartnerPayment, setIsPartnerPayment] = useState(!!payment?.partner_company_id);
  const [uploadingFile, setUploadingFile] = useState(false);

  const toggleDiscipline = (value) => {
    setFormData(prev => ({
      ...prev,
      disciplines: prev.disciplines.includes(value)
        ? prev.disciplines.filter(d => d !== value)
        : [...prev.disciplines, value]
    }));
  };

  const { data: projects = [] } = useQuery({
    queryKey: ['projects'],
    queryFn: () => base44.entities.Project.list(),
  });

  const { data: clients = [] } = useQuery({
    queryKey: ['clients'],
    queryFn: () => base44.entities.Client.list(),
  });

  const { data: professionals = [] } = useQuery({
    queryKey: ['professionals'],
    queryFn: () => base44.entities.Professional.list(),
  });

  const { data: partnerCompanies = [] } = useQuery({
    queryKey: ['partnerCompanies'],
    queryFn: () => base44.entities.PartnerCompany.list(),
  });

  // Update client_id when project is selected
  useEffect(() => {
    if (formData.project_id) {
      const selectedProject = projects.find(p => p.id === formData.project_id);
      if (selectedProject) {
        setFormData(prev => ({ ...prev, client_id: selectedProject.client_id }));
      }
    }
  }, [formData.project_id, projects]);

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingFile(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setFormData({ ...formData, receipt_file_url: file_url });
    } catch (error) {
      console.error("Erro ao fazer upload:", error);
    } finally {
      setUploadingFile(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      ...formData,
      amount: formData.amount ? Number(formData.amount) : null
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="type">Tipo de pagamento *</Label>
          <Select
            value={formData.type}
            onValueChange={(value) => setFormData({ ...formData, type: value })}
            required
          >
            <SelectTrigger>
              <SelectValue placeholder="Selecione o tipo" />
            </SelectTrigger>
            <SelectContent>
              {paymentTypes.map((t) => (
                <SelectItem key={t.value} value={t.value}>
                  {t.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {!["tax_payment", "pro_labore", "employee_salary", "accounting", "office_rent", "extra_expenses"].includes(formData.type) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="project_id">Projeto</Label>
            <Select
              value={formData.project_id}
              onValueChange={(value) => setFormData({ ...formData, project_id: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione (opcional)" />
              </SelectTrigger>
              <SelectContent>
                {projects.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="client_id">Cliente</Label>
            <Select
              value={formData.client_id}
              onValueChange={(value) => setFormData({ ...formData, client_id: value })}
              disabled={!!formData.project_id}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione (opcional)" />
              </SelectTrigger>
              <SelectContent>
                {clients.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="amount">Valor (R$) *</Label>
            <CurrencyInput
              id="amount"
              value={formData.amount}
              onChange={(value) => setFormData({ ...formData, amount: value })}
              placeholder="0,00"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="payment_date">Data *</Label>
            <Input
              id="payment_date"
              type="date"
              value={formData.payment_date}
              onChange={(e) => setFormData({ ...formData, payment_date: e.target.value })}
              required
            />
          </div>
        </div>

        {formData.type === "received_from_client" && (
          <div className="space-y-3 p-4 bg-slate-50 rounded-lg">
            <div className="flex items-center space-x-2">
              <Checkbox 
                id="isPartner" 
                checked={isPartnerPayment}
                onCheckedChange={(checked) => {
                  setIsPartnerPayment(checked);
                  if (!checked) {
                    setFormData({ ...formData, partner_company_id: "" });
                  }
                }}
              />
              <Label htmlFor="isPartner" className="text-sm font-medium cursor-pointer">
                Recebimento de empresa parceira
              </Label>
            </div>
            
            {isPartnerPayment && (
              <div className="space-y-2">
                <Label htmlFor="partner_company_id">Empresa Parceira *</Label>
                <Select
                  value={formData.partner_company_id}
                  onValueChange={(value) => setFormData({ ...formData, partner_company_id: value })}
                  required={isPartnerPayment}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione a empresa" />
                  </SelectTrigger>
                  <SelectContent>
                    {partnerCompanies.map((company) => (
                      <SelectItem key={company.id} value={company.id}>
                        {company.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-slate-600 mt-2">
                  O pagamento será distribuído automaticamente entre todos os projetos desta empresa.
                </p>
              </div>
            )}
          </div>
        )}

        {formData.type === "technical_registration" && (
          <div className="space-y-2 p-4 bg-slate-50 rounded-lg">
            <Label>Disciplinas do registro técnico *</Label>
            <div className="grid grid-cols-2 gap-2 mt-1">
              {disciplineOptions.map((d) => (
                <div key={d.value} className="flex items-center space-x-2">
                  <Checkbox
                    id={`disc-${d.value}`}
                    checked={formData.disciplines.includes(d.value)}
                    onCheckedChange={() => toggleDiscipline(d.value)}
                  />
                  <Label htmlFor={`disc-${d.value}`} className="text-sm font-normal cursor-pointer">
                    {d.label}
                  </Label>
                </div>
              ))}
            </div>
            <div className="space-y-2 mt-3">
              <Label htmlFor="receipt-tech">Comprovante de pagamento</Label>
              <div className="flex items-center gap-3">
                <Input
                  id="receipt-tech"
                  type="file"
                  accept="image/*,.pdf"
                  onChange={handleFileUpload}
                  disabled={uploadingFile}
                  className="flex-1"
                />
                {uploadingFile && <Loader2 className="w-4 h-4 animate-spin text-slate-500" />}
              </div>
              {formData.receipt_file_url && (
                <a href={formData.receipt_file_url} target="_blank" rel="noopener noreferrer"
                  className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1">
                  Ver comprovante anexado
                </a>
              )}
            </div>
          </div>
        )}

        {formData.type === "tax_payment" && (
          <div className="space-y-2 p-4 bg-slate-50 rounded-lg">
            <Label htmlFor="receipt-tax">Comprovante de pagamento</Label>
            <div className="flex items-center gap-3">
              <Input
                id="receipt-tax"
                type="file"
                accept="image/*,.pdf"
                onChange={handleFileUpload}
                disabled={uploadingFile}
                className="flex-1"
              />
              {uploadingFile && <Loader2 className="w-4 h-4 animate-spin text-slate-500" />}
            </div>
            {formData.receipt_file_url && (
              <a href={formData.receipt_file_url} target="_blank" rel="noopener noreferrer"
                className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1">
                Ver comprovante anexado
              </a>
            )}
          </div>
        )}

        {formData.type === "pro_labore" && (
          <div className="space-y-2 p-4 bg-slate-50 rounded-lg">
            <Label htmlFor="receipt-prolabore">Comprovante de pagamento</Label>
            <div className="flex items-center gap-3">
              <Input
                id="receipt-prolabore"
                type="file"
                accept="image/*,.pdf"
                onChange={handleFileUpload}
                disabled={uploadingFile}
                className="flex-1"
              />
              {uploadingFile && <Loader2 className="w-4 h-4 animate-spin text-slate-500" />}
            </div>
            {formData.receipt_file_url && (
              <a href={formData.receipt_file_url} target="_blank" rel="noopener noreferrer"
                className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1">
                Ver comprovante anexado
              </a>
            )}
          </div>
        )}

        {formData.type === "employee_salary" && (
          <div className="space-y-2 p-4 bg-slate-50 rounded-lg">
            <Label htmlFor="receipt-employee">Comprovante de pagamento</Label>
            <div className="flex items-center gap-3">
              <Input
                id="receipt-employee"
                type="file"
                accept="image/*,.pdf"
                onChange={handleFileUpload}
                disabled={uploadingFile}
                className="flex-1"
              />
              {uploadingFile && <Loader2 className="w-4 h-4 animate-spin text-slate-500" />}
            </div>
            {formData.receipt_file_url && (
              <a href={formData.receipt_file_url} target="_blank" rel="noopener noreferrer"
                className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1">
                Ver comprovante anexado
              </a>
            )}
          </div>
        )}

        {formData.type === "accounting" && (
          <div className="space-y-2 p-4 bg-slate-50 rounded-lg">
            <Label htmlFor="receipt-accounting">Comprovante de pagamento</Label>
            <div className="flex items-center gap-3">
              <Input
                id="receipt-accounting"
                type="file"
                accept="image/*,.pdf"
                onChange={handleFileUpload}
                disabled={uploadingFile}
                className="flex-1"
              />
              {uploadingFile && <Loader2 className="w-4 h-4 animate-spin text-slate-500" />}
            </div>
            {formData.receipt_file_url && (
              <a href={formData.receipt_file_url} target="_blank" rel="noopener noreferrer"
                className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1">
                Ver comprovante anexado
              </a>
            )}
          </div>
        )}

        {formData.type === "office_rent" && (
          <div className="space-y-2 p-4 bg-slate-50 rounded-lg">
            <Label htmlFor="receipt-rent">Comprovante de pagamento</Label>
            <div className="flex items-center gap-3">
              <Input
                id="receipt-rent"
                type="file"
                accept="image/*,.pdf"
                onChange={handleFileUpload}
                disabled={uploadingFile}
                className="flex-1"
              />
              {uploadingFile && <Loader2 className="w-4 h-4 animate-spin text-slate-500" />}
            </div>
            {formData.receipt_file_url && (
              <a href={formData.receipt_file_url} target="_blank" rel="noopener noreferrer"
                className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1">
                Ver comprovante anexado
              </a>
            )}
          </div>
        )}

        {formData.type === "extra_expenses" && (
          <div className="space-y-2 p-4 bg-slate-50 rounded-lg">
            <Label htmlFor="receipt-extra">Comprovante de pagamento</Label>
            <div className="flex items-center gap-3">
              <Input
                id="receipt-extra"
                type="file"
                accept="image/*,.pdf"
                onChange={handleFileUpload}
                disabled={uploadingFile}
                className="flex-1"
              />
              {uploadingFile && <Loader2 className="w-4 h-4 animate-spin text-slate-500" />}
            </div>
            {formData.receipt_file_url && (
              <a href={formData.receipt_file_url} target="_blank" rel="noopener noreferrer"
                className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1">
                Ver comprovante anexado
              </a>
            )}
          </div>
        )}

        {formData.type === "paid_to_professional" && (
          <>
            <div className="space-y-2">
              <Label htmlFor="professional_id">Profissional</Label>
              <Select
                value={formData.professional_id}
                onValueChange={(value) => setFormData({ ...formData, professional_id: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione (opcional)" />
                </SelectTrigger>
                <SelectContent>
                  {professionals.map((prof) => (
                    <SelectItem key={prof.id} value={prof.id}>
                      {prof.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="receipt">Comprovante de pagamento</Label>
              <div className="flex items-center gap-3">
                <Input
                  id="receipt"
                  type="file"
                  accept="image/*,.pdf"
                  onChange={handleFileUpload}
                  disabled={uploadingFile}
                  className="flex-1"
                />
                {uploadingFile && <Loader2 className="w-4 h-4 animate-spin text-slate-500" />}
              </div>
              {formData.receipt_file_url && (
                <a 
                  href={formData.receipt_file_url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  Ver comprovante anexado
                </a>
              )}
            </div>
          </>
        )}

        <div className="space-y-2">
          <Label htmlFor="payment_method">Forma de pagamento *</Label>
          <Select
            value={formData.payment_method}
            onValueChange={(value) => setFormData({ ...formData, payment_method: value })}
            required
          >
            <SelectTrigger>
              <SelectValue placeholder="Selecione" />
            </SelectTrigger>
            <SelectContent>
              {paymentMethods.map((m) => (
                <SelectItem key={m.value} value={m.value}>
                  {m.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="notes">Observações</Label>
          <Textarea
            id="notes"
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            placeholder="Observações sobre o pagamento..."
            rows={3}
          />
        </div>
      </div>

      <div className="flex gap-3 justify-end pt-4 border-t">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" disabled={isLoading}>
          {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          {payment ? "Salvar alterações" : "Registrar pagamento"}
        </Button>
      </div>
    </form>
  );
}