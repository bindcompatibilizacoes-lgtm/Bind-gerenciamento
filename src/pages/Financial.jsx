import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Pencil, Trash2, ArrowDownCircle, ArrowUpCircle, DollarSign, ChevronRight, FileText, Download, Calendar, TrendingUp, Wallet, CheckCircle2 } from "lucide-react";
import { createPageUrl } from "@/utils";
import PaymentForm from "../components/forms/PaymentForm";
import MonthlyExpenseForm from "../components/forms/MonthlyExpenseForm";
import ExpensePaymentForm from "../components/forms/ExpensePaymentForm";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import SortSelect from "@/components/ui/sort-select";
import React from "react";

const paymentMethodLabels = {
  cash: "Dinheiro",
  transfer: "Transferência",
  pix: "PIX",
  check: "Cheque",
  card: "Cartão",
  boleto: "Boleto"
};

export default function FinancialPage() {
  const [showPaymentDialog, setShowPaymentDialog] = useState(false);
  const [editingPayment, setEditingPayment] = useState(null);
  const [deletingPayment, setDeletingPayment] = useState(null);
  const [selectedClient, setSelectedClient] = useState(null);
  const [selectedProfessional, setSelectedProfessional] = useState(null);
  const [showExpenseDialog, setShowExpenseDialog] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);
  const [deletingExpense, setDeletingExpense] = useState(null);
  const [showExpensePaymentDialog, setShowExpensePaymentDialog] = useState(false);
  const [editingExpensePayment, setEditingExpensePayment] = useState(null);
  const [deletingExpensePayment, setDeletingExpensePayment] = useState(null);
  const [showDistributionDialog, setShowDistributionDialog] = useState(false);
  const [deletingDistribution, setDeletingDistribution] = useState(null);

  const queryClient = useQueryClient();

  const { data: payments = [] } = useQuery({
    queryKey: ['payments'],
    queryFn: () => base44.entities.Payment.list('-payment_date'),
  });

  const { data: projects = [] } = useQuery({
    queryKey: ['projects'],
    queryFn: () => base44.entities.Project.list(),
  });

  const [clientSortBy, setClientSortBy] = useState("-client_code");

  const { data: clients = [] } = useQuery({
    queryKey: ['clients', clientSortBy],
    queryFn: () => base44.entities.Client.list(clientSortBy),
  });

  const { data: professionals = [] } = useQuery({
    queryKey: ['professionals'],
    queryFn: () => base44.entities.Professional.list('-name'),
  });

  const { data: partnerCompanies = [] } = useQuery({
    queryKey: ['partnerCompanies'],
    queryFn: () => base44.entities.PartnerCompany.list(),
  });

  const { data: monthlyExpenses = [] } = useQuery({
    queryKey: ['monthlyExpenses'],
    queryFn: () => base44.entities.MonthlyExpense.list('-created_date'),
  });

  const { data: expensePayments = [] } = useQuery({
    queryKey: ['expensePayments'],
    queryFn: () => base44.entities.MonthlyExpensePayment.list('-payment_date'),
  });

  const { data: distributions = [] } = useQuery({
    queryKey: ['profitDistributions'],
    queryFn: () => base44.entities.ProfitDistribution.list('-distribution_date'),
  });

  const { data: employees = [] } = useQuery({
    queryKey: ['employees'],
    queryFn: () => base44.entities.Employee.list(),
  });

  const { data: partnersList = [] } = useQuery({
    queryKey: ['partners'],
    queryFn: () => base44.entities.Partner.list(),
  });

  const { data: partnerCompanyPayments = [] } = useQuery({
    queryKey: ['partnerCompanyPayments'],
    queryFn: () => base44.entities.PartnerCompanyPayment.list('-payment_date'),
  });

  const createPaymentMutation = useMutation({
    mutationFn: (paymentData) => base44.entities.Payment.create(paymentData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payments'] });
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      setShowPaymentDialog(false);
      setEditingPayment(null);
    },
  });

  const updatePaymentMutation = useMutation({
    mutationFn: ({ id, paymentData }) => base44.entities.Payment.update(id, paymentData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payments'] });
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      setShowPaymentDialog(false);
      setEditingPayment(null);
    },
  });

  const deletePaymentMutation = useMutation({
    mutationFn: (id) => base44.entities.Payment.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payments'] });
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      setDeletingPayment(null);
    },
  });

  const createExpenseMutation = useMutation({
    mutationFn: (data) => base44.entities.MonthlyExpense.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['monthlyExpenses'] });
      setShowExpenseDialog(false);
      setEditingExpense(null);
    },
  });

  const updateExpenseMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.MonthlyExpense.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['monthlyExpenses'] });
      setShowExpenseDialog(false);
      setEditingExpense(null);
    },
  });

  const deleteExpenseMutation = useMutation({
    mutationFn: (id) => base44.entities.MonthlyExpense.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['monthlyExpenses'] });
      setDeletingExpense(null);
    },
  });

  const createExpensePaymentMutation = useMutation({
    mutationFn: (data) => base44.entities.MonthlyExpensePayment.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['expensePayments'] });
      setShowExpensePaymentDialog(false);
      setEditingExpensePayment(null);
    },
  });

  const updateExpensePaymentMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.MonthlyExpensePayment.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['expensePayments'] });
      setShowExpensePaymentDialog(false);
      setEditingExpensePayment(null);
    },
  });



  const createDistributionMutation = useMutation({
    mutationFn: (data) => base44.entities.ProfitDistribution.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profitDistributions'] });
      setShowDistributionDialog(false);
    },
  });

  const deleteDistributionMutation = useMutation({
    mutationFn: (id) => base44.entities.ProfitDistribution.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profitDistributions'] });
      setDeletingDistribution(null);
    },
  });

  const handleSubmitPayment = (paymentData) => {
    if (editingPayment) {
      updatePaymentMutation.mutate({ id: editingPayment.id, paymentData });
    } else {
      createPaymentMutation.mutate(paymentData);
    }
  };

  const getProjectName = (projectId) => {
    const project = projects.find(p => p.id === projectId);
    return project?.name || "-";
  };

  const getClientName = (clientId) => {
    const client = clients.find(c => c.id === clientId);
    return client?.name || "-";
  };

  const getClientCode = (clientId) => {
    const client = clients.find(c => c.id === clientId);
    return client?.client_code || "";
  };

  const getProfessionalName = (professionalId) => {
    const professional = professionals.find(p => p.id === professionalId);
    return professional?.name || "-";
  };

  const getPartnerCompanyName = (partnerCompanyId) => {
    const company = partnerCompanies.find(c => c.id === partnerCompanyId);
    return company?.name || null;
  };

  const getEmployeeName = (employeeId) => {
    const employee = employees.find(e => e.id === employeeId);
    return employee?.name || "-";
  };

  const getPartnerName = (partnerId) => {
    const partner = partnersList.find(p => p.id === partnerId);
    return partner?.name || "-";
  };

  const totalReceived = payments
    .filter(p => p.type === "received_from_client")
    .reduce((sum, p) => sum + (p.amount || 0), 0);
  
  const totalPaid = payments
    .filter(p => p.type === "paid_to_professional")
    .reduce((sum, p) => sum + (p.amount || 0), 0);
  
  const totalMonthlyExpenses = monthlyExpenses
    .filter(e => e.is_active)
    .reduce((sum, e) => sum + (e.amount || 0), 0);

  const totalDistributed = distributions
    .reduce((sum, d) => sum + (d.profit_distribution || 0) + (d.cash_reserve || 0) + (d.investment_reserve || 0), 0);
  
  const balance = totalReceived - totalPaid - totalMonthlyExpenses - totalDistributed;

  const formatCurrency = (value) => {
    return `R$ ${value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`;
  };

  // Pagamentos por profissional
  const professionalPayments = professionals.map(prof => {
    const profPayments = payments.filter(p => 
      p.type === "paid_to_professional" && p.professional_id === prof.id
    );
    const total = profPayments.reduce((sum, p) => sum + (p.amount || 0), 0);
    return { professional: prof, payments: profPayments, total };
  }).filter(p => p.total > 0);

  const expenseTypeLabels = {
    employee: "Funcionário",
    management_company: "Empresa de Administração",
    rent: "Aluguel",
    pro_labore: "Pró-labore"
  };

  const handleSubmitExpensePayment = (data) => {
    const { selectedExpenses, ...paymentData } = data;
    const activeExpenses = monthlyExpenses.filter(e => e.is_active);
    
    // Criar um registro para cada gasto selecionado
    const paymentsToCreate = activeExpenses
      .filter(expense => selectedExpenses.includes(expense.id))
      .map(expense => ({
        monthly_expense_id: expense.id,
        payment_date: paymentData.payment_date,
        month: paymentData.month,
        amount: expense.amount,
        payment_method: paymentData.payment_method,
        notes: paymentData.notes
      }));

    // Criar múltiplos registros em paralelo
    Promise.all(paymentsToCreate.map(payment => 
      base44.entities.MonthlyExpensePayment.create(payment)
    )).then(() => {
      queryClient.invalidateQueries({ queryKey: ['expensePayments'] });
      setShowExpensePaymentDialog(false);
    });
  };

  const handleCalculateDistribution = () => {
    const profitShare = balance * 0.5;
    const partner1 = profitShare / 2;
    const partner2 = profitShare / 2;
    const cashReserve = balance * 0.3;
    const investmentReserve = balance * 0.2;

    createDistributionMutation.mutate({
      distribution_date: new Date().toISOString().split('T')[0],
      available_balance: balance,
      profit_distribution: profitShare,
      partner1_amount: partner1,
      partner2_amount: partner2,
      cash_reserve: cashReserve,
      investment_reserve: investmentReserve
    });
  };

  // Cálculo de empresas parceiras com débitos
  const partnerCompaniesWithDebt = partnerCompanies.map(company => {
    const linkedProjects = projects.filter(p => p.partner_company_id === company.id);
    const totalReceived = linkedProjects.reduce((sum, p) => sum + (p.received_from_client || 0), 0);
    const totalPaid = partnerCompanyPayments
      .filter(p => p.partner_company_id === company.id)
      .reduce((sum, p) => sum + (p.amount || 0), 0);
    const amountOwed = Math.max(0, totalReceived - totalPaid);
    
    return { 
      company, 
      linkedProjects, 
      totalReceived, 
      totalPaid, 
      amountOwed 
    };
  }).filter(p => p.amountOwed > 0 || p.totalPaid > 0);

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
         <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
           <div>
             <h1 className="text-3xl font-bold text-slate-900">Financeiro</h1>
             <p className="text-slate-500 mt-1">Gestão de transações, despesas e distribuição de lucros</p>
           </div>
         </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">
                Recebido
              </CardTitle>
              <ArrowDownCircle className="w-5 h-5 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {formatCurrency(totalReceived)}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">
                Pago
              </CardTitle>
              <ArrowUpCircle className="w-5 h-5 text-red-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">
                {formatCurrency(totalPaid)}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">
                Gastos Mensais
              </CardTitle>
              <Calendar className="w-5 h-5 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">
                {formatCurrency(totalMonthlyExpenses)}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">
                Distribuído
              </CardTitle>
              <TrendingUp className="w-5 h-5 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-purple-600">
                {formatCurrency(totalDistributed)}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">
                Saldo Disponível
              </CardTitle>
              <Wallet className={`w-5 h-5 ${balance >= 0 ? 'text-blue-600' : 'text-orange-600'}`} />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${balance >= 0 ? 'text-blue-600' : 'text-orange-600'}`}>
                {formatCurrency(balance)}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
         <Tabs defaultValue="transactions" className="space-y-6">
           <TabsList className="grid w-full grid-cols-6">
              <TabsTrigger value="transactions">Transações</TabsTrigger>
              <TabsTrigger value="projects">Projetos</TabsTrigger>
              <TabsTrigger value="expenses">Gastos Mensais</TabsTrigger>
              <TabsTrigger value="expense-payments">Pagamentos de Gastos</TabsTrigger>
              <TabsTrigger value="partner-payments">Pagamentos Parceiros</TabsTrigger>
              <TabsTrigger value="distribution">Distribuição</TabsTrigger>
            </TabsList>

          <TabsContent value="transactions" className="space-y-6">
            <div className="flex justify-end">
              <Button onClick={() => {
                setEditingPayment(null);
                setShowPaymentDialog(true);
              }}>
                <Plus className="w-4 h-4 mr-2" />
                Nova transação
              </Button>
            </div>

        {/* Clientes e Profissionais lado a lado */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Clientes com Botão de Pagamentos */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Clientes</CardTitle>
              <SortSelect
                value={clientSortBy}
                onValueChange={setClientSortBy}
                options={[
                  { value: "-client_code", label: "Código (desc)", icon: "desc" },
                  { value: "client_code", label: "Código (asc)", icon: "asc" },
                  { value: "name", label: "Nome (A-Z)", icon: "alpha" },
                  { value: "-name", label: "Nome (Z-A)", icon: "alpha" }
                ]}
              />
            </CardHeader>
            <CardContent>
              <div className="space-y-2 max-h-[400px] overflow-y-auto">
                {clients.map(client => {
                  const clientPayments = payments.filter(p => p.client_id === client.id);
                  const hasPayments = clientPayments.length > 0;
                  const clientCode = getClientCode(client.id);
                  
                  return (
                    <div 
                      key={client.id} 
                      className="flex items-center justify-between p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors"
                    >
                      <div>
                        <p className="font-medium text-slate-900">
                          {clientCode && <span className="text-slate-600 font-mono mr-2">#{clientCode}</span>}
                          {client.name}
                        </p>
                        <p className="text-sm text-slate-500">
                          {clientPayments.length} {clientPayments.length === 1 ? 'registro' : 'registros'}
                        </p>
                      </div>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => setSelectedClient(client)}
                        disabled={!hasPayments}
                      >
                        Ver Pagamentos
                        <ChevronRight className="w-4 h-4 ml-1" />
                      </Button>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Profissionais - Quanto foi pago */}
          <Card>
            <CardHeader>
              <CardTitle>Pagamentos a Profissionais</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 max-h-[400px] overflow-y-auto">
                {professionalPayments.length === 0 ? (
                  <p className="text-slate-500 text-sm italic">Nenhum pagamento registrado</p>
                ) : (
                  professionalPayments.map(({ professional, total, payments: profPayments }) => (
                    <div 
                      key={professional.id} 
                      className="flex items-center justify-between p-3 bg-red-50 rounded-lg border border-red-200"
                    >
                      <div>
                        <p className="font-medium text-slate-900">{professional.name}</p>
                        <p className="text-sm text-slate-600">
                          {profPayments.length} {profPayments.length === 1 ? 'pagamento' : 'pagamentos'}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-red-700">{formatCurrency(total)}</span>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => setSelectedProfessional(professional)}
                        >
                          Detalhes
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recebimentos e Pagamentos lado a lado */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recebimentos */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-green-700">
                <ArrowDownCircle className="w-5 h-5" />
                Recebimentos
              </CardTitle>
              <Badge variant="outline" className="text-green-700">
                {payments.filter(p => p.type === "received_from_client").length} registros
              </Badge>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 max-h-[500px] overflow-y-auto">
                {payments.filter(p => p.type === "received_from_client").length === 0 ? (
                  <p className="text-slate-500 text-sm italic">Nenhum recebimento registrado</p>
                ) : (
                  payments
                    .filter(p => p.type === "received_from_client")
                    .map(payment => {
                      const partnerCompany = getPartnerCompanyName(payment.partner_company_id);
                      
                      return (
                        <div key={payment.id} className="p-3 bg-green-50 rounded-lg border border-green-200 hover:border-green-300 transition-colors">
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <p className="text-sm font-medium">{getProjectName(payment.project_id)}</p>
                                {partnerCompany && (
                                  <Badge variant="outline" className="text-xs border-purple-600 text-purple-600">
                                    {partnerCompany}
                                  </Badge>
                                )}
                              </div>
                              <p className="text-xs text-slate-600">
                                Cliente: {getClientName(payment.client_id)}
                              </p>
                              <p className="text-xs text-slate-600">
                                {format(new Date(payment.payment_date), "dd/MM/yyyy", { locale: ptBR })} • {paymentMethodLabels[payment.payment_method]}
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-green-700">
                                {formatCurrency(payment.amount)}
                              </span>
                              <div className="flex gap-1">
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-6 w-6"
                                  onClick={() => {
                                    setEditingPayment(payment);
                                    setShowPaymentDialog(true);
                                  }}
                                >
                                  <Pencil className="w-3 h-3" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-6 w-6 text-red-600"
                                  onClick={() => setDeletingPayment(payment)}
                                >
                                  <Trash2 className="w-3 h-3" />
                                </Button>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })
                )}
              </div>
            </CardContent>
          </Card>

          {/* Pagamentos */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-red-700">
                <ArrowUpCircle className="w-5 h-5" />
                Pagamentos a Profissionais
              </CardTitle>
              <Badge variant="outline" className="text-red-700">
                {payments.filter(p => p.type === "paid_to_professional").length} registros
              </Badge>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 max-h-[500px] overflow-y-auto">
                {payments.filter(p => p.type === "paid_to_professional").length === 0 ? (
                  <p className="text-slate-500 text-sm italic">Nenhum pagamento registrado</p>
                ) : (
                  payments
                    .filter(p => p.type === "paid_to_professional")
                    .map(payment => (
                      <div key={payment.id} className="p-3 bg-red-50 rounded-lg border border-red-200 hover:border-red-300 transition-colors">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <p className="text-sm font-medium">{getProjectName(payment.project_id)}</p>
                            <p className="text-xs text-slate-600">
                              Cliente: {getClientName(payment.client_id)}
                            </p>
                            <p className="text-xs text-slate-600">
                              Profissional: {getProfessionalName(payment.professional_id)}
                            </p>
                            <p className="text-xs text-slate-600">
                              {format(new Date(payment.payment_date), "dd/MM/yyyy", { locale: ptBR })} • {paymentMethodLabels[payment.payment_method]}
                            </p>
                            {payment.receipt_file_url && (
                              <a 
                                href={payment.receipt_file_url} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 mt-1"
                              >
                                <FileText className="w-3 h-3" />
                                Comprovante
                              </a>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-red-700">
                              {formatCurrency(payment.amount)}
                            </span>
                            <div className="flex gap-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-6 w-6"
                                onClick={() => {
                                  setEditingPayment(payment);
                                  setShowPaymentDialog(true);
                                }}
                              >
                                <Pencil className="w-3 h-3" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-6 w-6 text-red-600"
                                onClick={() => setDeletingPayment(payment)}
                              >
                                <Trash2 className="w-3 h-3" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>
          </TabsContent>

          <TabsContent value="projects" className="space-y-6">
            <div>
              <h2 className="text-xl font-semibold text-slate-900">Análise Financeira por Projeto</h2>
              <p className="text-sm text-slate-500 mt-1">Valores recebidos, a receber, pagos e a pagar em cada projeto</p>
            </div>

            {projects.length === 0 ? (
              <Card className="p-8">
                <p className="text-slate-500 text-center italic">Nenhum projeto cadastrado</p>
              </Card>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {projects.map((project) => {
                  const projectReceivedPayments = payments.filter(p => p.type === "received_from_client" && p.project_id === project.id);
                  const projectPaidPayments = payments.filter(p => p.type === "paid_to_professional" && p.project_id === project.id);

                  const totalReceivedFromClient = projectReceivedPayments.reduce((sum, p) => sum + (p.amount || 0), 0);
                  const totalPaidToProfessional = projectPaidPayments.reduce((sum, p) => sum + (p.amount || 0), 0);
                  const projectValue = project.project_value || 0;
                  const professionalCost = project.professional_cost || 0;

                  const missingFromClient = Math.max(0, projectValue - totalReceivedFromClient);
                  const missingToProfessional = Math.max(0, professionalCost - totalPaidToProfessional);

                  const clientName = getClientName(project.client_id);
                  const profit = totalReceivedFromClient - totalPaidToProfessional;

                  return (
                    <Card key={project.id} className="p-6 border-l-4 border-l-blue-400 hover:shadow-lg transition-shadow">
                      <div className="space-y-4">
                        <div className="flex justify-between items-start">
                          <div>
                            <h3 className="text-lg font-semibold text-slate-900">{project.name}</h3>
                            <p className="text-sm text-slate-600 mt-1">Cliente: {clientName}</p>
                          </div>
                          <Badge variant="outline">{project.status}</Badge>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {/* Recebimentos */}
                          <div className="bg-gradient-to-br from-green-50 to-green-50 rounded-lg p-4 border border-green-200">
                            <h4 className="text-sm font-semibold text-green-900 mb-3">RECEBIMENTOS (Cliente)</h4>
                            <div className="space-y-2">
                              <div className="flex justify-between">
                                <span className="text-xs text-slate-700">Valor do Projeto</span>
                                <span className="text-sm font-semibold text-slate-900">{formatCurrency(projectValue)}</span>
                              </div>
                              <div className="border-t border-green-200 my-2 pt-2">
                                <div className="flex justify-between mb-2">
                                  <span className="text-xs text-green-700 font-medium">✓ Já Recebido</span>
                                  <span className="text-sm font-bold text-green-700">{formatCurrency(totalReceivedFromClient)}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-xs text-orange-700 font-medium">✗ A Receber</span>
                                  <span className="text-sm font-bold text-orange-700">{formatCurrency(missingFromClient)}</span>
                                </div>
                              </div>
                              {projectReceivedPayments.length > 0 && (
                                <div className="text-xs text-slate-600 pt-2 border-t border-green-200 max-h-20 overflow-y-auto">
                                  {projectReceivedPayments.map(p => (
                                    <div key={p.id} className="flex justify-between py-1">
                                      <span>{format(new Date(p.payment_date), 'dd/MM')}</span>
                                      <span className="font-medium">{formatCurrency(p.amount)}</span>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Pagamentos */}
                          <div className="bg-gradient-to-br from-red-50 to-red-50 rounded-lg p-4 border border-red-200">
                            <h4 className="text-sm font-semibold text-red-900 mb-3">PAGAMENTOS (Profissionais)</h4>
                            <div className="space-y-2">
                              <div className="flex justify-between">
                                <span className="text-xs text-slate-700">Custo Total</span>
                                <span className="text-sm font-semibold text-slate-900">{formatCurrency(professionalCost)}</span>
                              </div>
                              <div className="border-t border-red-200 my-2 pt-2">
                                <div className="flex justify-between mb-2">
                                  <span className="text-xs text-red-700 font-medium">✓ Já Pago</span>
                                  <span className="text-sm font-bold text-red-700">{formatCurrency(totalPaidToProfessional)}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-xs text-orange-700 font-medium">✗ A Pagar</span>
                                  <span className="text-sm font-bold text-orange-700">{formatCurrency(missingToProfessional)}</span>
                                </div>
                              </div>
                              {projectPaidPayments.length > 0 && (
                                <div className="text-xs text-slate-600 pt-2 border-t border-red-200 max-h-20 overflow-y-auto">
                                  {projectPaidPayments.map(p => (
                                    <div key={p.id} className="flex justify-between py-1">
                                      <span>{format(new Date(p.payment_date), 'dd/MM')}</span>
                                      <span className="font-medium">{formatCurrency(p.amount)}</span>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Resumo */}
                        <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                          <div className="grid grid-cols-3 gap-3">
                            <div>
                              <p className="text-xs text-slate-600 mb-1">Margem Atual</p>
                              <p className={`text-lg font-bold ${profit > 0 ? 'text-green-600' : profit < 0 ? 'text-red-600' : 'text-slate-600'}`}>
                                {formatCurrency(profit)}
                              </p>
                            </div>
                            <div>
                              <p className="text-xs text-slate-600 mb-1">Falta Receber</p>
                              <p className="text-lg font-bold text-orange-600">{formatCurrency(missingFromClient)}</p>
                            </div>
                            <div>
                              <p className="text-xs text-slate-600 mb-1">Falta Pagar</p>
                              <p className="text-lg font-bold text-orange-600">{formatCurrency(missingToProfessional)}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </TabsContent>

          <TabsContent value="expenses" className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-xl font-semibold text-slate-900">Gastos Mensais Recorrentes</h2>
                <p className="text-sm text-slate-500 mt-1">Total mensal: {formatCurrency(totalMonthlyExpenses)}</p>
              </div>
              <Button onClick={() => {
                setEditingExpense(null);
                setShowExpenseDialog(true);
              }}>
                <Plus className="w-4 h-4 mr-2" />
                Novo gasto
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {monthlyExpenses.filter(e => e.is_active).map((expense) => (
                <Card key={expense.id} className="p-4">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <Badge variant="outline">{expenseTypeLabels[expense.type]}</Badge>
                        <h3 className="font-semibold text-slate-900">{expense.name}</h3>
                      </div>
                      <p className="text-2xl font-bold text-orange-600 mb-2">
                        {formatCurrency(expense.amount)}/mês
                      </p>
                      {expense.type === "employee" && expense.employee_id && (
                        <p className="text-xs text-slate-500 mb-1">
                          Funcionário: {getEmployeeName(expense.employee_id)}
                        </p>
                      )}
                      {expense.type === "pro_labore" && expense.partner_id && (
                        <p className="text-xs text-slate-500 mb-1">
                          Sócio: {getPartnerName(expense.partner_id)}
                        </p>
                      )}
                      {expense.payment_day && (
                        <p className="text-sm text-slate-600">Dia {expense.payment_day}</p>
                      )}
                      {expense.notes && (
                        <p className="text-sm text-slate-500 mt-2">{expense.notes}</p>
                      )}
                    </div>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => {
                          setEditingExpense(expense);
                          setShowExpenseDialog(true);
                        }}
                      >
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-red-600"
                        onClick={() => setDeletingExpense(expense)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="expense-payments" className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-xl font-semibold text-slate-900">Histórico de Pagamentos de Gastos</h2>
                <p className="text-sm text-slate-500 mt-1">Registre quando os gastos mensais foram pagos</p>
              </div>
              <Button onClick={() => {
                setShowExpensePaymentDialog(true);
              }}>
                <Plus className="w-4 h-4 mr-2" />
                Registrar Pagamentos
              </Button>
            </div>

            <div className="space-y-3">
              {expensePayments.length === 0 ? (
                <Card className="p-6">
                  <p className="text-slate-500 text-center italic">Nenhum pagamento de gastos registrado</p>
                </Card>
              ) : (
                expensePayments.map((payment) => {
                  const expense = monthlyExpenses.find(e => e.id === payment.monthly_expense_id);
                  return (
                    <Card key={payment.id} className="p-4">
                      <div className="flex justify-between items-start gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <CheckCircle2 className="w-5 h-5 text-green-600" />
                            <div>
                              <p className="font-semibold text-slate-900">
                                {expense?.name || "Gasto"}
                              </p>
                              <p className="text-sm text-slate-600">
                                {format(new Date(payment.month + '-01'), 'MMMM/yyyy', { locale: ptBR })} • Pago em {format(new Date(payment.payment_date), 'dd/MM/yyyy', { locale: ptBR })}
                              </p>
                            </div>
                          </div>
                          {payment.notes && (
                            <p className="text-sm text-slate-500 mt-2">{payment.notes}</p>
                          )}
                        </div>
                        <div className="flex items-end gap-3">
                          <div className="text-right">
                            <p className="text-2xl font-bold text-orange-600">
                              {formatCurrency(payment.amount)}
                            </p>
                            <p className="text-xs text-slate-600 mt-1">
                              {payment.payment_method ? 
                                paymentMethodLabels[payment.payment_method] : '-'
                              }
                            </p>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-red-600"
                            onClick={() => setDeletingExpensePayment(payment)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </Card>
                  );
                })
              )}
            </div>
          </TabsContent>

          <TabsContent value="partner-payments" className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-xl font-semibold text-slate-900">Pagamentos Empresas Parceiras</h2>
                <p className="text-sm text-slate-500 mt-1">Valores recebidos vinculados aos projetos. Saldo = Total Recebido - Já Pago</p>
              </div>
              <a href="/PartnerCompanies" className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                Gerenciar Empresas →
              </a>
            </div>

            {partnerCompaniesWithDebt.length === 0 ? (
              <Card className="p-8">
                <p className="text-slate-500 text-center italic">Nenhuma empresa parceira com projetos vinculados</p>
              </Card>
            ) : (
              <div className="grid grid-cols-1 gap-6">
                {partnerCompaniesWithDebt.map(({ company, linkedProjects, totalReceived, totalPaid, amountOwed }) => (
                  <Card key={company.id} className="p-6 border-l-4 border-l-slate-300">
                    <div className="space-y-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="text-lg font-semibold text-slate-900">{company.name}</h3>
                          <p className="text-sm text-slate-600 mt-1">
                            {linkedProjects.length} {linkedProjects.length === 1 ? 'projeto' : 'projetos'} vinculado(s)
                          </p>
                        </div>
                        <div className="text-right">
                          <div className={`text-3xl font-bold ${amountOwed > 0 ? 'text-orange-600' : 'text-green-600'}`}>
                            {formatCurrency(amountOwed)}
                          </div>
                          <p className="text-xs text-slate-600 mt-1">Saldo a Pagar</p>
                        </div>
                      </div>

                      <div className="bg-gradient-to-r from-blue-50 to-slate-50 rounded-lg p-4 border border-slate-200">
                        <div className="grid grid-cols-3 gap-4 text-center">
                          <div>
                            <p className="text-xs text-slate-600 mb-1">Valor Total Recebido</p>
                            <p className="text-xl font-semibold text-blue-700">{formatCurrency(totalReceived)}</p>
                          </div>
                          <div className="flex items-center justify-center">
                            <span className="text-2xl text-slate-400">−</span>
                          </div>
                          <div>
                            <p className="text-xs text-slate-600 mb-1">Já Pago à Empresa</p>
                            <p className="text-xl font-semibold text-green-700">{formatCurrency(totalPaid)}</p>
                          </div>
                        </div>
                        <div className="mt-3 pt-3 border-t border-slate-300 flex justify-center">
                          <div>
                            <p className="text-xs text-slate-600 mb-1">= SALDO</p>
                            <p className={`text-2xl font-bold ${amountOwed > 0 ? 'text-orange-600' : 'text-green-600'}`}>
                              {formatCurrency(amountOwed)}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <p className="text-sm font-semibold text-slate-900">Projetos Vinculados (Valores Recebidos):</p>
                        <div className="space-y-2">
                          {linkedProjects.map(project => (
                            <div key={project.id} className="flex justify-between items-center p-3 bg-blue-50 rounded-lg border border-blue-100">
                              <span className="text-sm font-medium text-slate-800">{project.name}</span>
                              <span className="font-semibold text-blue-700">{formatCurrency(project.received_from_client || 0)}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-3 pt-2 border-t border-slate-200">
                        <p className="text-sm font-semibold text-slate-900">Pagamentos Registrados:</p>
                        {partnerCompanyPayments.filter(p => p.partner_company_id === company.id).length === 0 ? (
                          <p className="text-sm text-slate-500 italic bg-slate-50 rounded p-3">Nenhum pagamento registrado. Registre pagamentos no painel de Empresas Parceiras.</p>
                        ) : (
                          <div className="space-y-2">
                            {partnerCompanyPayments
                              .filter(p => p.partner_company_id === company.id)
                              .sort((a, b) => new Date(b.payment_date) - new Date(a.payment_date))
                              .map(payment => (
                                <div key={payment.id} className="flex justify-between items-center p-3 bg-green-50 rounded-lg border border-green-100">
                                  <div>
                                    <span className="text-sm font-medium text-slate-800">
                                      {new Date(payment.payment_date).toLocaleDateString('pt-BR')}
                                    </span>
                                    <span className="text-xs text-slate-600 ml-2">({payment.payment_method})</span>
                                  </div>
                                  <span className="font-semibold text-green-700">{formatCurrency(payment.amount)}</span>
                                </div>
                              ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="distribution" className="space-y-6">
            <div>
              <h2 className="text-xl font-semibold text-slate-900 mb-2">Controle de Distribuição</h2>
              <p className="text-sm text-slate-500">Distribuição trimestral baseada no saldo disponível</p>
            </div>

            <Card className="p-6 bg-blue-50 border-blue-200">
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-blue-800 mb-1">Saldo Disponível</p>
                  <p className="text-3xl font-bold text-blue-900">{formatCurrency(balance)}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-blue-300">
                  <div>
                    <p className="text-xs text-blue-700 mb-1">Distribuição de Lucro (50%)</p>
                    <p className="text-xl font-bold text-blue-900">{formatCurrency(balance * 0.5)}</p>
                    <p className="text-xs text-blue-700 mt-1">Sócio 1: {formatCurrency(balance * 0.25)}</p>
                    <p className="text-xs text-blue-700">Sócio 2: {formatCurrency(balance * 0.25)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-blue-700 mb-1">Caixa e Reserva (30%)</p>
                    <p className="text-xl font-bold text-blue-900">{formatCurrency(balance * 0.3)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-blue-700 mb-1">Investimentos (20%)</p>
                    <p className="text-xl font-bold text-blue-900">{formatCurrency(balance * 0.2)}</p>
                  </div>
                </div>

                <div className="pt-4">
                  <Button 
                    onClick={handleCalculateDistribution}
                    disabled={balance <= 0 || createDistributionMutation.isPending}
                    className="w-full"
                  >
                    Registrar Distribuição Trimestral
                  </Button>
                </div>
              </div>
            </Card>

            <div>
              <h3 className="font-semibold text-slate-900 mb-4">Histórico de Distribuições</h3>
              <div className="space-y-3">
                {distributions.map((dist) => (
                  <Card key={dist.id} className="p-4">
                    <div className="flex justify-between items-start gap-4">
                      <div className="flex-1">
                        <p className="text-sm text-slate-600 mb-2">
                          {format(new Date(dist.distribution_date), "dd/MM/yyyy", { locale: ptBR })}
                        </p>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                          <div>
                            <p className="text-xs text-slate-500">Saldo Base</p>
                            <p className="font-semibold text-slate-900">{formatCurrency(dist.available_balance)}</p>
                          </div>
                          <div>
                            <p className="text-xs text-slate-500">Lucro (50%)</p>
                            <p className="font-semibold text-green-600">{formatCurrency(dist.profit_distribution)}</p>
                            <p className="text-xs text-slate-500">Sócio 1: {formatCurrency(dist.partner1_amount)}</p>
                            <p className="text-xs text-slate-500">Sócio 2: {formatCurrency(dist.partner2_amount)}</p>
                          </div>
                          <div>
                            <p className="text-xs text-slate-500">Caixa (30%)</p>
                            <p className="font-semibold text-blue-600">{formatCurrency(dist.cash_reserve)}</p>
                          </div>
                          <div>
                            <p className="text-xs text-slate-500">Investimento (20%)</p>
                            <p className="font-semibold text-purple-600">{formatCurrency(dist.investment_reserve)}</p>
                          </div>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                        onClick={() => setDeletingDistribution(dist)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          </TabsContent>
        </Tabs>

        {/* Payment Dialog */}
        <Dialog open={showPaymentDialog} onOpenChange={setShowPaymentDialog}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingPayment ? "Editar registro" : "Novo registro financeiro"}
              </DialogTitle>
            </DialogHeader>
            <div className="sr-only">Formulário para registrar pagamentos</div>
            <PaymentForm
              payment={editingPayment}
              onSubmit={handleSubmitPayment}
              onCancel={() => {
                setShowPaymentDialog(false);
                setEditingPayment(null);
              }}
              isLoading={createPaymentMutation.isPending || updatePaymentMutation.isPending}
            />
          </DialogContent>
        </Dialog>

        {/* Client Details Dialog */}
        <Dialog open={!!selectedClient} onOpenChange={() => setSelectedClient(null)}>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Pagamentos - {selectedClient?.name}</DialogTitle>
            </DialogHeader>
            <div className="sr-only">Detalhes de pagamentos do cliente</div>
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold text-green-700 mb-2 flex items-center gap-2">
                  <ArrowDownCircle className="w-4 h-4" />
                  Recebimentos
                </h3>
                {payments
                  .filter(p => p.client_id === selectedClient?.id && p.type === "received_from_client")
                  .map(payment => {
                    const partnerCompany = getPartnerCompanyName(payment.partner_company_id);
                    return (
                      <div key={payment.id} className="p-3 bg-green-50 rounded-lg border border-green-200 mb-2">
                        <div className="flex justify-between">
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="text-sm font-medium">{getProjectName(payment.project_id)}</p>
                              {partnerCompany && (
                                <Badge variant="outline" className="text-xs border-purple-600 text-purple-600">
                                  {partnerCompany}
                                </Badge>
                              )}
                            </div>
                            <p className="text-xs text-slate-600">
                              {format(new Date(payment.payment_date), "dd/MM/yyyy", { locale: ptBR })}
                            </p>
                          </div>
                          <span className="font-semibold text-green-700">{formatCurrency(payment.amount)}</span>
                        </div>
                      </div>
                    );
                  })}
              </div>
              
              <div>
                <h3 className="font-semibold text-red-700 mb-2 flex items-center gap-2">
                  <ArrowUpCircle className="w-4 h-4" />
                  Pagamentos a Profissionais
                </h3>
                {payments
                  .filter(p => p.client_id === selectedClient?.id && p.type === "paid_to_professional")
                  .map(payment => (
                    <div key={payment.id} className="p-3 bg-red-50 rounded-lg border border-red-200 mb-2">
                      <div className="flex justify-between">
                        <div>
                          <p className="text-sm font-medium">{getProjectName(payment.project_id)}</p>
                          <p className="text-xs text-slate-600">Prof: {getProfessionalName(payment.professional_id)}</p>
                          <p className="text-xs text-slate-600">
                            {format(new Date(payment.payment_date), "dd/MM/yyyy", { locale: ptBR })}
                          </p>
                          {payment.receipt_file_url && (
                            <a 
                              href={payment.receipt_file_url} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 mt-1"
                            >
                              <Download className="w-3 h-3" />
                              Ver comprovante
                            </a>
                          )}
                        </div>
                        <span className="font-semibold text-red-700">{formatCurrency(payment.amount)}</span>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Professional Details Dialog */}
        <Dialog open={!!selectedProfessional} onOpenChange={() => setSelectedProfessional(null)}>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Pagamentos - {selectedProfessional?.name}</DialogTitle>
            </DialogHeader>
            <div className="sr-only">Detalhes de pagamentos do profissional</div>
            <div className="space-y-2">
              {payments
                .filter(p => p.professional_id === selectedProfessional?.id && p.type === "paid_to_professional")
                .map(payment => (
                  <div key={payment.id} className="p-3 bg-red-50 rounded-lg border border-red-200">
                    <div className="flex justify-between">
                      <div>
                        <p className="text-sm font-medium">{getProjectName(payment.project_id)}</p>
                        <p className="text-xs text-slate-600">Cliente: {getClientName(payment.client_id)}</p>
                        <p className="text-xs text-slate-600">
                          {format(new Date(payment.payment_date), "dd/MM/yyyy", { locale: ptBR })} • {paymentMethodLabels[payment.payment_method]}
                        </p>
                      </div>
                      <span className="font-semibold text-red-700">{formatCurrency(payment.amount)}</span>
                    </div>
                  </div>
                ))}
            </div>
          </DialogContent>
        </Dialog>

        {/* Expense Dialog */}
        <Dialog open={showExpenseDialog} onOpenChange={setShowExpenseDialog}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>
                {editingExpense ? "Editar gasto mensal" : "Novo gasto mensal"}
              </DialogTitle>
            </DialogHeader>
            <div className="sr-only">Formulário para {editingExpense ? "editar" : "criar"} gasto mensal</div>
            <MonthlyExpenseForm
              expense={editingExpense}
              onSubmit={(data) => {
                if (editingExpense) {
                  updateExpenseMutation.mutate({ id: editingExpense.id, data });
                } else {
                  createExpenseMutation.mutate(data);
                }
              }}
              onCancel={() => {
                setShowExpenseDialog(false);
                setEditingExpense(null);
              }}
              isLoading={createExpenseMutation.isPending || updateExpenseMutation.isPending}
            />
          </DialogContent>
        </Dialog>

        {/* Expense Payment Dialog */}
        <Dialog open={showExpensePaymentDialog} onOpenChange={setShowExpensePaymentDialog}>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Registrar pagamentos de gastos</DialogTitle>
            </DialogHeader>
            <div className="sr-only">Formulário para registrar pagamentos de gastos mensais</div>
            <ExpensePaymentForm
              onSubmit={handleSubmitExpensePayment}
              onCancel={() => {
                setShowExpensePaymentDialog(false);
              }}
              isLoading={false}
            />
          </DialogContent>
        </Dialog>

        {/* Delete Payment Confirmation */}
        <AlertDialog open={!!deletingPayment} onOpenChange={() => setDeletingPayment(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
              <AlertDialogDescription>
                Tem certeza que deseja excluir este registro? Esta ação não pode ser desfeita.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancelar</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => deletingPayment && deletePaymentMutation.mutate(deletingPayment.id)}
                className="bg-red-600 hover:bg-red-700"
              >
                Excluir
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Delete Expense Confirmation */}
        <AlertDialog open={!!deletingExpense} onOpenChange={() => setDeletingExpense(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
              <AlertDialogDescription>
                Tem certeza que deseja excluir este gasto mensal? Esta ação não pode ser desfeita.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancelar</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => deletingExpense && deleteExpenseMutation.mutate(deletingExpense.id)}
                className="bg-red-600 hover:bg-red-700"
              >
                Excluir
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Delete Expense Payment Confirmation */}
        <AlertDialog open={!!deletingExpensePayment} onOpenChange={() => setDeletingExpensePayment(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
              <AlertDialogDescription>
                Tem certeza que deseja excluir este registro de pagamento? Esta ação não pode ser desfeita.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancelar</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => {
                  if (deletingExpensePayment) {
                    base44.entities.MonthlyExpensePayment.delete(deletingExpensePayment.id).then(() => {
                      queryClient.invalidateQueries({ queryKey: ['expensePayments'] });
                      setDeletingExpensePayment(null);
                    });
                  }
                }}
                className="bg-red-600 hover:bg-red-700"
              >
                Excluir
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Delete Distribution Confirmation */}
        <AlertDialog open={!!deletingDistribution} onOpenChange={() => setDeletingDistribution(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
              <AlertDialogDescription>
                Tem certeza que deseja excluir este registro de distribuição? Esta ação não pode ser desfeita.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancelar</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => deletingDistribution && deleteDistributionMutation.mutate(deletingDistribution.id)}
                className="bg-red-600 hover:bg-red-700"
              >
                Excluir
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}