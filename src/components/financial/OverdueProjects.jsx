import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertTriangle, Building2, User } from "lucide-react";

const formatCurrency = (value) =>
  `R$ ${(value || 0).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`;

export default function OverdueProjects({ projects, payments, partnerCompanyPayments, clients, partnerCompanies }) {
  // Calcular projetos com valores pendentes
  const overdueProjects = projects
    .map((project) => {
      const projectValue = project.project_value || 0;
      const professionalCost = project.professional_cost || 0;

      // Calcular recebido
      let totalReceived = payments
        .filter((p) => p.project_id === project.id && p.type === "received_from_client" && !p.partner_company_id)
        .reduce((sum, p) => sum + (p.amount || 0), 0);

      if (project.partner_company_id) {
        const linkedProjects = projects.filter((p) => p.partner_company_id === project.partner_company_id);
        const totalPartnerPaid =
          partnerCompanyPayments
            .filter((p) => p.partner_company_id === project.partner_company_id)
            .reduce((sum, p) => sum + (p.amount || 0), 0) +
          payments
            .filter((p) => p.type === "received_from_client" && p.partner_company_id === project.partner_company_id)
            .reduce((sum, p) => sum + (p.amount || 0), 0);
        if (linkedProjects.length > 0) {
          totalReceived += totalPartnerPaid / linkedProjects.length;
        }
      }

      // Calcular pago a profissionais
      const totalPaid = payments
        .filter((p) => p.project_id === project.id && p.type === "paid_to_professional")
        .reduce((sum, p) => sum + (p.amount || 0), 0);

      const stillToReceive = projectValue > 0 ? projectValue - totalReceived : 0;
      const stillToPay = professionalCost > 0 ? professionalCost - totalPaid : 0;

      const client = clients.find((c) => c.id === project.client_id);
      const partnerCompany = project.partner_company_id
        ? partnerCompanies.find((c) => c.id === project.partner_company_id)
        : null;

      return {
        project,
        client,
        partnerCompany,
        stillToReceive,
        stillToPay,
        totalReceived,
        totalPaid,
        projectValue,
        professionalCost,
      };
    })
    .filter((item) => item.stillToReceive > 0.01 || item.stillToPay > 0.01);

  const totalPendingReceive = overdueProjects.reduce((sum, i) => sum + i.stillToReceive, 0);
  const totalPendingPay = overdueProjects.reduce((sum, i) => sum + i.stillToPay, 0);

  return (
    <div className="space-y-6">
      {/* Resumo */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-red-200 bg-red-50">
          <CardContent className="pt-4">
            <p className="text-sm text-red-700 font-medium">Projetos em atraso</p>
            <p className="text-3xl font-bold text-red-800">{overdueProjects.length}</p>
          </CardContent>
        </Card>
        <Card className="border-amber-200 bg-amber-50">
          <CardContent className="pt-4">
            <p className="text-sm text-amber-700 font-medium">Total a receber</p>
            <p className="text-2xl font-bold text-amber-800">{formatCurrency(totalPendingReceive)}</p>
          </CardContent>
        </Card>
        <Card className="border-orange-200 bg-orange-50">
          <CardContent className="pt-4">
            <p className="text-sm text-orange-700 font-medium">Total a pagar profissionais</p>
            <p className="text-2xl font-bold text-orange-800">{formatCurrency(totalPendingPay)}</p>
          </CardContent>
        </Card>
      </div>

      {/* Lista de projetos */}
      {overdueProjects.length === 0 ? (
        <Card className="p-10 text-center">
          <p className="text-green-600 font-medium text-lg">Nenhum projeto com pagamentos pendentes!</p>
          <p className="text-slate-500 text-sm mt-1">Todos os projetos estão em dia.</p>
        </Card>
      ) : (
        <div className="space-y-3">
          {overdueProjects.map(({ project, client, partnerCompany, stillToReceive, stillToPay, totalReceived, totalPaid, projectValue, professionalCost }) => (
            <Card key={project.id} className="border-red-200">
              <CardContent className="pt-4">
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <h3 className="font-semibold text-slate-900">{project.name}</h3>
                      {partnerCompany && (
                        <Badge variant="outline" className="text-purple-700 border-purple-300 flex items-center gap-1">
                          <Building2 className="w-3 h-3" />
                          {partnerCompany.name}
                        </Badge>
                      )}
                      {client && (
                        <Badge variant="outline" className="text-slate-600 flex items-center gap-1">
                          <User className="w-3 h-3" />
                          {client.name}
                        </Badge>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3">
                    {stillToReceive > 0.01 && (
                      <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 min-w-[160px]">
                        <div className="flex items-center gap-1 mb-1">
                          <AlertTriangle className="w-3 h-3 text-amber-600" />
                          <p className="text-xs text-amber-700 font-medium">A receber do cliente</p>
                        </div>
                        <p className="text-sm font-bold text-amber-800">{formatCurrency(stillToReceive)}</p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {formatCurrency(totalReceived)} / {formatCurrency(projectValue)}
                        </p>
                      </div>
                    )}
                    {stillToPay > 0.01 && (
                      <div className="bg-red-50 border border-red-200 rounded-lg p-3 min-w-[160px]">
                        <div className="flex items-center gap-1 mb-1">
                          <AlertTriangle className="w-3 h-3 text-red-600" />
                          <p className="text-xs text-red-700 font-medium">A pagar profissional</p>
                        </div>
                        <p className="text-sm font-bold text-red-800">{formatCurrency(stillToPay)}</p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {formatCurrency(totalPaid)} / {formatCurrency(professionalCost)}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}