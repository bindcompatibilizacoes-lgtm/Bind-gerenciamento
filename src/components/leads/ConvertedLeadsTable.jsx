import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, DollarSign } from "lucide-react";

const SOURCE_LABELS = {
  indicacao: "Indicação",
  instagram: "Instagram",
  site: "Site",
  linkedin: "LinkedIn",
  evento: "Evento",
  outro: "Outro"
};

export default function ConvertedLeadsTable({ leads }) {
  const converted = leads
    .filter(l => l.stage === "convertido")
    .sort((a, b) => new Date(b.conversion_date || b.created_date) - new Date(a.conversion_date || a.created_date));

  const totalClosed = converted.reduce((sum, l) => sum + (l.closed_value || 0), 0);
  const totalEstimated = converted.reduce((sum, l) => sum + (l.estimated_value || 0), 0);

  const formatCurrency = (val) =>
    val ? `R$ ${val.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}` : "—";

  const formatDate = (dateStr) => {
    if (!dateStr) return "—";
    const d = new Date(dateStr + "T12:00:00");
    return format(d, "dd/MM/yyyy", { locale: ptBR });
  };

  return (
    <div className="space-y-4">
      {/* Resumo */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-lg border border-slate-200 p-4">
          <div className="flex items-center gap-2 text-slate-500 text-sm mb-1">
            <TrendingUp className="w-4 h-4" /> Total Convertidos
          </div>
          <p className="text-2xl font-bold text-slate-900">{converted.length}</p>
        </div>
        <div className="bg-white rounded-lg border border-slate-200 p-4">
          <div className="flex items-center gap-2 text-slate-500 text-sm mb-1">
            <DollarSign className="w-4 h-4" /> Valor Fechado Total
          </div>
          <p className="text-2xl font-bold text-green-600">{formatCurrency(totalClosed)}</p>
        </div>
        <div className="bg-white rounded-lg border border-slate-200 p-4">
          <div className="flex items-center gap-2 text-slate-500 text-sm mb-1">
            <DollarSign className="w-4 h-4" /> Valor Estimado Total
          </div>
          <p className="text-2xl font-bold text-blue-600">{formatCurrency(totalEstimated)}</p>
        </div>
      </div>

      {/* Tabela */}
      <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead className="font-semibold">Data de Conversão</TableHead>
                <TableHead className="font-semibold">Mês/Ano</TableHead>
                <TableHead className="font-semibold">Nome</TableHead>
                <TableHead className="font-semibold">Empresa</TableHead>
                <TableHead className="font-semibold">Origem</TableHead>
                <TableHead className="font-semibold">Responsável</TableHead>
                <TableHead className="font-semibold text-right">Valor Estimado</TableHead>
                <TableHead className="font-semibold text-right">Valor Fechado</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {converted.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-10 text-slate-400">
                    Nenhum lead convertido ainda
                  </TableCell>
                </TableRow>
              ) : (
                converted.map(lead => {
                  const dateStr = lead.conversion_date || lead.created_date?.split("T")[0];
                  const d = dateStr ? new Date(dateStr + "T12:00:00") : null;
                  const mesAno = d ? format(d, "MMMM/yyyy", { locale: ptBR }) : "—";

                  return (
                    <TableRow key={lead.id} className="hover:bg-slate-50">
                      <TableCell className="font-mono text-sm">{formatDate(dateStr)}</TableCell>
                      <TableCell className="text-sm capitalize text-slate-600">{mesAno}</TableCell>
                      <TableCell className="font-medium">{lead.name}</TableCell>
                      <TableCell className="text-sm text-slate-600">{lead.company || "—"}</TableCell>
                      <TableCell>
                        {lead.source ? (
                          <Badge variant="outline" className="text-xs">
                            {SOURCE_LABELS[lead.source] || lead.source}
                          </Badge>
                        ) : "—"}
                      </TableCell>
                      <TableCell className="text-sm text-slate-600">{lead.responsible || "—"}</TableCell>
                      <TableCell className="text-right text-sm text-slate-600">{formatCurrency(lead.estimated_value)}</TableCell>
                      <TableCell className="text-right text-sm font-semibold text-green-700">{formatCurrency(lead.closed_value)}</TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}