import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Loader2 } from 'lucide-react';

const stages = [
  { value: 'in_progress', label: 'Andamento' },
  { value: 'completed', label: 'Finalizados' },
  { value: 'review', label: 'Revisão' },
  { value: 'awaiting_interiors', label: 'Aguardando Interiores' },
  { value: 'compatibility', label: 'Em compatibilização' },
];

export default function ProjectWorkflowStageDialog({ 
  open, 
  onOpenChange, 
  project,
  onSubmit, 
  isSubmitting 
}) {
  const [selectedStages, setSelectedStages] = React.useState([]);

  React.useEffect(() => {
    if (project) {
      setSelectedStages(project.workflow_stages || []);
    }
  }, [project]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ workflow_stages: selectedStages });
  };

  const toggleStage = (stageValue) => {
    setSelectedStages(prev => 
      prev.includes(stageValue)
        ? prev.filter(s => s !== stageValue)
        : [...prev, stageValue]
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Estágios do Projeto</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="space-y-3">
            <Label>Selecione os estágios em que o projeto se encontra:</Label>
            {stages.map((stage) => (
              <div key={stage.value} className="flex items-center space-x-2">
                <Checkbox
                  id={stage.value}
                  checked={selectedStages.includes(stage.value)}
                  onCheckedChange={() => toggleStage(stage.value)}
                />
                <label
                  htmlFor={stage.value}
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                  {stage.label}
                </label>
              </div>
            ))}
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Salvar
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}