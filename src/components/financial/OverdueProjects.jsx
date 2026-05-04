import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertTriangle, Building2, User } from "lucide-react";

const formatCurrency = (value) =>
  `R$ ${(value || 0).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`;

export default function OverdueProjects({ projects, payments, partnerCompanyPayments, clients, partnerCompanies }) {
  // Calcular projetos com valores pendentes
  const overdueProjects = projects
    .filter((project) => project.status !== "cancelled")
    .map((project) => {
      const projectValue = project.project_value || 0;

      // Calcular recebido — mesmo lógica do ProjectForm
      let totalReceived;
      if (project.partner_company_id) {
        // Projetos de empresa parceira: dividir pagamentos recebidos da parceira igualmente
        const linkedProjects = projects.filter(p => p.partner_company_id === project.partner_company_id);
        const totalPartnerPaid = partnerCompanyPayments
          .filter(p => p.partner_company_id === project.partner_company_id)
          .reduce((sum, p) => sum + (p.amount || 0), 0);
        totalReceived = linkedProjects.length > 0 ? totalPartnerPaid / linkedProjects.length : 0;
      } else {
        // Projetos diretos: usar o campo received_from_client salvo
        totalReceived = project.received_from_client || 0;
      }

      const stillToReceive = projectValue > 0 ? projectValue - totalReceived : 0;

      const client = clients.find((c) => c.id === project.client_id);
      const partnerCompany = project.partner_company_id
        ? partnerCompanies.find((c) => c.id === project.partner_company_id)
        : null;

      return {
        project,
        client,
        partnerCompany,
        stillToReceive,
        totalReceived,
        projectValue,
      };
    })
    .filter((item) => item.stillToReceive > 0.01);

  const totalPendingReceive = overdueProjects.reduce((sum, i) => sum + i.stillToReceive, 0);

  return (
    <div className="space-y-6">
      {/* Resumo */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
      </div>

      {/* Lista de projetos */}
      {overdueProjects.length === 0 ? (
        <Card className="p-10 text-center">
          <p className="text-green-600 font-medium text-lg">Nenhum projeto com pagamentos pendentes!</p>
          <p className="text-slate-500 text-sm mt-1">Todos os projetos estão em dia.</p>
        </Card>
      ) : (
        <div className="space-y-3">
          {overdueProjects.map(({ project, client, partnerCompany, stillToReceive, totalReceived, projectValue }) => (
            <Card key={project.id} className="border-amber-200">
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

                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 min-w-[160px]">
                    <div className="flex items-center gap-1 mb-1">
                      <AlertTriangle className="w-3 h-3 text-amber-600" />
                      <p className="text-xs text-amber-700 font-medium">A receber</p>
                    </div>
                    <p className="text-sm font-bold text-amber-800">{formatCurrency(stillToReceive)}</p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {formatCurrency(totalReceived)} / {formatCurrency(projectValue)}
                    </p>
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