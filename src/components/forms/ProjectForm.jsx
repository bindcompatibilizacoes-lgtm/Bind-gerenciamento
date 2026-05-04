import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CurrencyInput } from "@/components/ui/currency-input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Loader2, X, Plus } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";

const disciplineLabels = {
  architectural: "Arquitetura",
  architecture: "Arquitetura",
  architectural_survey: "Levantamento arquitetônico",
  structural: "Estrutural",
  electrical: "Elétrico",
  hydrosanitary: "Hidrossanitário",
  fireprotection: "Prevenção de incêndio",
  fire_protection: "Prevenção de incêndio",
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

const statuses = [
  { value: "pending", label: "Aguardando início" },
  { value: "in_progress", label: "Em andamento" },
  { value: "cancelled", label: "Projeto cancelado" },
  { value: "review", label: "Em revisão" },
  { value: "completed", label: "Concluído" }
];

export default function ProjectForm({ project, clients, professionals, partnerCompanies = [], onSubmit, onCancel, isLoading }) {
  // Obter disciplinas disponíveis baseado nos profissionais cadastrados
  const availableDisciplines = React.useMemo(() => {
    const uniqueDisciplines = new Set();
    professionals.forEach(prof => {
      if (Array.isArray(prof.specialty)) {
        prof.specialty.forEach(spec => uniqueDisciplines.add(spec));
      } else if (prof.specialty) {
        uniqueDisciplines.add(prof.specialty);
      }
    });
    return Array.from(uniqueDisciplines)
      .map(value => ({ value, label: disciplineLabels[value] || value }))
      .sort((a, b) => a.label.localeCompare(b.label, 'pt-BR'));
  }, [professionals]);
  const [formData, setFormData] = useState({
    client_id: project?.client_id || "",
    partner_company_id: project?.partner_company_id || "",
    name: project?.name || "",
    discipline_professionals: project?.discipline_professionals || [],
    technical_registrations: project?.technical_registrations || [],
    status: project?.status || "pending",
    project_value: project?.project_value || "",
    professional_cost: project?.professional_cost || "",
    paid_to_professional: project?.paid_to_professional || 0,
    received_from_client: project?.received_from_client || 0,
    start_date: project?.start_date || "",
    deadline: project?.deadline || "",
    completion_date: project?.completion_date || "",
    description: project?.description || "",
    progress: project?.progress || 0,
    notes: project?.notes || ""
  });

  // Atualizar nome do projeto com código do cliente quando cliente é selecionado
  useEffect(() => {
    if (formData.client_id && !project) {
      const selectedClient = clients.find(c => c.id === formData.client_id);
      if (selectedClient?.client_code && !formData.name) {
        setFormData(prev => ({ ...prev, name: selectedClient.client_code }));
      }
    }
  }, [formData.client_id, clients, project]);

  const [isPartnerProject, setIsPartnerProject] = useState(!!project?.partner_company_id);
  const [hasTechnicalRegistration, setHasTechnicalRegistration] = useState(
    !!(project?.technical_registrations?.length)
  );
  const [hasInvoiceCost, setHasInvoiceCost] = useState(!!(project?.has_invoice_cost));

  // Buscar pagamentos de empresa parceira e projetos vinculados
  const { data: partnerPayments = [] } = useQuery({
    queryKey: ['partnerCompanyPayments', formData.partner_company_id],
    queryFn: () => base44.entities.PartnerCompanyPayment.filter({ partner_company_id: formData.partner_company_id }),
    enabled: isPartnerProject && !!formData.partner_company_id
  });

  const { data: allProjects = [] } = useQuery({
    queryKey: ['projects'],
    queryFn: () => base44.entities.Project.list(),
    enabled: isPartnerProject && !!formData.partner_company_id
  });

  // Calcular valor recebido automaticamente para projetos de empresa parceira
  useEffect(() => {
    if (isPartnerProject && formData.partner_company_id) {
      // Total recebido da empresa parceira (via PartnerCompanyPayment)
      const totalReceived = partnerPayments.reduce((sum, p) => sum + (p.amount || 0), 0);

      // Projetos vinculados à mesma empresa parceira
      const linkedProjects = allProjects.filter(p => p.partner_company_id === formData.partner_company_id);
      // Se for projeto novo (sem id), conta os existentes + 1
      const isNewProject = !project?.id;
      const projectCount = isNewProject ? linkedProjects.length + 1 : (linkedProjects.length > 0 ? linkedProjects.length : 1);

      const valuePerProject = projectCount > 0 ? totalReceived / projectCount : 0;

      setFormData(prev => ({
        ...prev,
        received_from_client: valuePerProject
      }));
    }
  }, [isPartnerProject, formData.partner_company_id, partnerPayments, allProjects]);

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Calcular totais das disciplinas
    const totalProfessionalCost = formData.discipline_professionals.reduce((sum, dp) => 
      sum + (Number(dp.professional_cost) || 0), 0);
    const totalPaidAmount = formData.discipline_professionals.reduce((sum, dp) => 
      sum + (Number(dp.paid_amount) || 0), 0);
    
    // Converter valores string em números em discipline_professionals
    const processedDisciplineProfessionals = formData.discipline_professionals.map(dp => ({
      ...dp,
      professional_cost: Number(dp.professional_cost) || 0,
      paid_amount: Number(dp.paid_amount) || 0
    }));
    
    const technicalRegistrationsCost = formData.technical_registrations.reduce(
      (sum, r) => sum + (Number(r.value) || 0), 0
    );
    const invoiceCost = hasInvoiceCost ? (Number(formData.project_value) || 0) * 0.065 : 0;

    onSubmit({
      ...formData,
      discipline_professionals: processedDisciplineProfessionals,
      technical_registrations: hasTechnicalRegistration ? formData.technical_registrations : [],
      has_invoice_cost: hasInvoiceCost,
      project_value: formData.project_value ? Number(formData.project_value) : null,
      professional_cost: totalProfessionalCost + technicalRegistrationsCost + invoiceCost,
      paid_to_professional: totalPaidAmount,
      received_from_client: Number(formData.received_from_client)
    });
  };

  const toggleDiscipline = (value) => {
    setFormData(prev => {
      const exists = prev.discipline_professionals.some(dp => dp.discipline === value);
      if (exists) {
        return {
          ...prev,
          discipline_professionals: prev.discipline_professionals.filter(dp => dp.discipline !== value)
        };
      } else {
        return {
          ...prev,
          discipline_professionals: [...prev.discipline_professionals, { discipline: value, professional_id: "" }]
        };
      }
    });
  };

  const updateProfessionalForDiscipline = (discipline, professionalId) => {
    setFormData(prev => ({
      ...prev,
      discipline_professionals: prev.discipline_professionals.map(dp =>
        dp.discipline === discipline ? { ...dp, professional_id: professionalId } : dp
      )
    }));
  };

  const updateDisciplineField = (discipline, field, value) => {
    setFormData(prev => ({
      ...prev,
      discipline_professionals: prev.discipline_professionals.map(dp =>
        dp.discipline === discipline ? { ...dp, [field]: value } : dp
      )
    }));
  };

  const getProfessionalForDiscipline = (discipline) => {
    const dp = formData.discipline_professionals.find(d => d.discipline === discipline);
    return dp?.professional_id || "";
  };

  const getDisciplineField = (discipline, field) => {
    const dp = formData.discipline_professionals.find(d => d.discipline === discipline);
    return dp?.[field] || "";
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="client">Cliente *</Label>
            <Select
              value={formData.client_id}
              onValueChange={(value) => setFormData({ ...formData, client_id: value })}
              required
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione o cliente" />
              </SelectTrigger>
              <SelectContent>
                {clients.map((client) => (
                  <SelectItem key={client.id} value={client.id}>
                    {client.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="name">Nome do projeto *</Label>
            <div className="flex gap-2 items-center">
              {formData.client_id && (() => {
                const client = clients.find(c => c.id === formData.client_id);
                return client?.client_code ? (
                  <span className="px-3 py-2 bg-slate-100 text-slate-700 rounded border border-slate-300 font-mono">
                    #{client.client_code}
                  </span>
                ) : null;
              })()}
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Ex: Projeto Residencial"
                required
                className="flex-1"
              />
            </div>
          </div>
        </div>

        {/* Empresa Parceira */}
        <div className="space-y-3 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <div className="flex items-center space-x-2">
            <Checkbox 
              id="isPartnerProject" 
              checked={isPartnerProject}
              onCheckedChange={(checked) => {
                setIsPartnerProject(checked);
                if (!checked) {
                  setFormData({ ...formData, partner_company_id: "" });
                }
              }}
            />
            <Label htmlFor="isPartnerProject" className="text-sm font-medium cursor-pointer">
              Projeto feito para empresa parceira
            </Label>
          </div>
          
          {isPartnerProject && (
            <div className="space-y-2 ml-6">
              <Label htmlFor="partner_company_id">Empresa Parceira *</Label>
              <Select
                value={formData.partner_company_id}
                onValueChange={(value) => setFormData({ ...formData, partner_company_id: value })}
                required={isPartnerProject}
              >
                <SelectTrigger className="bg-white">
                  <SelectValue placeholder="Selecione a empresa" />
                </SelectTrigger>
                <SelectContent>
                  {partnerCompanies.map((company) => (
                    <SelectItem key={company.id} value={company.id}>
                      {company.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-slate-600">
                Os pagamentos desta empresa serão distribuídos proporcionalmente entre todos os projetos vinculados.
              </p>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <Label>Disciplinas e Profissionais Responsáveis *</Label>
          {availableDisciplines.length === 0 && (
            <p className="text-sm text-amber-600 bg-amber-50 p-3 rounded-lg border border-amber-200">
              Nenhuma disciplina disponível. Cadastre profissionais com suas especialidades primeiro.
            </p>
          )}
          <div className="space-y-3">
            {availableDisciplines.map((d) => {
              const isSelected = formData.discipline_professionals.some(dp => dp.discipline === d.value);
              const professionalId = getProfessionalForDiscipline(d.value);
              const professionalCost = getDisciplineField(d.value, 'professional_cost');
              const paidAmount = getDisciplineField(d.value, 'paid_amount');
              const disciplineProfessionals = professionals.filter(p => 
                Array.isArray(p.specialty) ? p.specialty.includes(d.value) : p.specialty === d.value
              );
              
              return (
                <div key={d.value} className="space-y-3 p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id={d.value}
                      checked={isSelected}
                      onCheckedChange={() => toggleDiscipline(d.value)}
                    />
                    <Label
                      htmlFor={d.value}
                      className="text-sm font-medium cursor-pointer"
                    >
                      {d.label}
                    </Label>
                  </div>
                  
                  {isSelected && (
                    <div className="space-y-3 ml-6">
                      <div className="space-y-2">
                        <Label className="text-sm">Status da disciplina</Label>
                        <Select
                          value={getDisciplineField(d.value, 'status') || 'in_progress'}
                          onValueChange={(value) => updateDisciplineField(d.value, 'status', value)}
                        >
                          <SelectTrigger className="bg-white">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="in_progress">Em andamento</SelectItem>
                            <SelectItem value="waiting_info">Aguardando informações adicionais</SelectItem>
                            <SelectItem value="completed">Projeto concluído</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div className="space-y-2">
                        <Label className="text-sm">Profissional</Label>
                        <Select
                          value={professionalId}
                          onValueChange={(value) => updateProfessionalForDiscipline(d.value, value)}
                        >
                          <SelectTrigger className="bg-white">
                            <SelectValue placeholder="Selecionar profissional" />
                          </SelectTrigger>
                          <SelectContent>
                            {disciplineProfessionals.length > 0 ? (
                              disciplineProfessionals.map((p) => (
                                <SelectItem key={p.id} value={p.id}>
                                  {p.name}
                                </SelectItem>
                              ))
                            ) : (
                              <SelectItem value="none" disabled>
                                Nenhum profissional cadastrado
                              </SelectItem>
                            )}
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div className="space-y-2">
                          <Label className="text-sm">Valor a pagar (R$)</Label>
                          <CurrencyInput
                            value={professionalCost}
                            onChange={(value) => updateDisciplineField(d.value, 'professional_cost', value)}
                            placeholder="0,00"
                            className="bg-white"
                          />
                        </div>
                        
                        <div className="space-y-2">
                          <Label className="text-sm">Valor pago (R$)</Label>
                          <CurrencyInput
                            value={paidAmount}
                            onChange={(value) => updateDisciplineField(d.value, 'paid_amount', value)}
                            placeholder="0,00"
                            className="bg-white"
                          />
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div className="space-y-2">
                          <Label className="text-sm">Data de início</Label>
                          <Input
                            type="date"
                            value={getDisciplineField(d.value, 'start_date')}
                            onChange={(e) => updateDisciplineField(d.value, 'start_date', e.target.value)}
                            className="bg-white"
                          />
                        </div>
                        
                        <div className="space-y-2">
                          <Label className="text-sm">Data de conclusão</Label>
                          <Input
                            type="date"
                            value={getDisciplineField(d.value, 'completion_date')}
                            onChange={(e) => updateDisciplineField(d.value, 'completion_date', e.target.value)}
                            className="bg-white"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Registro Técnico */}
        <div className="space-y-3 p-4 bg-amber-50 rounded-lg border border-amber-200">
          <div className="flex items-center space-x-2">
            <Checkbox
              id="hasTechnicalRegistration"
              checked={hasTechnicalRegistration}
              onCheckedChange={(checked) => {
                setHasTechnicalRegistration(checked);
                if (!checked) {
                  setFormData(prev => ({ ...prev, technical_registrations: [] }));
                } else if (formData.technical_registrations.length === 0) {
                  setFormData(prev => ({ ...prev, technical_registrations: [{ disciplines: [], value: "" }] }));
                }
              }}
            />
            <Label htmlFor="hasTechnicalRegistration" className="text-sm font-medium cursor-pointer text-amber-900">
              Possui custo de Registro Técnico (ART/RRT)
            </Label>
          </div>

          {hasTechnicalRegistration && (
            <div className="space-y-3 ml-6">
              <p className="text-xs text-amber-700">Informe as disciplinas cobertas e o valor de cada registro técnico (ART/RRT).</p>
              {formData.technical_registrations.map((reg, idx) => {
                const regDisciplines = Array.isArray(reg.disciplines) ? reg.disciplines : (reg.discipline ? [reg.discipline] : []);
                return (
                  <div key={idx} className="p-3 bg-white rounded-lg border border-amber-200 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 space-y-2">
                        <Label className="text-xs font-medium">Disciplinas cobertas por este registro</Label>
                        <div className="flex flex-wrap gap-x-4 gap-y-2">
                          {availableDisciplines.map(d => (
                            <div key={d.value} className="flex items-center space-x-1.5">
                              <Checkbox
                                id={`reg-${idx}-${d.value}`}
                                checked={regDisciplines.includes(d.value)}
                                onCheckedChange={(checked) => {
                                  const updated = [...formData.technical_registrations];
                                  const current = Array.isArray(updated[idx].disciplines) ? updated[idx].disciplines : [];
                                  updated[idx] = {
                                    ...updated[idx],
                                    disciplines: checked
                                      ? [...current, d.value]
                                      : current.filter(v => v !== d.value)
                                  };
                                  setFormData(prev => ({ ...prev, technical_registrations: updated }));
                                }}
                              />
                              <Label htmlFor={`reg-${idx}-${d.value}`} className="text-xs cursor-pointer">{d.label}</Label>
                            </div>
                          ))}
                        </div>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-red-400 hover:text-red-600 hover:bg-red-50 flex-shrink-0 mt-4"
                        onClick={() => {
                          const updated = formData.technical_registrations.filter((_, i) => i !== idx);
                          setFormData(prev => ({ ...prev, technical_registrations: updated }));
                          if (updated.length === 0) setHasTechnicalRegistration(false);
                        }}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                    <div className="w-40 space-y-1">
                      <Label className="text-xs font-medium">Valor (R$)</Label>
                      <CurrencyInput
                        value={reg.value}
                        onChange={(val) => {
                          const updated = [...formData.technical_registrations];
                          updated[idx] = { ...updated[idx], value: val };
                          setFormData(prev => ({ ...prev, technical_registrations: updated }));
                        }}
                        placeholder="0,00"
                        className="bg-white h-9 text-sm"
                      />
                    </div>
                  </div>
                );
              })}
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="gap-1 text-amber-800 border-amber-300 hover:bg-amber-100"
                onClick={() => setFormData(prev => ({
                  ...prev,
                  technical_registrations: [...prev.technical_registrations, { disciplines: [], value: "" }]
                }))}
              >
                <Plus className="w-3 h-3" /> Adicionar outro registro técnico
              </Button>
              {formData.technical_registrations.length > 0 && (
                <p className="text-xs font-medium text-amber-800">
                  Total registros técnicos: R$ {formData.technical_registrations
                    .reduce((sum, r) => sum + (Number(r.value) || 0), 0)
                    .toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Custo de Nota Fiscal */}
        <div className="space-y-3 p-4 bg-purple-50 rounded-lg border border-purple-200">
          <div className="flex items-center space-x-2">
            <Checkbox
              id="hasInvoiceCost"
              checked={hasInvoiceCost}
              onCheckedChange={(checked) => setHasInvoiceCost(checked)}
            />
            <Label htmlFor="hasInvoiceCost" className="text-sm font-medium cursor-pointer text-purple-900">
              Possui custo de Nota Fiscal (6,5% do valor do projeto)
            </Label>
          </div>
          {hasInvoiceCost && formData.project_value && (
            <p className="text-xs text-purple-700 ml-6">
              Custo de NF: <strong>R$ {((Number(formData.project_value) || 0) * 0.065).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</strong>
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="status">Status</Label>
          <div className="flex flex-wrap gap-2">
            {statuses.map((s) => (
              <Button
                key={s.value}
                type="button"
                variant={formData.status === s.value ? "default" : "outline"}
                onClick={() => setFormData({ ...formData, status: s.value })}
                className="flex-1 min-w-[140px]"
              >
                {s.label}
              </Button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label htmlFor="start_date">Data de início</Label>
            <Input
              id="start_date"
              type="date"
              value={formData.start_date}
              onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="project_value">Valor do projeto (R$)</Label>
            <CurrencyInput
              id="project_value"
              value={formData.project_value}
              onChange={(value) => setFormData({ ...formData, project_value: value })}
              placeholder="0,00"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="profit_margin">Margem de lucro (R$)</Label>
            <Input
              id="profit_margin"
              type="text"
              value={(() => {
                const totalCost = formData.discipline_professionals.reduce((sum, dp) => 
                  sum + (Number(dp.professional_cost) || 0), 0);
                const techCost = formData.technical_registrations.reduce((sum, r) =>
                  sum + (Number(r.value) || 0), 0);
                const projectValue = Number(formData.project_value) || 0;
                const invoiceCost = hasInvoiceCost ? projectValue * 0.065 : 0;
                const margin = projectValue - totalCost - techCost - invoiceCost;
                return margin.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
              })()}
              disabled
              className="bg-slate-100"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="description">Descrição</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Descreva os detalhes do projeto..."
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Observações</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="Observações adicionais..."
              rows={3}
            />
          </div>
        </div>
      </div>

        <div className="space-y-2">
          <Label htmlFor="received_from_client">Recebido do cliente (R$)</Label>
          {isPartnerProject && formData.partner_company_id ? (
            <>
              <Input
                id="received_from_client"
                type="text"
                value={formData.received_from_client ? formData.received_from_client.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '0,00'}
                disabled
                className="bg-slate-100"
              />
              <p className="text-xs text-slate-600">
                Valor calculado automaticamente com base nos pagamentos da empresa parceira, dividido igualmente entre todos os projetos.
              </p>
            </>
          ) : (
            <CurrencyInput
              id="received_from_client"
              value={formData.received_from_client}
              onChange={(value) => setFormData({ ...formData, received_from_client: value })}
              placeholder="0,00"
            />
          )}
        </div>

      <div className="flex gap-3 justify-end pt-4 border-t">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" disabled={isLoading}>
          {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          {project ? "Salvar alterações" : "Criar projeto"}
        </Button>
      </div>
    </form>
  );
}