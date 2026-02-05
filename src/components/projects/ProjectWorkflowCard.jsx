import React from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Edit, Eye } from 'lucide-react';
import { createPageUrl } from '@/utils';
import { Link } from 'react-router-dom';

export default function ProjectWorkflowCard({ project, client, onEdit }) {
  return (
    <Card className="p-4 hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start mb-3">
        <div className="flex-1">
          <h4 className="font-semibold text-slate-900 mb-1">{project.name}</h4>
          <p className="text-sm text-slate-600">{client?.name || '-'}</p>
        </div>
        <div className="flex gap-2">
          <Link to={createPageUrl('ProjectDetails') + `?id=${project.id}`}>
            <Button variant="ghost" size="sm">
              <Eye className="w-4 h-4" />
            </Button>
          </Link>
          <Button variant="ghost" size="sm" onClick={() => onEdit(project)}>
            <Edit className="w-4 h-4" />
          </Button>
        </div>
      </div>
      
      <div className="flex flex-wrap gap-2">
        {project.discipline_professionals?.map((dp, idx) => (
          <Badge key={idx} variant="outline" className="text-xs">
            {dp.discipline}
          </Badge>
        ))}
      </div>
    </Card>
  );
}