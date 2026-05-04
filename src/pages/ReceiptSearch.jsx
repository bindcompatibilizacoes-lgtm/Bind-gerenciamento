import { useState, useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Search, FileText, Download, ArrowLeft } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { useNavigate } from "react-router-dom";

const paymentTypeLabels = {
  received_from_client: "Recebimento de Cliente",
  paid_to_professional: "Pagamento a Profissional",
  technical_registration: "Registro Técnico",
  tax_payment: "Pagamento de Imposto",
  pro_labore: "Pró-labore",
  employee_salary: "Funcionário",
  accounting: "Contabilidade",
  office_rent: "Aluguel de Sala",
  extra_expenses: "Gastos Extras",
};

const paymentMethodLabels = {
  cash: "Dinheiro",
  transfer: "Transferência",
  pix: "PIX",
  check: "Cheque",
  card: "Cartão",
  boleto: "Boleto"
};

const formatCurrency = (value) =>
  `R$ ${(value || 0).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`;

export default function ReceiptSearch() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [methodFilter, setMethodFilter] = useState("all");
  const [professionalFilter, setProfessionalFilter] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const { data: payments = [] } = useQuery({
    queryKey: ['payments'],
    queryFn: () => base44.entities.Payment.list(),
  });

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

  const getProjectName = (id) => projects.find(p => p.id === id)?.name || "—";
  const getClientName = (id) => clients.find(c => c.id === id)?.name || "—";
  const getProfName = (id) => professionals.find(p => p.id === id)?.name || "—";
  const getPartnerName = (id) => partnerCompanies.find(c => c.id === id)?.name || "—";

  const filteredPayments = useMemo(() => {
    return payments.filter(payment => {
      // Must have receipt
      if (!payment.receipt_file_url) return false;

      // Type filter
      if (typeFilter !== "all" && payment.type !== typeFilter) return false;

      // Method filter
      if (methodFilter !== "all" && payment.payment_method !== methodFilter) return false;

      // Professional filter (only for professional payments)
      if (typeFilter === "paid_to_professional" && professionalFilter !== "all" && payment.professional_id !== professionalFilter) return false;

      // Date range filter
      if (dateFrom && payment.payment_date < dateFrom) return false;
      if (dateTo && payment.payment_date > dateTo) return false;

      // Search term filter
      if (searchTerm) {
        const searchLower = searchTerm.toLowerCase();
        const projectName = getProjectName(payment.project_id).toLowerCase();
        const clientName = payment.client_id ? getClientName(payment.client_id).toLowerCase() : "";
        const profName = payment.professional_id ? getProfName(payment.professional_id).toLowerCase() : "";
        const partnerName = payment.partner_company_id ? getPartnerName(payment.partner_company_id).toLowerCase() : "";
        const notes = (payment.notes || "").toLowerCase();

        return projectName.includes(searchLower) ||
               clientName.includes(searchLower) ||
               profName.includes(searchLower) ||
               partnerName.includes(searchLower) ||
               notes.includes(searchLower);
      }

      return true;
    }).sort((a, b) => new Date(b.payment_date) - new Date(a.payment_date));
  }, [payments, typeFilter, methodFilter, professionalFilter, dateFrom, dateTo, searchTerm, projects, clients, professionals, partnerCompanies]);

  const handleDownload = (url) => {
    window.open(url, '_blank');
  };

  const getRecipientInfo = (payment) => {
    if (payment.client_id) return `Cliente: ${getClientName(payment.client_id)}`;
    if (payment.professional_id) return `Profissional: ${getProfName(payment.professional_id)}`;
    if (payment.partner_company_id) return `Empresa: ${getPartnerName(payment.partner_company_id)}`;
    return "—";
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate("/Financial")}
            className="h-9 w-9"
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Busca de Comprovantes</h1>
            <p className="text-slate-600">Encontre e acesse todos os comprovantes de pagamento</p>
          </div>
        </div>

        {/* Filters */}
        <Card className="p-6">
          <div className="space-y-4">
            <h3 className="font-semibold text-slate-900">Filtros</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label htmlFor="search">Buscar por projeto, cliente ou notas</Label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <Input
                    id="search"
                    placeholder="Digite para buscar..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-9"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="type-filter">Tipo de Pagamento</Label>
                <Select value={typeFilter} onValueChange={setTypeFilter}>
                  <SelectTrigger id="type-filter">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos os tipos</SelectItem>
                    {Object.entries(paymentTypeLabels).map(([value, label]) => (
                      <SelectItem key={value} value={value}>{label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="method-filter">Forma de Pagamento</Label>
                <Select value={methodFilter} onValueChange={setMethodFilter}>
                  <SelectTrigger id="method-filter">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos</SelectItem>
                    {Object.entries(paymentMethodLabels).map(([value, label]) => (
                      <SelectItem key={value} value={value}>{label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {typeFilter === "paid_to_professional" && (
                <div className="space-y-2">
                  <Label htmlFor="professional-filter">Profissional</Label>
                  <Select value={professionalFilter} onValueChange={setProfessionalFilter}>
                    <SelectTrigger id="professional-filter">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todos</SelectItem>
                      {professionals.map((prof) => (
                        <SelectItem key={prof.id} value={prof.id}>{prof.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="date-from">Data de</Label>
                <Input
                  id="date-from"
                  type="date"
                  value={dateFrom}
                  onChange={(e) => setDateFrom(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="date-to">Data até</Label>
                <Input
                  id="date-to"
                  type="date"
                  value={dateTo}
                  onChange={(e) => setDateTo(e.target.value)}
                />
              </div>
            </div>

            {(searchTerm || typeFilter !== "all" || methodFilter !== "all" || professionalFilter !== "all" || dateFrom || dateTo) && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearchTerm("");
                  setTypeFilter("all");
                  setMethodFilter("all");
                  setProfessionalFilter("all");
                  setDateFrom("");
                  setDateTo("");
                }}
              >
                Limpar filtros
              </Button>
            )}
          </div>
        </Card>

        {/* Results */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold text-slate-900">
              {filteredPayments.length} comprovante{filteredPayments.length !== 1 ? "s" : ""} encontrado{filteredPayments.length !== 1 ? "s" : ""}
            </h2>
          </div>

          {filteredPayments.length === 0 ? (
            <Card className="p-12 text-center">
              <FileText className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <p className="text-slate-500 text-lg">Nenhum comprovante encontrado</p>
              <p className="text-slate-400 text-sm">Ajuste os filtros e tente novamente</p>
            </Card>
          ) : (
            <div className="grid gap-4">
              {filteredPayments.map((payment) => (
                <Card key={payment.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-start">
                      {/* Tipo de Pagamento */}
                      <div>
                        <p className="text-xs text-slate-500 mb-1">Tipo de Pagamento</p>
                        <Badge variant="outline" className="inline-block">
                          {paymentTypeLabels[payment.type] || payment.type}
                        </Badge>
                      </div>

                      {/* A quem foi pago */}
                      <div>
                        <p className="text-xs text-slate-500 mb-1">A quem foi pago</p>
                        <p className="text-sm font-medium text-slate-900">{getRecipientInfo(payment)}</p>
                        {payment.project_id && (
                          <p className="text-xs text-slate-500 mt-0.5">Projeto: {getProjectName(payment.project_id)}</p>
                        )}
                      </div>

                      {/* Quando foi pago */}
                      <div>
                        <p className="text-xs text-slate-500 mb-1">Quando foi pago</p>
                        <p className="text-sm font-medium text-slate-900">
                          {format(new Date(payment.payment_date), "dd/MM/yyyy", { locale: ptBR })}
                        </p>
                      </div>

                      {/* Como foi pago */}
                      <div>
                        <p className="text-xs text-slate-500 mb-1">Como foi pago</p>
                        <div className="flex items-center justify-between">
                          <Badge variant="secondary">
                            {paymentMethodLabels[payment.payment_method] || payment.payment_method}
                          </Badge>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleDownload(payment.receipt_file_url)}
                            className="h-8 w-8 p-0"
                            title="Baixar comprovante"
                          >
                            <Download className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>

                      {/* Valor */}
                      <div>
                        <p className="text-xs text-slate-500 mb-1">Valor</p>
                        <p className="text-sm font-semibold text-slate-900">{formatCurrency(payment.amount)}</p>
                      </div>

                      {/* Observações */}
                      {payment.notes && (
                        <div className="md:col-span-2 lg:col-span-3">
                          <p className="text-xs text-slate-500 mb-1">Observações</p>
                          <p className="text-sm text-slate-700">{payment.notes}</p>
                        </div>
                      )}

                      {/* Link do comprovante */}
                      <div className="flex items-end justify-end md:col-span-1 lg:col-span-1">
                        <a
                          href={payment.receipt_file_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 text-sm text-blue-600 hover:text-blue-800 font-medium"
                        >
                          <FileText className="w-4 h-4" />
                          Ver comprovante
                        </a>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}