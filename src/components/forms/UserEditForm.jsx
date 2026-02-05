import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Shield, ShieldCheck, Loader2, Building2, User as UserIcon, Users, Briefcase } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";

export default function UserEditForm({ user, onSubmit, onCancel, isLoading }) {
  const [formData, setFormData] = useState({
    full_name: user?.full_name || "",
    email: user?.email || "",
    role: user?.role || "user",
    user_type: user?.user_type || "colaborador",
    partner_company_id: user?.partner_company_id || null,
    professional_id: user?.professional_id || null
  });

  const { data: partnerCompanies = [] } = useQuery({
    queryKey: ['partnerCompanies'],
    queryFn: () => base44.entities.PartnerCompany.list(),
    enabled: formData.user_type === 'empresa_parceira'
  });

  const { data: professionals = [] } = useQuery({
    queryKey: ['professionals'],
    queryFn: () => base44.entities.Professional.list(),
    enabled: formData.user_type === 'profissional_parceiro'
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="full_name">Nome *</Label>
        <Input
          id="full_name"
          value={formData.full_name}
          onChange={(e) => setFormData({...formData, full_name: e.target.value})}
          placeholder="Nome completo"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="email">Email *</Label>
        <Input
          id="email"
          type="email"
          value={formData.email}
          onChange={(e) => setFormData({...formData, email: e.target.value})}
          placeholder="usuario@exemplo.com"
          disabled
          className="bg-slate-100 cursor-not-allowed"
        />
        <p className="text-xs text-slate-500">Email não pode ser alterado</p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="role">Função *</Label>
        <Select value={formData.role} onValueChange={(value) => setFormData({...formData, role: value})}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="user">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4" />
                Usuário - Acesso limitado
              </div>
            </SelectItem>
            <SelectItem value="admin">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4" />
                Administrador - Acesso total
              </div>
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="user_type">Tipo de Usuário *</Label>
        <Select 
          value={formData.user_type} 
          onValueChange={(value) => setFormData({
            ...formData, 
            user_type: value,
            partner_company_id: null,
            professional_id: null
          })}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="diretoria">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4" />
                Diretoria - Acesso total
              </div>
            </SelectItem>
            <SelectItem value="colaborador">
              <div className="flex items-center gap-2">
                <UserIcon className="w-4 h-4" />
                Colaborador - Acesso limitado
              </div>
            </SelectItem>
            <SelectItem value="empresa_parceira">
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4" />
                Empresa Parceira
              </div>
            </SelectItem>
            <SelectItem value="profissional_parceiro">
              <div className="flex items-center gap-2">
                <Briefcase className="w-4 h-4" />
                Profissional Parceiro
              </div>
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      {formData.user_type === 'empresa_parceira' && (
        <div className="space-y-2">
          <Label htmlFor="partner_company_id">Empresa Parceira *</Label>
          <Select 
            value={formData.partner_company_id || ""} 
            onValueChange={(value) => setFormData({...formData, partner_company_id: value})}
          >
            <SelectTrigger>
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
        </div>
      )}

      {formData.user_type === 'profissional_parceiro' && (
        <div className="space-y-2">
          <Label htmlFor="professional_id">Profissional *</Label>
          <Select 
            value={formData.professional_id || ""} 
            onValueChange={(value) => setFormData({...formData, professional_id: value})}
          >
            <SelectTrigger>
              <SelectValue placeholder="Selecione o profissional" />
            </SelectTrigger>
            <SelectContent>
              {professionals.map((professional) => (
                <SelectItem key={professional.id} value={professional.id}>
                  {professional.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      <div className="flex gap-3 justify-end pt-4">
        <Button 
          type="button" 
          variant="outline" 
          onClick={onCancel}
          disabled={isLoading}
        >
          Cancelar
        </Button>
        <Button type="submit" disabled={isLoading}>
          {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          Salvar
        </Button>
      </div>
    </form>
  );
}