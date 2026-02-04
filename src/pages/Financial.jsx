import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Plus, ArrowDownCircle, ArrowUpCircle, Trash2, Pencil } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import PaymentForm from '../components/forms/PaymentForm';
import MonthlyExpenseForm from '../components/forms/MonthlyExpenseForm';
import MonthlyExpensePaymentForm from '../components/forms/MonthlyExpensePaymentForm';

export default function Financial() {
  const [showPaymentDialog, setShowPaymentDialog] = useState(false);
  const [editingPayment, setEditingPayment] = useState(null);
  const [deletePayment, setDeletePayment] = useState(null);
  const [showExpenseDialog, setShowExpenseDialog] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);
  const [deleteExpense, setDeleteExpense] = useState(null);
  const [showExpensePaymentDialog, setShowExpensePaymentDialog] = useState(false);
  const [deleteExpensePayment, setDeleteExpensePayment] = useState(null);
  const queryClient = useQueryClient();

  const { data: payments = [] } = useQuery({
    queryKey: ['payments'],
    queryFn: () => base44.entities.Payment.list('-payment_date'),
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

  const { data: monthlyExpenses = [] } = useQuery({
    queryKey: ['monthlyExpenses'],
    queryFn: () => base44.entities.MonthlyExpense.list('-created_date'),
  });

  const { data: employees = [] } = useQuery({
    queryKey: ['employees'],
    queryFn: () => base44.entities.Employee.list(),
  });

  const { data: partners = [] } = useQuery({
    queryKey: ['partners'],
    queryFn: () => base44.entities.Partner.list(),
  });

  const { data: expensePayments = [] } = useQuery({
    queryKey: ['expensePayments'],
    queryFn: () => base44.entities.MonthlyExpensePayment.list('-payment_date'),
  });

  const createMutation = useMutation({
    mutationFn: async (data) => {
      const payment = await base44.entities.Payment.create(data);
      
      // Atualizar projeto
      const project = projects.find(p => p.id === data.project_id);
      if (project) {
        if (data.type === 'received_from_client') {
          await base44.entities.Project.update(data.project_id, {
            received_from_client: (project.received_from_client || 0) + data.amount,
          });
        } else if (data.type === 'paid_to_professional') {
          await base44.entities.Project.update(data.project_id, {
            paid_to_professional: (project.paid_to_professional || 0) + data.amount,
          });
        }
      }
      
      return payment;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payments'] });
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      setShowPaymentDialog(false);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Payment.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payments'] });
      setDeletePayment(null);
    },
  });

  const createExpenseMutation = useMutation({
    mutationFn: (data) => base44.entities.MonthlyExpense.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['monthlyExpenses'] });
      setShowExpenseDialog(false);
    },
  });

  const deleteExpenseMutation = useMutation({
    mutationFn: (id) => base44.entities.MonthlyExpense.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['monthlyExpenses'] });
      setDeleteExpense(null);
    },
  });

  const createExpensePaymentMutation = useMutation({
    mutationFn: (data) => base44.entities.MonthlyExpensePayment.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['expensePayments'] });
      setShowExpensePaymentDialog(false);
    },
  });

  const deleteExpensePaymentMutation = useMutation({
    mutationFn: (id) => base44.entities.MonthlyExpensePayment.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['expensePayments'] });
      setDeleteExpensePayment(null);
    },
  });

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value || 0);
  };

  const getClientName = (id) => clients.find(c => c.id === id)?.name || '-';
  const getProfessionalName = (id) => professionals.find(p => p.id === id)?.name || '-';
  const getProjectName = (id) => projects.find(p => p.id === id)?.name || '-';
  const getExpenseName = (id) => monthlyExpenses.find(e => e.id === id)?.name || '-';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Financeiro</h1>
        <p className="text-slate-500 mt-1">Gestão completa do financeiro</p>
      </div>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList>
          <TabsTrigger value="overview">Visão Geral</TabsTrigger>
          <TabsTrigger value="payments">Transações</TabsTrigger>
          <TabsTrigger value="expenses">Gastos Mensais</TabsTrigger>
          <TabsTrigger value="distributions">Distribuição de Lucros</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-6">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">Visão Geral Financeira</h3>
            <p className="text-slate-500">Em desenvolvimento...</p>
          </div>
        </TabsContent>

        <TabsContent value="payments" className="mt-6 space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold text-slate-900">Transações</h3>
            <Button onClick={() => { setEditingPayment(null); setShowPaymentDialog(true); }}>
              <Plus className="w-4 h-4 mr-2" />
              Nova Transação
            </Button>
          </div>

          {payments.length === 0 && (
            <Card className="p-6">
              <div className="flex flex-col items-center gap-3 text-center">
                <p className="text-slate-600">Nenhuma transação cadastrada</p>
                <Button onClick={() => { setEditingPayment(null); setShowPaymentDialog(true); }}>
                  <Plus className="w-4 h-4 mr-2" />
                  Cadastrar primeira transação
                </Button>
              </div>
            </Card>
          )}

          {payments.length > 0 && (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Data</th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Tipo</th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Projeto</th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Cliente/Prof.</th>
                      <th className="px-6 py-3 text-right text-sm font-semibold text-slate-900">Valor</th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Método</th>
                      <th className="px-6 py-3 text-right text-sm font-semibold text-slate-900">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {payments.map((payment) => (
                      <tr key={payment.id} className="hover:bg-slate-50">
                        <td className="px-6 py-4 text-sm text-slate-600">
                          {format(new Date(payment.payment_date), 'dd/MM/yyyy', { locale: ptBR })}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            {payment.type === 'received_from_client' ? (
                              <>
                                <ArrowDownCircle className="w-4 h-4 text-green-600" />
                                <span className="text-sm text-green-700">Recebimento</span>
                              </>
                            ) : (
                              <>
                                <ArrowUpCircle className="w-4 h-4 text-red-600" />
                                <span className="text-sm text-red-700">Pagamento</span>
                              </>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-900">{getProjectName(payment.project_id)}</td>
                        <td className="px-6 py-4 text-sm text-slate-600">
                          {payment.type === 'received_from_client'
                            ? getClientName(payment.client_id)
                            : getProfessionalName(payment.professional_id)}
                        </td>
                        <td className={`px-6 py-4 text-sm text-right font-medium ${
                          payment.type === 'received_from_client' ? 'text-green-700' : 'text-red-700'
                        }`}>
                          {formatCurrency(payment.amount)}
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-600 capitalize">
                          {payment.payment_method?.replace('_', ' ')}
                        </td>
                        <td className="px-6 py-4 text-right space-x-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setDeletePayment(payment)}
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <PaymentForm
            open={showPaymentDialog}
            onOpenChange={setShowPaymentDialog}
            payment={editingPayment}
            projects={projects}
            clients={clients}
            professionals={professionals}
            onSubmit={(data) => createMutation.mutate(data)}
            isSubmitting={createMutation.isPending}
          />

          <AlertDialog open={!!deletePayment} onOpenChange={() => setDeletePayment(null)}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Excluir transação?</AlertDialogTitle>
                <AlertDialogDescription>
                  Esta ação não pode ser desfeita.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => deleteMutation.mutate(deletePayment.id)}
                  className="bg-red-600 hover:bg-red-700"
                >
                  Excluir
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </TabsContent>

        <TabsContent value="expenses" className="mt-6 space-y-8">
          <div>
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-semibold text-slate-900">Gastos Recorrentes</h3>
              <Button onClick={() => { setEditingExpense(null); setShowExpenseDialog(true); }}>
                <Plus className="w-4 h-4 mr-2" />
                Novo Gasto
              </Button>
            </div>

          {monthlyExpenses.filter(e => e.is_active).length === 0 && (
            <Card className="p-6">
              <div className="flex flex-col items-center gap-3 text-center">
                <p className="text-slate-600">Nenhum gasto recorrente cadastrado</p>
                <Button onClick={() => { setEditingExpense(null); setShowExpenseDialog(true); }}>
                  <Plus className="w-4 h-4 mr-2" />
                  Cadastrar primeiro gasto
                </Button>
              </div>
            </Card>
          )}

          {monthlyExpenses.filter(e => e.is_active).length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {monthlyExpenses.filter(e => e.is_active).map((expense) => (
                <Card key={expense.id} className="p-4">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h4 className="font-semibold text-slate-900">{expense.name}</h4>
                      <p className="text-sm text-slate-500 capitalize">{expense.type.replace('_', ' ')}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setDeleteExpense(expense)}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                  <div className="space-y-2">
                    <p className="text-2xl font-bold text-slate-900">{formatCurrency(expense.amount)}</p>
                    <div className="text-sm text-slate-500">
                      <p>Vencimento: Dia {expense.due_day}</p>
                      <p>Pagamento: Dia {expense.payment_day}</p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
          </div>

          <div>
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-semibold text-slate-900">Pagamentos de Gastos</h3>
              <Button onClick={() => setShowExpensePaymentDialog(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Registrar Pagamento
              </Button>
            </div>

            {expensePayments.length === 0 && (
              <Card className="p-6">
                <div className="flex flex-col items-center gap-3 text-center">
                  <p className="text-slate-600">Nenhum pagamento de gasto registrado</p>
                  <Button onClick={() => setShowExpensePaymentDialog(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Registrar pagamentos
                  </Button>
                </div>
              </Card>
            )}

            {expensePayments.length > 0 && (
              <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-slate-50 border-b border-slate-200">
                      <tr>
                        <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Data Pgto</th>
                        <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Gasto</th>
                        <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Mês Ref.</th>
                        <th className="px-6 py-3 text-right text-sm font-semibold text-slate-900">Valor</th>
                        <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Método</th>
                        <th className="px-6 py-3 text-right text-sm font-semibold text-slate-900">Ações</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {expensePayments.map((payment) => (
                        <tr key={payment.id} className="hover:bg-slate-50">
                          <td className="px-6 py-4 text-sm text-slate-600">
                            {format(new Date(payment.payment_date), 'dd/MM/yyyy', { locale: ptBR })}
                          </td>
                          <td className="px-6 py-4 text-sm text-slate-900">{getExpenseName(payment.monthly_expense_id)}</td>
                          <td className="px-6 py-4 text-sm text-slate-600">
                            {payment.month ? format(new Date(payment.month + '-01'), 'MMM/yyyy', { locale: ptBR }) : '-'}
                          </td>
                          <td className="px-6 py-4 text-sm text-right font-medium text-red-700">
                            {formatCurrency(payment.amount)}
                          </td>
                          <td className="px-6 py-4 text-sm text-slate-600 capitalize">
                            {payment.payment_method?.replace('_', ' ')}
                          </td>
                          <td className="px-6 py-4 text-right space-x-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setDeleteExpensePayment(payment)}
                              className="text-red-600 hover:text-red-700 hover:bg-red-50"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>

          <MonthlyExpenseForm
            open={showExpenseDialog}
            onOpenChange={setShowExpenseDialog}
            expense={editingExpense}
            employees={employees}
            partners={partners}
            onSubmit={(data) => createExpenseMutation.mutate(data)}
            isSubmitting={createExpenseMutation.isPending}
          />

          <MonthlyExpensePaymentForm
            open={showExpensePaymentDialog}
            onOpenChange={setShowExpensePaymentDialog}
            monthlyExpenses={monthlyExpenses}
            onSubmit={(data) => createExpensePaymentMutation.mutate(data)}
            isSubmitting={createExpensePaymentMutation.isPending}
          />

          <AlertDialog open={!!deleteExpense} onOpenChange={() => setDeleteExpense(null)}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Excluir gasto mensal?</AlertDialogTitle>
                <AlertDialogDescription>
                  Esta ação não pode ser desfeita.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => deleteExpenseMutation.mutate(deleteExpense.id)}
                  className="bg-red-600 hover:bg-red-700"
                >
                  Excluir
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>

          <AlertDialog open={!!deleteExpensePayment} onOpenChange={() => setDeleteExpensePayment(null)}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Excluir pagamento de gasto?</AlertDialogTitle>
                <AlertDialogDescription>
                  Esta ação não pode ser desfeita.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => deleteExpensePaymentMutation.mutate(deleteExpensePayment.id)}
                  className="bg-red-600 hover:bg-red-700"
                >
                  Excluir
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </TabsContent>

        <TabsContent value="distributions" className="mt-6">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">Distribuição de Lucros</h3>
            <p className="text-slate-500">Em desenvolvimento...</p>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}