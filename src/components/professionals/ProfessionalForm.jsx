import React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Loader2 } from 'lucide-react';

const SPECIALTIES = [
  { value: 'architecture', label: 'Arquitetura' },
  { value: 'structural', label: 'Estrutural' },
  { value: 'hydrosanitary', label: 'Hidrossanitário' },
  { value: 'survey', label: 'Sondagem' },
  { value: 'topography', label: 'Topografia' },
  { value: 'compatibility', label: 'Compatibilização' },
];

export default function ProfessionalForm({ open, onOpenChange, professional, onSubmit, isSubmitting }) {
  const [formData, setFormData] = React.useState({
    name: '',
    specialty: '',
    email: '',
    phone: '',
    hourly_rate: '',
  });

  React.useEffect(() => {
    if (professional) {
      setFormData({
        name: professional.name || '',
        specialty: professional.specialty || '',
        email: professional.email || '',
        phone: professional.phone || '',
        hourly_rate: professional.hourly_rate || '',
      });
    } else {
      setFormData({
        name: '',
        specialty: '',
        email: '',
        phone: '',
        hourly_rate: '',
      });
    }
  }, [professional, open]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const data = {
      ...formData,
      hourly_rate: formData.hourly_rate ? parseFloat(formData.hourly_rate) : null,
    };
    onSubmit(data);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{professional ? 'Editar Profissional' : 'Novo Profissional'}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label htmlFor="name">Nome *</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Nome do profissional"
              required
            />
          </div>

          <div className="space-y-2">
            <Label>Especialidade *</Label>
            <Select
              value={formData.specialty}
              onValueChange={(value) => setFormData({ ...formData, specialty: value })}
              required
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione a especialidade" />
              </SelectTrigger>
              <SelectContent>
                {SPECIALTIES.map((s) => (
                  <SelectItem key={s.value} value={s.value}>
                    {s.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="email@exemplo.com"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Telefone</Label>
              <Input
                id="phone"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="(00) 00000-0000"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="hourly_rate">Valor por Hora (R$)</Label>
            <Input
              id="hourly_rate"
              type="number"
              step="0.01"
              value={formData.hourly_rate}
              onChange={(e) => setFormData({ ...formData, hourly_rate: e.target.value })}
              placeholder="0,00"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {professional ? 'Salvar' : 'Criar Profissional'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}