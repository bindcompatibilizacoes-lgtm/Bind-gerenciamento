import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { ArrowUpDown } from "lucide-react";

export default function SortSelect({ value, onValueChange, options }) {
  return (
    <div className="flex items-center gap-2">
      <Label className="text-sm text-slate-600 whitespace-nowrap flex items-center gap-1">
        <ArrowUpDown className="w-4 h-4" />
        Ordenar por:
      </Label>
      <Select value={value} onValueChange={onValueChange}>
        <SelectTrigger className="w-48 bg-white">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}