import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Plus, Search, HardHat } from 'lucide-react';
import ProfessionalCard from '../components/professionals/ProfessionalCard';
import ProfessionalForm from '../components/professionals/ProfessionalForm';

const SPECIALTIES = [
  { value: 'all', label: 'Todas as Especialidades' },
  { value: 'architecture', label: 'Arquitetura' },
  { value: 'structural', label: 'Estrutural' },
  { value: 'hydrosanitary', label: 'Hidrossanitário' },
  { value: 'survey', label: 'Sondagem' },
  { value: 'topography', label: 'Topografia' },
];

export default function Professionals() {
  const [search, setSearch] = useState('');
  const [specialtyFilter, setSpecialtyFilter] = useState('all');
  const [formOpen, setFormOpen] = useState(false);
  const [editingProfessional, setEditingProfessional] = useState(null);
  const [deleteProfessional, setDeleteProfessional] = useState(null);

  const queryClient = useQueryClient();

  const { data: professionals = [], isLoading: loadingProfessionals } = useQuery({
    queryKey: ['professionals'],
    queryFn: () => base44.entities.Professional.list('-created_date'),
  });

  const { data: projects = [] } = useQuery({
    queryKey: ['projects'],
    queryFn: () => base44.entities.Project.list(),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Professional.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['professionals'] });
      setFormOpen(false);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Professional.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['professionals'] });
      setFormOpen(false);
      setEditingProfessional(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Professional.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['professionals'] });
      setDeleteProfessional(null);
    },
  });

  const getProjectCount = (professionalId) => {
    return projects.filter(p => p.professional_id === professionalId).length;
  };

  const handleSubmit = (data) => {
    if (editingProfessional) {
      updateMutation.mutate({ id: editingProfessional.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEdit = (professional) => {
    setEditingProfessional(professional);
    setFormOpen(true);
  };

  const filteredProfessionals = professionals.filter(professional => {
    const matchesSearch = professional.name?.toLowerCase().includes(search.toLowerCase());
    const matchesSpecialty = specialtyFilter === 'all' || professional.specialty === specialtyFilter;
    return matchesSearch && matchesSpecialty;
  });

  if (loadingProfessionals) {
    return (
      <div className="space-y-8">
        <div className="flex justify-between items-center">
          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-10 w-44" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-52 rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Profissionais</h1>
          <p className="text-slate-500 mt-1">{professionals.length} profissiona{professionals.length !== 1 ? 'is' : 'l'} cadastrado{professionals.length !== 1 ? 's' : ''}</p>
        </div>
        <Button onClick={() => { setEditingProfessional(null); setFormOpen(true); }}>
          <Plus className="w-4 h-4 mr-2" />
          Novo Profissional
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <Input
            placeholder="Buscar profissionais..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={specialtyFilter} onValueChange={setSpecialtyFilter}>
          <SelectTrigger className="w-full sm:w-56">
            <SelectValue />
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

      {filteredProfessionals.length === 0 ? (
        <div className="text-center py-16">
          <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-4">
            <HardHat className="w-8 h-8 text-slate-400" />
          </div>
          <h3 className="text-lg font-medium text-slate-900">Nenhum profissional encontrado</h3>
          <p className="text-slate-500 mt-1">
            {search || specialtyFilter !== 'all' 
              ? 'Tente ajustar os filtros' 
              : 'Comece cadastrando seu primeiro profissional'}
          </p>
          {!search && specialtyFilter === 'all' && (
            <Button onClick={() => setFormOpen(true)} className="mt-4">
              <Plus className="w-4 h-4 mr-2" />
              Cadastrar Profissional
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProfessionals.map((professional, index) => (
            <ProfessionalCard
              key={professional.id}
              professional={professional}
              projectCount={getProjectCount(professional.id)}
              onEdit={handleEdit}
              onDelete={setDeleteProfessional}
              index={index}
            />
          ))}
        </div>
      )}

      <ProfessionalForm
        open={formOpen}
        onOpenChange={setFormOpen}
        professional={editingProfessional}
        onSubmit={handleSubmit}
        isSubmitting={createMutation.isPending || updateMutation.isPending}
      />

      <AlertDialog open={!!deleteProfessional} onOpenChange={() => setDeleteProfessional(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir profissional?</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir o profissional "{deleteProfessional?.name}"? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteMutation.mutate(deleteProfessional.id)}
              className="bg-red-600 hover:bg-red-700"
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}