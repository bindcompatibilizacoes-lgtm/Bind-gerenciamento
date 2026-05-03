import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const stageLabels = {
  novo: "Novo Lead",
  contato_feito: "Contato Feito",
  proposta_enviada: "Proposta Enviada",
  negociacao: "Negociação",
  convertido: "Convertido",
  perdido: "Perdido"
};

const sourceLabels = {
  indicacao: "Indicação",
  instagram: "Instagram",
  site: "Site",
  linkedin: "LinkedIn",
  evento: "Evento",
  outro: "Outro"
};

export default function LeadForm({ lead, onSubmit, onCancel }) {
  const [form, setForm] = useState({
    name: lead?.name || "",
    company: lead?.company || "",
    email: lead?.email || "",
    phone: lead?.phone || "",
    source: lead?.source || "",
    stage: lead?.stage || "novo",
    estimated_value: lead?.estimated_value || "",
    responsible: lead?.responsible || "",
    next_action: lead?.next_action || "",
    next_action_date: lead?.next_action_date || "",
    notes: lead?.notes || "",
    lost_reason: lead?.lost_reason || ""
  });

  const set = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      ...form,
      estimated_value: form.estimated_value ? Number(form.estimated_value) : null
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label>Nome *</Label>
          <Input value={form.name} onChange={e => set("name", e.target.value)} required placeholder="Nome do contato" />
        </div>
        <div>
          <Label>Empresa / Projeto</Label>
          <Input value={form.company} onChange={e => set("company", e.target.value)} placeholder="Nome da empresa ou projeto" />
        </div>
        <div>
          <Label>Email</Label>
          <Input type="email" value={form.email} onChange={e => set("email", e.target.value)} placeholder="email@exemplo.com" />
        </div>
        <div>
          <Label>Telefone</Label>
          <Input value={form.phone} onChange={e => set("phone", e.target.value)} placeholder="(11) 99999-9999" />
        </div>
        <div>
          <Label>Origem</Label>
          <Select value={form.source} onValueChange={v => set("source", v)}>
            <SelectTrigger><SelectValue placeholder="Selecione a origem" /></SelectTrigger>
            <SelectContent>
              {Object.entries(sourceLabels).map(([k, v]) => (
                <SelectItem key={k} value={k}>{v}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>Etapa</Label>
          <Select value={form.stage} onValueChange={v => set("stage", v)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {Object.entries(stageLabels).map(([k, v]) => (
                <SelectItem key={k} value={k}>{v}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>Valor Estimado (R$)</Label>
          <Input type="number" value={form.estimated_value} onChange={e => set("estimated_value", e.target.value)} placeholder="0,00" />
        </div>
        <div>
          <Label>Responsável</Label>
          <Input value={form.responsible} onChange={e => set("responsible", e.target.value)} placeholder="Nome do responsável" />
        </div>
        <div>
          <Label>Próxima Ação</Label>
          <Input value={form.next_action} onChange={e => set("next_action", e.target.value)} placeholder="Ex: Enviar proposta, Ligar..." />
        </div>
        <div>
          <Label>Data da Próxima Ação</Label>
          <Input type="date" value={form.next_action_date} onChange={e => set("next_action_date", e.target.value)} />
        </div>
      </div>

      {form.stage === "perdido" && (
        <div>
          <Label>Motivo da Perda</Label>
          <Input value={form.lost_reason} onChange={e => set("lost_reason", e.target.value)} placeholder="Por que o lead foi perdido?" />
        </div>
      )}

      <div>
        <Label>Observações</Label>
        <Textarea value={form.notes} onChange={e => set("notes", e.target.value)} placeholder="Histórico, detalhes do projeto, requisitos..." rows={3} />
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onCancel}>Cancelar</Button>
        <Button type="submit">{lead ? "Salvar" : "Criar Lead"}</Button>
      </div>
    </form>
  );
}