import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { ExternalLink } from "lucide-react";

export default function ConvertedLeadCard({ lead, onNavigateToConverted }) {
  return (
    <div className="bg-white rounded-lg border border-green-200 p-4 space-y-3">
      <p className="font-semibold text-slate-900">{lead.name}</p>
      <div className="flex gap-2">
        <Button 
          variant="outline" 
          size="sm" 
          className="flex-1"
          onClick={onNavigateToConverted}
        >
          <ExternalLink className="w-4 h-4 mr-1" />
          Convertidos
        </Button>
        <Link to="/Clients" className="flex-1">
          <Button variant="outline" size="sm" className="w-full">
            <ExternalLink className="w-4 h-4 mr-1" />
            CRM
          </Button>
        </Link>
      </div>
    </div>
  );
}