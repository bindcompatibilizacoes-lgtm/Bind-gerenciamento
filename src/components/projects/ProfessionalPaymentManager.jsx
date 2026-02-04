import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CurrencyInput } from "@/components/ui/currency-input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Pencil, DollarSign } from "lucide-react";

const disciplineLabels = {
  architecture: "Arquitetura",
  structural: "Estrutural",
  hydrosanitary: "Hidrossanitário",
  electrical: "Elétrico",
  survey: "Sondagem",
  topography: "Topografia"
};

export default function ProfessionalPaymentManager({ project, professionals, onUpdate }) {
  const [editingDiscipline, setEditingDiscipline] = useState(null);
  const [editValues, setEditValues] = useState({ professional_cost: 0, paid_amount: 0 });

  const getProfessionalName = (professionalId) => {
    const professional = professionals.find(p => p.id === professionalId);
    return professional?.name || "—";
  };

  const handleEdit = (dp) => {
    setEditingDiscipline(dp);
    setEditValues({
      professional_cost: dp.professional_cost || 0,
      paid_amount: dp.paid_amount || 0
    });
  };

  const handleSave = () => {
    if (!editingDiscipline) return;

    const updatedDisciplineProfessionals = project.discipline_professionals.map(dp =>
      dp.discipline === editingDiscipline.discipline
        ? {
            ...dp,
            professional_cost: Number(editValues.professional_cost),
            paid_amount: Number(editValues.paid_amount)
          }
        : dp
    );

    const totalCost = updatedDisciplineProfessionals.reduce((sum, dp) => 
      sum + (Number(dp.professional_cost) || 0), 0);
    const totalPaid = updatedDisciplineProfessionals.reduce((sum, dp) => 
      sum + (Number(dp.paid_amount) || 0), 0);

    onUpdate({
      discipline_professionals: updatedDisciplineProfessionals,
      professional_cost: totalCost,
      paid_to_professional: totalPaid
    });

    setEditingDiscipline(null);
  };

  const totalCost = project.discipline_professionals?.reduce((sum, dp) => 
    sum + (Number(dp.professional_cost) || 0), 0) || 0;
  const totalPaid = project.discipline_professionals?.reduce((sum, dp) => 
    sum + (Number(dp.paid_amount) || 0), 0) || 0;
  const totalPending = totalCost - totalPaid;

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="w-5 h-5" />
            Pagamentos por Disciplina
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {project.discipline_professionals?.map((dp, idx) => {
              const cost = Number(dp.professional_cost) || 0;
              const paid = Number(dp.paid_amount) || 0;
              const pending = cost - paid;

              return (
                <div key={idx} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant="outline" className="text-xs">
                        {disciplineLabels[dp.discipline]}
                      </Badge>
                      <span className="text-sm font-medium">
                        {getProfessionalName(dp.professional_id)}
                      </span>
                    </div>
                    <div className="flex gap-4 text-xs text-slate-600">
                      <span>Custo: <strong className="text-slate-900">R$ {cost.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</strong></span>
                      <span>Pago: <strong className="text-green-600">R$ {paid.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</strong></span>
                      <span>Pendente: <strong className="text-red-600">R$ {pending.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</strong></span>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleEdit(dp)}
                  >
                    <Pencil className="w-4 h-4" />
                  </Button>
                </div>
              );
            })}

            <div className="pt-3 border-t flex justify-between text-sm font-semibold">
              <span>Total:</span>
              <div className="flex gap-4">
                <span>R$ {totalCost.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                <span className="text-green-600">R$ {totalPaid.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                <span className="text-red-600">R$ {totalPending.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Dialog open={!!editingDiscipline} onOpenChange={() => setEditingDiscipline(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Editar valores - {editingDiscipline && disciplineLabels[editingDiscipline.discipline]}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label className="text-sm text-slate-600 mb-2">Profissional</Label>
              <p className="font-medium">{editingDiscipline && getProfessionalName(editingDiscipline.professional_id)}</p>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="cost">Valor a pagar (R$)</Label>
              <CurrencyInput
                id="cost"
                value={editValues.professional_cost}
                onChange={(value) => setEditValues({ ...editValues, professional_cost: value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="paid">Valor pago (R$)</Label>
              <CurrencyInput
                id="paid"
                value={editValues.paid_amount}
                onChange={(value) => setEditValues({ ...editValues, paid_amount: value })}
              />
            </div>

            <div className="pt-2 text-sm">
              <span className="text-slate-600">Pendente: </span>
              <span className="font-semibold text-red-600">
                R$ {(Number(editValues.professional_cost) - Number(editValues.paid_amount)).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </span>
            </div>

            <div className="flex gap-3 justify-end pt-4">
              <Button variant="outline" onClick={() => setEditingDiscipline(null)}>
                Cancelar
              </Button>
              <Button onClick={handleSave}>
                Salvar
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}