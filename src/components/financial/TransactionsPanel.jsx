import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowDownCircle, ArrowUpCircle, Plus, Pencil, Trash2, FileText, ChevronDown, ChevronUp } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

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

export default function TransactionsPanel({
  payments,
  partnerCompanyPayments,
  projects,
  clients,
  professionals,
  partnerCompanies,
  onNewTransaction,
  onEditPayment,
  onDeletePayment,
}) {
  const [viewMode, setViewMode] = useState("all"); // all | monthly | annual
  const [selectedYear, setSelectedYear] = useState(String(new Date().getFullYear()));
  const [selectedMonth, setSelectedMonth] = useState(String(new Date().getMonth() + 1).padStart(2, "0"));
  const [expandedMonths, setExpandedMonths] = useState({});
  const [typeFilter, setTypeFilter] = useState("all"); // all | received | paid

  const getProjectName = (id) => projects.find(p => p.id === id)?.name || "—";
  const getClientName = (id) => clients.find(c => c.id === id)?.name || "—";
  const getProfName = (id) => professionals.find(p => p.id === id)?.name || "—";
  const getPartnerName = (id) => partnerCompanies.find(c => c.id === id)?.name || null;

  // Unify all transactions: Payment records + PartnerCompanyPayments
  const allTransactions = useMemo(() => {
    const existingProjectIds = new Set(projects.map(p => p.id));
    const partnerCompanyProjectIds = new Set(
      projects.filter(p => p.partner_company_id).map(p => p.id)
    );
    const fromPayments = payments.filter(p => {
      // Exclude if linked to a partner_company directly
      if (p.type === "received_from_client" && p.partner_company_id) return false;
      // Exclude if project belongs to a partner company
      if (p.type === "received_from_client" && partnerCompanyProjectIds.has(p.project_id)) return false;
      // Exclude received_from_client payments with no valid project (orphaned/deleted project)
      if (p.type === "received_from_client" && !existingProjectIds.has(p.project_id)) return false;
      return true;
    }).map(p => ({
      id: p.id,
      date: p.payment_date,
      amount: p.amount || 0,
      type: p.type === "received_from_client" ? "received" : "paid",
      source: "payment",
      projectName: getProjectName(p.project_id),
      clientName: p.client_id ? getClientName(p.client_id) : null,
      professionalName: p.professional_id ? getProfName(p.professional_id) : null,
      partnerCompanyName: p.partner_company_id ? getPartnerName(p.partner_company_id) : null,
      method: p.payment_method,
      receipt: p.receipt_file_url,
      notes: p.notes,
      raw: p,
    }));

    const fromPartnerPayments = partnerCompanyPayments.map(p => ({
      id: "pcp_" + p.id,
      date: p.payment_date,
      amount: p.amount || 0,
      type: "received",
      source: "partner_company",
      projectName: null,
      clientName: null,
      professionalName: null,
      partnerCompanyName: getPartnerName(p.partner_company_id),
      method: p.payment_method,
      receipt: null,
      notes: p.notes,
      raw: p,
    }));

    return [...fromPayments, ...fromPartnerPayments].sort(
      (a, b) => new Date(b.date) - new Date(a.date)
    );
  }, [payments, partnerCompanyPayments, projects, clients, professionals, partnerCompanies]);

  // Available years
  const years = useMemo(() => {
    const ys = new Set(allTransactions.map(t => t.date?.substring(0, 4)).filter(Boolean));
    ys.add(String(new Date().getFullYear()));
    return [...ys].sort((a, b) => b - a);
  }, [allTransactions]);

  // Filter by type
  const typeFiltered = useMemo(() => {
    if (typeFilter === "received") return allTransactions.filter(t => t.type === "received");
    if (typeFilter === "paid") return allTransactions.filter(t => t.type === "paid");
    return allTransactions;
  }, [allTransactions, typeFilter]);

  // Filter by selected period
  const filtered = useMemo(() => {
    if (viewMode === "monthly") {
      return typeFiltered.filter(t => {
        if (!t.date) return false;
        return t.date.startsWith(`${selectedYear}-${selectedMonth}`);
      });
    }
    if (viewMode === "annual") {
      return typeFiltered.filter(t => t.date?.startsWith(selectedYear));
    }
    return typeFiltered;
  }, [typeFiltered, viewMode, selectedYear, selectedMonth]);

  // Group by month for annual view
  const groupedByMonth = useMemo(() => {
    if (viewMode !== "annual") return null;
    const groups = {};
    filtered.forEach(t => {
      const key = t.date?.substring(0, 7); // YYYY-MM
      if (!key) return;
      if (!groups[key]) groups[key] = [];
      groups[key].push(t);
    });
    return Object.entries(groups).sort(([a], [b]) => b.localeCompare(a));
  }, [filtered, viewMode]);

  const totalReceived = filtered.filter(t => t.type === "received").reduce((s, t) => s + t.amount, 0);
  const totalPaid = filtered.filter(t => t.type === "paid").reduce((s, t) => s + t.amount, 0);

  const toggleMonth = (key) => setExpandedMonths(prev => ({ ...prev, [key]: !prev[key] }));

  const TransactionRow = ({ t }) => (
    <div className={`p-3 rounded-lg border flex justify-between items-start gap-2 ${
      t.type === "received"
        ? "bg-green-50 border-green-200"
        : "bg-red-50 border-red-200"
    }`}>
      <div className="flex items-start gap-2 flex-1 min-w-0">
        {t.type === "received"
          ? <ArrowDownCircle className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
          : <ArrowUpCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />}
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-900 truncate">
            {t.partnerCompanyName
              ? <span className="text-purple-700">{t.partnerCompanyName}{t.source === "partner_company" ? " (Empresa Parceira)" : ""}</span>
              : t.projectName}
          </p>
          {t.clientName && (
            <p className="text-xs text-slate-500">Cliente: {t.clientName}</p>
          )}
          {t.professionalName && (
            <p className="text-xs text-slate-500">Profissional: {t.professionalName}</p>
          )}
          <p className="text-xs text-slate-500">
            {t.date ? format(new Date(t.date), "dd/MM/yyyy", { locale: ptBR }) : "—"}
            {t.method ? ` • ${paymentMethodLabels[t.method] || t.method}` : ""}
          </p>
          {t.receipt && (
            <a href={t.receipt} target="_blank" rel="noopener noreferrer"
              className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 mt-0.5">
              <FileText className="w-3 h-3" /> Comprovante
            </a>
          )}
        </div>
      </div>
      <div className="flex items-center gap-1 flex-shrink-0">
        <span className={`font-semibold text-sm ${t.type === "received" ? "text-green-700" : "text-red-700"}`}>
          {formatCurrency(t.amount)}
        </span>
        {t.source === "payment" && (
          <div className="flex gap-0.5">
            <Button variant="ghost" size="icon" className="h-6 w-6"
              onClick={() => onEditPayment(t.raw)}>
              <Pencil className="w-3 h-3" />
            </Button>
            <Button variant="ghost" size="icon" className="h-6 w-6 text-red-600"
              onClick={() => onDeletePayment(t.raw)}>
              <Trash2 className="w-3 h-3" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="space-y-5">
      {/* Controls */}
      <div className="flex flex-wrap gap-3 items-center justify-between">
        <div className="flex gap-2 flex-wrap">
          {/* View mode */}
          <div className="flex rounded-lg border border-slate-200 overflow-hidden bg-white">
            {[["all", "Todas"], ["monthly", "Mensal"], ["annual", "Anual"]].map(([v, l]) => (
              <button key={v} onClick={() => setViewMode(v)}
                className={`px-3 py-1.5 text-sm font-medium transition-colors ${
                  viewMode === v ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-50"
                }`}>
                {l}
              </button>
            ))}
          </div>

          {/* Year picker */}
          {(viewMode === "annual" || viewMode === "monthly") && (
            <Select value={selectedYear} onValueChange={setSelectedYear}>
              <SelectTrigger className="w-28 h-9 bg-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {years.map(y => <SelectItem key={y} value={y}>{y}</SelectItem>)}
              </SelectContent>
            </Select>
          )}

          {/* Month picker */}
          {viewMode === "monthly" && (
            <Select value={selectedMonth} onValueChange={setSelectedMonth}>
              <SelectTrigger className="w-36 h-9 bg-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Array.from({ length: 12 }, (_, i) => {
                  const m = String(i + 1).padStart(2, "0");
                  const label = format(new Date(`2024-${m}-01`), "MMMM", { locale: ptBR });
                  return <SelectItem key={m} value={m}>{label.charAt(0).toUpperCase() + label.slice(1)}</SelectItem>;
                })}
              </SelectContent>
            </Select>
          )}

          {/* Type filter */}
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-36 h-9 bg-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os tipos</SelectItem>
              <SelectItem value="received">Recebidos</SelectItem>
              <SelectItem value="paid">Pagos</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Button onClick={onNewTransaction}>
          <Plus className="w-4 h-4 mr-2" />
          Nova transação
        </Button>
      </div>

      {/* Summary row */}
      <div className="grid grid-cols-3 gap-3">
        <Card className="p-3">
          <p className="text-xs text-slate-500 mb-1">Recebido no período</p>
          <p className="text-lg font-bold text-green-600">{formatCurrency(totalReceived)}</p>
        </Card>
        <Card className="p-3">
          <p className="text-xs text-slate-500 mb-1">Pago no período</p>
          <p className="text-lg font-bold text-red-600">{formatCurrency(totalPaid)}</p>
        </Card>
        <Card className="p-3">
          <p className="text-xs text-slate-500 mb-1">Saldo do período</p>
          <p className={`text-lg font-bold ${totalReceived - totalPaid >= 0 ? "text-blue-600" : "text-orange-600"}`}>
            {formatCurrency(totalReceived - totalPaid)}
          </p>
        </Card>
      </div>

      {/* Transactions */}
      {viewMode === "annual" && groupedByMonth ? (
        <div className="space-y-3">
          {groupedByMonth.length === 0 && (
            <Card className="p-6 text-center text-slate-500">Nenhuma transação encontrada</Card>
          )}
          {groupedByMonth.map(([monthKey, txs]) => {
            const isOpen = expandedMonths[monthKey] !== false; // default open
            const mReceived = txs.filter(t => t.type === "received").reduce((s, t) => s + t.amount, 0);
            const mPaid = txs.filter(t => t.type === "paid").reduce((s, t) => s + t.amount, 0);
            const label = format(new Date(monthKey + "-01"), "MMMM yyyy", { locale: ptBR });
            return (
              <Card key={monthKey}>
                <button
                  className="w-full flex items-center justify-between p-4 text-left hover:bg-slate-50 rounded-t-lg"
                  onClick={() => toggleMonth(monthKey)}
                >
                  <div className="flex items-center gap-4">
                    <span className="font-semibold text-slate-900 capitalize">{label}</span>
                    <Badge variant="outline" className="text-green-700 border-green-300">
                      +{formatCurrency(mReceived)}
                    </Badge>
                    <Badge variant="outline" className="text-red-700 border-red-300">
                      -{formatCurrency(mPaid)}
                    </Badge>
                    <span className="text-sm text-slate-500">{txs.length} transações</span>
                  </div>
                  {isOpen ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                </button>
                {isOpen && (
                  <CardContent className="pt-0 space-y-2">
                    {txs.map(t => <TransactionRow key={t.id} t={t} />)}
                  </CardContent>
                )}
              </Card>
            );
          })}
        </div>
      ) : (
        <Card>
          <CardContent className="pt-4 space-y-2">
            {filtered.length === 0 ? (
              <p className="text-center text-slate-500 py-6">Nenhuma transação encontrada</p>
            ) : (
              filtered.map(t => <TransactionRow key={t.id} t={t} />)
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}