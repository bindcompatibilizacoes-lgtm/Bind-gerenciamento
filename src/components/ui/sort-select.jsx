import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowUpDown } from "lucide-react";

export default function SortSelect({ value, onValueChange, className }) {
  return (
    <Select value={value} onValueChange={onValueChange}>
      <SelectTrigger className={className}>
        <ArrowUpDown className="w-4 h-4 mr-2" />
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="created_date_desc">Mais recentes</SelectItem>
        <SelectItem value="created_date_asc">Mais antigos</SelectItem>
        <SelectItem value="name_asc">A-Z</SelectItem>
        <SelectItem value="name_desc">Z-A</SelectItem>
        <SelectItem value="id_asc">ID crescente</SelectItem>
        <SelectItem value="id_desc">ID decrescente</SelectItem>
      </SelectContent>
    </Select>
  );
}