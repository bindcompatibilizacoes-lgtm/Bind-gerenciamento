import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Plus, ArrowLeft, DollarSign, Calendar, CheckCircle2, Building2 } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { createPageUrl } from "@/utils";
import { Link } from "react-router-dom";
import PartnerCompanyPaymentForm from "@/components/forms/PartnerCompanyPaymentForm";

const paymentMethodLabels = {
  cash: "Dinheiro",
  transfer: "Transferência",
  pix: "PIX",
  check: "Cheque",
  card: "Cartão",
  boleto: "Boleto"
};

export default function PartnerCompanyPayments() {
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState(null);
  const queryClient = useQueryClient();

  const { data: companies = [] } = useQuery({
    queryKey: ['partnerCompanies'],
    queryFn: () => base44.entities.PartnerCompany.list()
  });

  const { data: projects = [] } = useQuery({
    queryKey: ['projects'],
    queryFn: () => base44.entities.Project.list()
  });

  const { data: companyPayments = [] } = useQuery({
    queryKey: ['partnerCompanyPayments'],
    queryFn: () => base44.entities.PartnerCompanyPayment.list('-payment_date')
  });

  const createPaymentMutation = useMutation({
    mutationFn: async (paymentData) => {
      const payment = await base44.entities.PartnerCompanyPayment.create(paymentData);
      
      // Distribuir o pagamento igualmente entre todos os projetos vinculados
      const linkedProjects = projects.filter(p => p.partner_company_id === paymentData.partner_company_id);
      
      if (linkedProjects.length > 0) {
        const amountPerProject = paymentData.amount / linkedProjects.length;
        
        // Criar registros de pagamento para cada projeto
        await Promise.all(linkedProjects.map(project => 
          base44.entities.Payment.create({
            type: "received_from_client",
            project_id: project.id,
            client_id: project.client_id,
            partner_company_id: paymentData.partner_company_id,
            amount: amountPerProject,
            payment_date: paymentData.payment_date,
            payment_method: paymentData.payment_method,
            notes: `Pagamento empresa parceira - ${paymentData.notes || ""}`
          })
        ));
      }
      
      return payment;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['partnerCompanyPayments'] });
      queryClient.invalidateQueries({ queryKey: ['payments'] });
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      setShowPaymentForm(false);
      setSelectedCompany(null);
    }
  });

  const formatCurrency = (value) => {
    return `R$ ${value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`;
  };

  const getCompanyProjects = (companyId) => {
    return projects.filter(p => p.partner_company_id === companyId);
  };

  const getCompanyPayments = (companyId) => {
    return companyPayments.filter(p => p.partner_company_id === companyId);
  };

  const getTotalPaid = (companyId) => {
    return getCompanyPayments(companyId).reduce((sum, p) => sum + (p.amount || 0), 0);
  };

  const getExpectedAnnualPayment = (company) => {
    return company.monthly_payment ? company.monthly_payment * 12 : 0;
  };

  const getTotalExpected = () => {
    return companies.reduce((sum, c) => sum + getExpectedAnnualPayment(c), 0);
  };

  const getTotalReceived = () => {
    return companyPayments.reduce((sum, p) => sum + (p.amount || 0), 0);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <Link to={createPageUrl('Financial')}>
            <Button variant="ghost" size="icon">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div className="flex-1">
            <h1 className="text-2xl font-semibold text-slate-900">Pagamentos de Empresas Parceiras</h1>
            <p className="text-slate-500 mt-1">Gerencie os pagamentos recebidos das empresas parceiras</p>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">Total Esperado (Anual)</CardTitle>
              <Calendar className="w-5 h-5 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">
                {formatCurrency(getTotalExpected())}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">Total Recebido</CardTitle>
              <CheckCircle2 className="w-5 h-5 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {formatCurrency(getTotalReceived())}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">A Receber</CardTitle>
              <DollarSign className="w-5 h-5 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">
                {formatCurrency(getTotalExpected() - getTotalReceived())}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Companies Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {companies.map(company => {
            const companyProjects = getCompanyProjects(company.id);
            const payments = getCompanyPayments(company.id);
            const totalPaid = getTotalPaid(company.id);
            const expectedAnnual = getExpectedAnnualPayment(company);
            const remaining = expectedAnnual - totalPaid;

            return (
              <Card key={company.id} className="border-0 shadow-sm">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center">
                        <Building2 className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">{company.name}</CardTitle>
                        <p className="text-sm text-slate-500">{companyProjects.length} projetos vinculados</p>
                      </div>
                    </div>
                    <Button 
                      size="sm"
                      onClick={() => {
                        setSelectedCompany(company);
                        setShowPaymentForm(true);
                      }}
                    >
                      <Plus className="w-4 h-4 mr-1" />
                      Pagamento
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Financial Summary */}
                  <div className="grid grid-cols-3 gap-3">
                    <div className="bg-blue-50 p-3 rounded-lg">
                      <p className="text-xs text-blue-600 mb-1">Mensal</p>
                      <p className="text-sm font-bold text-blue-900">
                        {formatCurrency(company.monthly_payment || 0)}
                      </p>
                    </div>
                    <div className="bg-green-50 p-3 rounded-lg">
                      <p className="text-xs text-green-600 mb-1">Recebido</p>
                      <p className="text-sm font-bold text-green-900">
                        {formatCurrency(totalPaid)}
                      </p>
                    </div>
                    <div className="bg-orange-50 p-3 rounded-lg">
                      <p className="text-xs text-orange-600 mb-1">A Receber</p>
                      <p className="text-sm font-bold text-orange-900">
                        {formatCurrency(remaining > 0 ? remaining : 0)}
                      </p>
                    </div>
                  </div>

                  {/* Recent Payments */}
                  {payments.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold text-slate-600 mb-2">Últimos Pagamentos</p>
                      <div className="space-y-2">
                        {payments.slice(0, 3).map(payment => (
                          <div key={payment.id} className="flex items-center justify-between p-2 bg-slate-50 rounded">
                            <div className="flex items-center gap-2">
                              <CheckCircle2 className="w-3 h-3 text-green-600" />
                              <span className="text-xs text-slate-600">
                                {format(new Date(payment.payment_date), 'dd/MM/yyyy', { locale: ptBR })}
                              </span>
                              <Badge variant="outline" className="text-xs">
                                {paymentMethodLabels[payment.payment_method]}
                              </Badge>
                            </div>
                            <span className="text-xs font-semibold text-green-600">
                              {formatCurrency(payment.amount)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Linked Projects */}
                  {companyProjects.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold text-slate-600 mb-2">Projetos Vinculados</p>
                      <div className="flex flex-wrap gap-2">
                        {companyProjects.map(project => (
                          <Badge key={project.id} variant="outline" className="text-xs">
                            {project.name}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* All Payments History */}
        <Card>
          <CardHeader>
            <CardTitle>Histórico Completo de Pagamentos</CardTitle>
          </CardHeader>
          <CardContent>
            {companyPayments.length === 0 ? (
              <div className="text-center py-12">
                <DollarSign className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <p className="text-slate-500">Nenhum pagamento registrado</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Data</TableHead>
                      <TableHead>Empresa</TableHead>
                      <TableHead>Valor</TableHead>
                      <TableHead>Método</TableHead>
                      <TableHead>Projetos Impactados</TableHead>
                      <TableHead>Observações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {companyPayments.map(payment => {
                      const company = companies.find(c => c.id === payment.partner_company_id);
                      const linkedProjects = getCompanyProjects(payment.partner_company_id);
                      
                      return (
                        <TableRow key={payment.id}>
                          <TableCell>
                            {format(new Date(payment.payment_date), 'dd/MM/yyyy', { locale: ptBR })}
                          </TableCell>
                          <TableCell className="font-medium">{company?.name || "—"}</TableCell>
                          <TableCell className="font-semibold text-green-600">
                            {formatCurrency(payment.amount)}
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">
                              {paymentMethodLabels[payment.payment_method]}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-wrap gap-1">
                              {linkedProjects.map(project => (
                                <Badge key={project.id} variant="outline" className="text-xs">
                                  {project.name}
                                </Badge>
                              ))}
                            </div>
                          </TableCell>
                          <TableCell className="text-sm text-slate-600">
                            {payment.notes || "—"}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Payment Form Dialog */}
        <Dialog open={showPaymentForm} onOpenChange={setShowPaymentForm}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Registrar Pagamento - {selectedCompany?.name}</DialogTitle>
            </DialogHeader>
            {selectedCompany && (
              <div className="mb-4 p-3 bg-blue-50 rounded-lg">
                <p className="text-sm text-blue-800">
                  Este pagamento será distribuído igualmente entre os{" "}
                  <strong>{getCompanyProjects(selectedCompany.id).length} projetos</strong> vinculados a esta empresa.
                </p>
              </div>
            )}
            <PartnerCompanyPaymentForm
              onSubmit={(data) => createPaymentMutation.mutate({
                ...data,
                partner_company_id: selectedCompany.id
              })}
              onCancel={() => {
                setShowPaymentForm(false);
                setSelectedCompany(null);
              }}
              isLoading={createPaymentMutation.isPending}
            />
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}