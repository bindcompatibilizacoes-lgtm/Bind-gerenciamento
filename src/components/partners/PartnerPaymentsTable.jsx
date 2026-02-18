import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Pencil, Trash2 } from "lucide-react";

const paymentMethodLabels = {
  transfer: "Transferência",
  pix: "PIX",
  cash: "Dinheiro",
  check: "Cheque",
  card: "Cartão",
  boleto: "Boleto"
};

export default function PartnerPaymentsTable({ payments, onEdit, onDelete, formatCurrency }) {
  if (payments.length === 0) {
    return (
      <div className="text-center py-6 text-slate-500 bg-slate-50 rounded-lg">
        Nenhum pagamento registrado
      </div>
    );
  }

  return (
    <div className="border rounded-lg overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-slate-50">
            <TableHead>Data</TableHead>
            <TableHead className="text-right">Valor</TableHead>
            <TableHead>Método</TableHead>
            <TableHead>Observações</TableHead>
            <TableHead className="text-center">Ações</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {payments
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
                  {paymentMethodLabels[payment.payment_method] || payment.payment_method || '—'}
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
                      onClick={() => onEdit(payment)}
                    >
                      <Pencil className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                      onClick={() => onDelete(payment)}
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
  );
}