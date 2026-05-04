import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Plus, Search, Pencil, Trash2, Building2, DollarSign, ChevronDown, ChevronUp, FileDown } from "lucide-react";
import { jsPDF } from "jspdf";
import PartnerCompanyForm from "@/components/forms/PartnerCompanyForm";
import PartnerCompanyPaymentForm from "@/components/forms/PartnerCompanyPaymentForm";
import SortSelect from "@/components/ui/sort-select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export default function PartnerCompanies() {
  const [showForm, setShowForm] = useState(false);
  const [editingCompany, setEditingCompany] = useState(null);
  const [deletingCompany, setDeletingCompany] = useState(null);
  const [viewingPayments, setViewingPayments] = useState(null);
  const [showPaymentDialog, setShowPaymentDialog] = useState(null);
  const [editingPayment, setEditingPayment] = useState(null);
  const [deletingPayment, setDeletingPayment] = useState(null);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("name");
  const queryClient = useQueryClient();

  const { data: companies = [] } = useQuery({
    queryKey: ['partnerCompanies', sortBy],
    queryFn: () => base44.entities.PartnerCompany.list(sortBy)
  });

  const { data: payments = [] } = useQuery({
    queryKey: ['payments'],
    queryFn: () => base44.entities.Payment.list()
  });

  const { data: projects = [] } = useQuery({
    queryKey: ['projects'],
    queryFn: () => base44.entities.Project.list()
  });

  const { data: partnerPayments = [] } = useQuery({
    queryKey: ['partnerCompanyPayments'],
    queryFn: () => base44.entities.PartnerCompanyPayment.list('-payment_date')
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.PartnerCompany.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['partnerCompanies'] });
      setShowForm(false);
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.PartnerCompany.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['partnerCompanies'] });
      setEditingCompany(null);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.PartnerCompany.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['partnerCompanies'] });
      setDeletingCompany(null);
    }
  });

  const createPaymentMutation = useMutation({
    mutationFn: async (data) => {
      await base44.entities.PartnerCompanyPayment.create({
        ...data,
        partner_company_id: showPaymentDialog.id
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['partnerCompanyPayments'] });
      setShowPaymentDialog(null);
    }
  });

  const updatePaymentMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.PartnerCompanyPayment.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['partnerCompanyPayments'] });
      setEditingPayment(null);
    }
  });

  const deletePaymentMutation = useMutation({
    mutationFn: (id) => base44.entities.PartnerCompanyPayment.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['partnerCompanyPayments'] });
      setDeletingPayment(null);
    }
  });

  const filteredCompanies = companies.filter(company =>
    company.name?.toLowerCase().includes(search.toLowerCase()) ||
    company.cnpj?.toLowerCase().includes(search.toLowerCase())
  );

  const formatCurrency = (value) => {
    return value ? `R$ ${value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` : "R$ 0,00";
  };

  const getCompanyPayments = (companyId) => {
    return payments.filter(p => 
      p.type === 'received_from_client' && 
      p.partner_company_id === companyId
    );
  };

  const getTotalPaid = (companyId) => {
    return getCompanyPayments(companyId).reduce((sum, p) => sum + (p.amount || 0), 0);
  };

  const getExpectedAnnualPayment = (company) => {
    return company.monthly_payment ? company.monthly_payment * 12 : 0;
  };

  const getCompanyLinkedProjects = (companyId) => {
    return projects.filter(p => p.partner_company_id === companyId);
  };

  const getCompanyAmountOwed = (companyId) => {
    const linkedProjects = getCompanyLinkedProjects(companyId);
    if (linkedProjects.length === 0) return 0;
    const totalProjectValues = linkedProjects.reduce((sum, p) => sum + (p.project_value || 0), 0);
    const totalReceived = partnerPayments
      .filter(p => p.partner_company_id === companyId)
      .reduce((sum, p) => sum + (p.amount || 0), 0);
    return Math.max(0, totalProjectValues - totalReceived);
  };

  const getCompanyPaymentHistory = (companyId) => {
    return partnerPayments
      .filter(p => p.partner_company_id === companyId)
      .sort((a, b) => new Date(b.payment_date) - new Date(a.payment_date));
  };

  const exportPaymentsPDF = (company) => {
    const doc = new jsPDF();
    const history = getCompanyPaymentHistory(company.id);
    const linkedProjects = getCompanyLinkedProjects(company.id);
    const totalPaid = history.reduce((sum, p) => sum + (p.amount || 0), 0);
    const totalValue = linkedProjects.reduce((sum, p) => sum + (p.project_value || 0), 0);
    const remaining = Math.max(0, totalValue - totalPaid);

    const methodLabel = (m) => ({ transfer: 'Transferência', pix: 'PIX', cash: 'Dinheiro', check: 'Cheque', card: 'Cartão', boleto: 'Boleto' }[m] || m || '—');

    doc.setFontSize(18);
    doc.text(`Detalhes de Pagamentos`, 14, 20);
    doc.setFontSize(13);
    doc.text(company.name, 14, 30);
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Gerado em: ${new Date().toLocaleDateString('pt-BR')}`, 14, 38);

    // Summary
    doc.setTextColor(0);
    doc.setFontSize(11);
    doc.text('Resumo', 14, 50);
    doc.setFontSize(10);
    doc.text(`Total Recebido: ${formatCurrency(totalPaid)}`, 14, 58);
    doc.text(`Total dos Projetos: ${formatCurrency(totalValue)}`, 14, 65);
    doc.text(`Restante: ${formatCurrency(remaining)}`, 14, 72);

    // Payments table
    doc.setFontSize(11);
    doc.text('Pagamentos Recebidos', 14, 85);

    let y = 93;
    doc.setFontSize(9);
    doc.setFillColor(240, 240, 240);
    doc.rect(14, y - 5, 182, 8, 'F');
    doc.setTextColor(0);
    doc.text('Data', 16, y);
    doc.text('Valor', 70, y);
    doc.text('Método', 110, y);
    doc.text('Observações', 150, y);
    y += 8;

    if (history.length === 0) {
      doc.setTextColor(120);
      doc.text('Nenhum pagamento registrado', 16, y);
      y += 8;
    } else {
      history.forEach((payment, i) => {
        if (y > 270) { doc.addPage(); y = 20; }
        if (i % 2 === 0) {
          doc.setFillColor(250, 250, 250);
          doc.rect(14, y - 5, 182, 8, 'F');
        }
        doc.setTextColor(0);
        doc.text(new Date(payment.payment_date).toLocaleDateString('pt-BR'), 16, y);
        doc.text(formatCurrency(payment.amount), 70, y);
        doc.text(methodLabel(payment.payment_method), 110, y);
        doc.text(payment.notes ? payment.notes.substring(0, 30) : '—', 150, y);
        y += 8;
      });
    }

    // Distribution
    if (linkedProjects.length > 0 && totalPaid > 0) {
      y += 6;
      if (y > 260) { doc.addPage(); y = 20; }
      doc.setFontSize(11);
      doc.setTextColor(0);
      doc.text('Distribuição por Projeto', 14, y);
      y += 8;
      doc.setFontSize(9);
      const amountPerProject = totalPaid / linkedProjects.length;
      linkedProjects.forEach((project) => {
        if (y > 270) { doc.addPage(); y = 20; }
        doc.text(`• ${project.name}`, 16, y);
        doc.text(formatCurrency(amountPerProject), 150, y);
        y += 7;
      });
    }

    doc.save(`pagamentos_${company.name.replace(/\s+/g, '_')}.pdf`);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">Empresas Parceiras</h1>
            <p className="text-slate-500 mt-1">{companies.length} empresas cadastradas</p>
          </div>
          <Button onClick={() => setShowForm(true)} className="gap-2">
            <Plus className="w-4 h-4" />
            Nova empresa
          </Button>
        </div>

        {/* Info Card */}
        <Card className="mb-6 bg-blue-50 border-blue-200">
          <CardContent className="pt-6">
            <div className="flex gap-3">
              <Building2 className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-blue-900 mb-1">Sobre Empresas Parceiras</h3>
                <p className="text-sm text-blue-800">
                  Cadastre empresas que pagam pelos serviços dos seus clientes. Os pagamentos mensais fixos 
                  serão registrados no financeiro e divididos proporcionalmente entre os projetos ativos.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Search and Sort */}
        <div className="flex gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <Input
              placeholder="Buscar empresas..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 bg-white"
            />
          </div>
          <SortSelect
            value={sortBy}
            onValueChange={setSortBy}
            options={[
              { value: "name", label: "Nome (A-Z)", icon: "alpha" },
              { value: "-name", label: "Nome (Z-A)", icon: "alpha" },
              { value: "-created_date", label: "Mais recentes", icon: "date" },
              { value: "created_date", label: "Mais antigos", icon: "date" }
            ]}
          />
        </div>

        {/* Table */}
        <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50">
                  <TableHead className="font-semibold">Nome</TableHead>
                  <TableHead className="font-semibold">CNPJ</TableHead>
                  <TableHead className="font-semibold">Contato</TableHead>
                  <TableHead className="font-semibold">Email</TableHead>
                  <TableHead className="font-semibold">Telefone</TableHead>
                  <TableHead className="font-semibold text-right">Valor Mensal</TableHead>
                   <TableHead className="font-semibold text-right">Projetos</TableHead>
                   <TableHead className="font-semibold text-right">A Pagar</TableHead>
                   <TableHead className="font-semibold text-right">Já Pago</TableHead>
                   <TableHead className="font-semibold text-center">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCompanies.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center py-8 text-slate-500">
                      Nenhuma empresa encontrada
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredCompanies.map((company) => {
                     const linkedProjects = getCompanyLinkedProjects(company.id);
                     const amountOwed = getCompanyAmountOwed(company.id);
                     const paymentHistory = getCompanyPaymentHistory(company.id);
                     const totalPaidToCompany = paymentHistory.reduce((sum, p) => sum + (p.amount || 0), 0);

                     return (
                       <TableRow key={company.id} className="hover:bg-slate-50">
                         <TableCell className="font-medium">{company.name}</TableCell>
                         <TableCell className="text-sm text-slate-600">{company.cnpj || "—"}</TableCell>
                         <TableCell className="text-sm text-slate-600">{company.contact_person || "—"}</TableCell>
                         <TableCell className="text-sm text-slate-600">{company.email || "—"}</TableCell>
                         <TableCell className="text-sm text-slate-600">{company.phone || "—"}</TableCell>
                         <TableCell className="text-right font-medium text-green-600">
                           {formatCurrency(company.monthly_payment)}
                         </TableCell>
                         <TableCell className="text-right font-medium">
                           {linkedProjects.length} {linkedProjects.length === 1 ? 'projeto' : 'projetos'}
                         </TableCell>
                         <TableCell className="text-right">
                           {amountOwed > 0 ? (
                             <span className="font-medium text-orange-600">{formatCurrency(amountOwed)}</span>
                           ) : (
                             <Badge className="bg-green-100 text-green-700 border-0">Em dia</Badge>
                           )}
                         </TableCell>
                         <TableCell className="text-right">
                           <Button
                             variant="ghost"
                             className="h-auto p-0 hover:underline font-medium text-blue-600"
                             onClick={() => setViewingPayments(company)}
                           >
                             {formatCurrency(totalPaidToCompany)}
                           </Button>
                         </TableCell>
                         <TableCell>
                           <div className="flex items-center justify-center gap-1">
                             <Button
                               variant="ghost"
                               size="icon"
                               className="h-8 w-8"
                               onClick={() => setEditingCompany(company)}
                             >
                               <Pencil className="w-4 h-4" />
                             </Button>
                             <Button
                               variant="ghost"
                               size="icon"
                               className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                               onClick={() => setDeletingCompany(company)}
                             >
                               <Trash2 className="w-4 h-4" />
                             </Button>
                           </div>
                         </TableCell>
                       </TableRow>
                     );
                   })
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>

      {/* Create Dialog */}
      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Nova empresa parceira</DialogTitle>
          </DialogHeader>
          <PartnerCompanyForm
            onSubmit={(data) => createMutation.mutate(data)}
            onCancel={() => setShowForm(false)}
            isLoading={createMutation.isPending}
          />
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={!!editingCompany} onOpenChange={() => setEditingCompany(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Editar empresa parceira</DialogTitle>
          </DialogHeader>
          <PartnerCompanyForm
            company={editingCompany}
            onSubmit={(data) => updateMutation.mutate({ id: editingCompany.id, data })}
            onCancel={() => setEditingCompany(null)}
            isLoading={updateMutation.isPending}
          />
        </DialogContent>
      </Dialog>

      {/* Payments Dialog */}
      <Dialog open={!!viewingPayments} onOpenChange={() => setViewingPayments(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <DialogTitle>Detalhes - {viewingPayments?.name}</DialogTitle>
              {viewingPayments && (
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-2 mr-6"
                  onClick={() => exportPaymentsPDF(viewingPayments)}
                >
                  <FileDown className="w-4 h-4" />
                  Exportar PDF
                </Button>
              )}
            </div>
          </DialogHeader>
          {viewingPayments && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                 <Card className="p-4 bg-blue-50 border-blue-200">
                   <div className="text-sm text-blue-600 mb-1">Recebimentos da Empresa</div>
                   <div className="text-2xl font-semibold text-blue-900">
                     {formatCurrency(getCompanyPaymentHistory(viewingPayments.id).reduce((sum, p) => sum + (p.amount || 0), 0))}
                   </div>
                 </Card>
                 <Card className="p-4 bg-orange-50 border-orange-200">
                   <div className="text-sm text-orange-600 mb-1">A Pagar (Total)</div>
                   <div className="text-2xl font-semibold text-orange-900">
                     {formatCurrency(getCompanyLinkedProjects(viewingPayments.id).reduce((sum, p) => sum + (p.project_value || 0), 0))}
                   </div>
                 </Card>
                 <Card className="p-4 bg-red-50 border-red-200">
                   <div className="text-sm text-red-600 mb-1">Restante</div>
                   <div className="text-2xl font-semibold text-red-900">
                     {formatCurrency(getCompanyAmountOwed(viewingPayments.id))}
                   </div>
                 </Card>
               </div>



              <div className="space-y-3 pt-4 border-t border-slate-200">
                <div className="flex justify-between items-center">
                  <h3 className="font-semibold text-slate-900">Pagamentos Recebidos</h3>
                  <Button 
                    size="sm"
                    onClick={() => setShowPaymentDialog(viewingPayments)}
                  >
                    <Plus className="w-4 h-4 mr-1" />
                    Registrar Pagamento
                  </Button>
                </div>
                {getCompanyPaymentHistory(viewingPayments.id).length === 0 ? (
                    <div className="text-center py-6 text-slate-500 bg-slate-50 rounded-lg">
                      Nenhum pagamento registrado
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="border rounded-lg overflow-hidden">
                        <Table>
                          <TableHeader>
                            <TableRow className="bg-slate-50">
                              <TableHead>Data</TableHead>
                              <TableHead className="text-right">Valor Total</TableHead>
                              <TableHead>Método</TableHead>
                              <TableHead>Observações</TableHead>
                              <TableHead className="text-center">Ações</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {getCompanyPaymentHistory(viewingPayments.id)
                              .sort((a, b) => new Date(b.payment_date) - new Date(a.payment_date))
                              .map((payment) => (
                                <TableRow key={payment.id} className="hover:bg-slate-50">
                                  <TableCell>
                                    {new Date(payment.payment_date).toLocaleDateString('pt-BR')}
                                  </TableCell>
                                  <TableCell className="text-right font-medium text-green-600">
                                    {formatCurrency(payment.amount)}
                                  </TableCell>
                                  <TableCell className="text-sm text-slate-600">
                                    {payment.payment_method === 'transfer' ? 'Transferência' :
                                     payment.payment_method === 'pix' ? 'PIX' :
                                     payment.payment_method === 'cash' ? 'Dinheiro' :
                                     payment.payment_method === 'check' ? 'Cheque' :
                                     payment.payment_method === 'card' ? 'Cartão' :
                                     payment.payment_method === 'boleto' ? 'Boleto' :
                                     payment.payment_method || '—'}
                                  </TableCell>
                                  <TableCell className="text-sm text-slate-600">
                                    {payment.notes || "—"}
                                  </TableCell>
                                  <TableCell>
                                    <div className="flex justify-center gap-1">
                                      <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-8 w-8"
                                        onClick={() => setEditingPayment(payment)}
                                      >
                                        <Pencil className="w-4 h-4" />
                                      </Button>
                                      <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                                        onClick={() => setDeletingPayment(payment)}
                                      >
                                        <Trash2 className="w-4 h-4" />
                                      </Button>
                                    </div>
                                  </TableCell>
                                </TableRow>
                              ))}
                          </TableBody>
                        </Table>
                      </div>

                      {/* Distribuição entre projetos */}
                      <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                        <h4 className="font-semibold text-blue-900 mb-3">Distribuição por Projeto</h4>
                        <div className="space-y-2">
                          {getCompanyPaymentHistory(viewingPayments.id).length > 0 && 
                           getCompanyLinkedProjects(viewingPayments.id).length > 0 ? (
                            (() => {
                              const linkedProjects = getCompanyLinkedProjects(viewingPayments.id);
                              const totalPaid = getCompanyPaymentHistory(viewingPayments.id).reduce((sum, p) => sum + (p.amount || 0), 0);
                              const amountPerProject = totalPaid / linkedProjects.length;

                              return linkedProjects.map((project) => (
                                <div key={project.id} className="flex justify-between items-center p-2 bg-white rounded border border-blue-100">
                                  <span className="text-sm text-slate-700">{project.name}</span>
                                  <span className="font-medium text-blue-600">{formatCurrency(amountPerProject)}</span>
                                </div>
                              ));
                            })()
                          ) : (
                            <div className="text-sm text-blue-700">Nenhum projeto vinculado para distribuição</div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Payment Dialog */}
      <Dialog open={!!showPaymentDialog} onOpenChange={() => setShowPaymentDialog(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Registrar Pagamento - {showPaymentDialog?.name}</DialogTitle>
          </DialogHeader>
          <PartnerCompanyPaymentForm
            onSubmit={(data) => createPaymentMutation.mutate(data)}
            onCancel={() => setShowPaymentDialog(null)}
            isLoading={createPaymentMutation.isPending}
          />
        </DialogContent>
      </Dialog>

      {/* Edit Payment Dialog */}
      <Dialog open={!!editingPayment} onOpenChange={() => setEditingPayment(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Editar Pagamento</DialogTitle>
          </DialogHeader>
          {editingPayment && (
            <PartnerCompanyPaymentForm
              payment={editingPayment}
              onSubmit={(data) => updatePaymentMutation.mutate({ id: editingPayment.id, data })}
              onCancel={() => setEditingPayment(null)}
              isLoading={updatePaymentMutation.isPending}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deletingCompany} onOpenChange={() => setDeletingCompany(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir empresa</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir a empresa "{deletingCompany?.name}"? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 hover:bg-red-700"
              onClick={() => deleteMutation.mutate(deletingCompany.id)}
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Payment Confirmation */}
      <AlertDialog open={!!deletingPayment} onOpenChange={() => setDeletingPayment(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir este pagamento? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 hover:bg-red-700"
              onClick={() => deletePaymentMutation.mutate(deletingPayment.id)}
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      </div>
      );
      }