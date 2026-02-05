import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Building2, Users } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";

export default function UserRoleForm({ user, onSubmit, onCancel, isLoading }) {
  const [formData, setFormData] = useState({
    user_role: user?.user_role || "Colaborador",
    partner_company_id: user?.partner_company_id || null,
    partner_professional_id: user?.partner_professional_id || null
  });

  const { data: partnerCompanies = [] } = useQuery({
    queryKey: ['partnerCompanies'],
    queryFn: () => base44.entities.PartnerCompany.list()
  });

  const { data: professionals = [] } = useQuery({
    queryKey: ['professionals'],
    queryFn: () => base44.entities.Professional.list()
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const submitData = { ...formData };
    
    // Limpar campos não necessários baseado no role
    if (formData.user_role !== "Empresa parceira") {
      submitData.partner_company_id = null;
    }
    if (formData.user_role !== "Profissional parceiro") {
      submitData.partner_professional_id = null;
    }

    // Validar campos obrigatórios
    if (formData.user_role === "Empresa parceira" && !submitData.partner_company_id) {
      alert("Selecione a empresa parceira vinculada");
      return;
    }
    if (formData.user_role === "Profissional parceiro" && !submitData.partner_professional_id) {
      alert("Selecione o profissional vinculado");
      return;
    }
    
    onSubmit(submitData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="user_role">Perfil *</Label>
        <Select 
          value={formData.user_role} 
          onValueChange={(value) => setFormData({ ...formData, user_role: value })}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Diretoria">Diretoria - Acesso total</SelectItem>
            <SelectItem value="Colaborador">Colaborador - Acesso limitado</SelectItem>
            <SelectItem value="Empresa parceira">Empresa parceira - Ver seus projetos</SelectItem>
            <SelectItem value="Profissional parceiro">Profissional parceiro - Ver seus projetos</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {formData.user_role === "Empresa parceira" && (
        <div className="space-y-2">
          <Label htmlFor="partner_company_id">Empresa parceira vinculada *</Label>
          <Select 
            value={formData.partner_company_id || ""} 
            onValueChange={(value) => setFormData({ ...formData, partner_company_id: value })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Selecione a empresa" />
            </SelectTrigger>
            <SelectContent>
              {partnerCompanies.map(company => (
                <SelectItem key={company.id} value={company.id}>
                  <div className="flex items-center gap-2">
                    <Building2 className="w-4 h-4" />
                    {company.name}
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="text-xs text-slate-500">Obrigatório para perfil Empresa parceira</p>
        </div>
      )}

      {formData.user_role === "Profissional parceiro" && (
        <div className="space-y-2">
          <Label htmlFor="partner_professional_id">Profissional vinculado *</Label>
          <Select 
            value={formData.partner_professional_id || ""} 
            onValueChange={(value) => setFormData({ ...formData, partner_professional_id: value })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Selecione o profissional" />
            </SelectTrigger>
            <SelectContent>
              {professionals.map(prof => (
                <SelectItem key={prof.id} value={prof.id}>
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4" />
                    {prof.name}
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="text-xs text-slate-500">Obrigatório para perfil Profissional parceiro</p>
        </div>
      )}

      <div className="flex gap-3 justify-end pt-4 border-t">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" disabled={isLoading}>
          {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          Salvar perfil
        </Button>
      </div>
    </form>
  );
}