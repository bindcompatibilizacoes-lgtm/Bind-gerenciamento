import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { AlertTriangle, User, Building2 } from "lucide-react";

const formatCurrency = (value) =>
  `R$ ${(value || 0).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`;

export default function ProfessionalPaymentsDue({ projects, professionals, clients, partnerCompanies }) {
  // Montar lista de pendências por disciplina/profissional
  const pendingItems = [];

  projects.filter((p) => p.status !== "cancelled").forEach((project) => {
    const client = clients.find((c) => c.id === project.client_id);
    const partnerCompany = project.partner_company_id
      ? partnerCompanies.find((c) => c.id === project.partner_company_id)
      : null;

    (project.discipline_professionals || []).forEach((dp) => {
      const cost = Number(dp.professional_cost) || 0;
      const paid = Number(dp.paid_amount) || 0;
      const pending = cost - paid;

      if (pending > 0.01 && dp.professional_id) {
        const professional = professionals.find((p) => p.id === dp.professional_id);
        pendingItems.push({
          project,
          client,
          partnerCompany,
          professional,
          discipline: dp.discipline,
          cost,
          paid,
          pending,
        });
      }
    });
  });

  // Agrupar por profissional
  const byProfessional = {};
  pendingItems.forEach((item) => {
    const key = item.professional?.id || "unknown";
    if (!byProfessional[key]) {
      byProfessional[key] = { professional: item.professional, items: [], total: 0 };
    }
    byProfessional[key].items.push(item);
    byProfessional[key].total += item.pending;
  });

  const groups = Object.values(byProfessional).sort((a, b) => b.total - a.total);
  const totalPending = groups.reduce((sum, g) => sum + g.total, 0);

  const disciplineLabels = {
    architectural: "Arquitetura",
    architecture: "Arquitetura",
    architectural_survey: "Levantamento arquitetônico",
    structural: "Estrutural",
    electrical: "Elétrico",
    hydrosanitary: "Hidrossanitário",
    fireprotection: "Prev. incêndio",
    fire_protection: "Prev. incêndio",
    lighting: "Luminotécnico",
    hvac: "HVAC",
    landscaping: "Paisagismo",
    survey: "Sondagem",
    topography: "Topografia",
    foundation: "Fundação",
    interiors: "Interiores",
    interior: "Interiores",
    compatibility: "Compatibilização",
    structural_engineering: "Estrutural",
    hydraulic: "Hidrossanitário",
    hydraulics: "Hidrossanitário",
    plumbing: "Hidrossanitário",
  };

  return (
    <div className="space-y-6">
      {/* Resumo */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="border-red-200 bg-red-50">
          <CardContent className="pt-4">
            <p className="text-sm text-red-700 font-medium">Profissionais com pagamento pendente</p>
            <p className="text-3xl font-bold text-red-800">{groups.length}</p>
          </CardContent>
        </Card>
        <Card className="border-orange-200 bg-orange-50">
          <CardContent className="pt-4">
            <p className="text-sm text-orange-700 font-medium">Total a pagar profissionais</p>
            <p className="text-2xl font-bold text-orange-800">{formatCurrency(totalPending)}</p>
          </CardContent>
        </Card>
      </div>

      {/* Lista por profissional */}
      {groups.length === 0 ? (
        <Card className="p-10 text-center">
          <p className="text-green-600 font-medium text-lg">Nenhum pagamento pendente a profissionais!</p>
          <p className="text-slate-500 text-sm mt-1">Todos os profissionais estão pagos.</p>
        </Card>
      ) : (
        <div className="space-y-4">
          {groups.map(({ professional, items, total }) => (
            <Card key={professional?.id || "unknown"} className="border-orange-200">
              <CardContent className="pt-4 space-y-3">
                {/* Header do profissional */}
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center">
                      <User className="w-4 h-4 text-orange-600" />
                    </div>
                    <span className="font-semibold text-slate-900">
                      {professional?.name || "Profissional não encontrado"}
                    </span>
                  </div>
                  <div className="bg-orange-50 border border-orange-200 rounded-lg px-3 py-1.5 text-right">
                    <p className="text-xs text-orange-700 font-medium">Total a pagar</p>
                    <p className="text-base font-bold text-orange-800">{formatCurrency(total)}</p>
                  </div>
                </div>

                {/* Lista de projetos deste profissional */}
                <div className="space-y-2 pl-10">
                  {items.map((item, idx) => (
                    <div key={idx} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2 bg-slate-50 rounded-lg border border-slate-200">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-medium text-slate-800">{item.project.name}</span>
                        {item.discipline && (
                          <Badge variant="outline" className="text-xs text-slate-600">
                            {disciplineLabels[item.discipline] || item.discipline}
                          </Badge>
                        )}
                        {item.partnerCompany && (
                          <Badge variant="outline" className="text-xs text-purple-700 border-purple-300 flex items-center gap-1">
                            <Building2 className="w-3 h-3" />
                            {item.partnerCompany.name}
                          </Badge>
                        )}
                        {item.client && (
                          <Badge variant="outline" className="text-xs text-slate-500 flex items-center gap-1">
                            <User className="w-3 h-3" />
                            {item.client.name}
                          </Badge>
                        )}
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-sm font-bold text-red-700 flex items-center gap-1 justify-end">
                          <AlertTriangle className="w-3 h-3" />
                          {formatCurrency(item.pending)}
                        </p>
                        <p className="text-xs text-slate-400">
                          {formatCurrency(item.paid)} / {formatCurrency(item.cost)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}