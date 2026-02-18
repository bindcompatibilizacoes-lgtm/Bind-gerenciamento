import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowDown, ArrowUp, Calendar, Hash, Type } from "lucide-react";

export default function SortSelect({ value, onValueChange, options }) {
  const iconMap = {
    asc: <ArrowUp className="w-4 h-4" />,
    desc: <ArrowDown className="w-4 h-4" />,
    alpha: <Type className="w-4 h-4" />,
    code: <Hash className="w-4 h-4" />,
    date: <Calendar className="w-4 h-4" />
  };

  return (
    <Select value={value} onValueChange={onValueChange}>
      <SelectTrigger className="w-[220px] bg-white">
        <SelectValue placeholder="Ordenar por..." />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            <div className="flex items-center gap-2">
              {iconMap[option.icon]}
              {option.label}
            </div>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}