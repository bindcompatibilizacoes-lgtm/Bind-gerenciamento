import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export default function StatsCard({ title, value, subtitle, icon: Icon, trend, color = "blue" }) {
  const colorVariants = {
    blue: "bg-blue-50 text-blue-600",
    green: "bg-emerald-50 text-emerald-600",
    purple: "bg-violet-50 text-violet-600",
    orange: "bg-amber-50 text-amber-600",
    rose: "bg-rose-50 text-rose-600"
  };

  return (
    <div className="bg-slate-50 border border-slate-200 text-card-foreground p-6 rounded-2xl hover:shadow-md transition-all duration-300">
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <p className="text-slate-900 text-3xl font-bold tracking-tight">{value}</p>
          {subtitle &&
          <p className="text-sm text-slate-400">{subtitle}</p>
          }
          {trend &&
          <p className={cn(
            "text-sm font-medium",
            trend > 0 ? "text-emerald-600" : "text-rose-600"
          )}>
              {trend > 0 ? "+" : ""}{trend}% este mês
            </p>
          }
        </div>
        {Icon &&
        <div className={cn("p-3 rounded-xl", colorVariants[color])}>
            <Icon className="w-5 h-5" />
          </div>
        }
      </div>
    </div>);

}