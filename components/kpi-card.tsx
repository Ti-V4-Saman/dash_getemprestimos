import type { LucideIcon } from "lucide-react"
import { TrendingUp, TrendingDown } from "lucide-react"
import { cn } from "@/lib/utils"

interface KpiCardProps {
  title: string
  value: string
  icon: LucideIcon
  variacao?: number
  formato?: "moeda" | "numero" | "percentual" | "dias"
  size?: "default" | "large"
}

export function KpiCard({ 
  title, 
  value, 
  icon: Icon, 
  variacao,
  formato = "numero",
  size = "default"
}: KpiCardProps) {
  const isLarge = size === "large"
  const isPositive = variacao !== undefined && variacao >= 0
  const isNegative = variacao !== undefined && variacao < 0
  
  // Para custos, verde significa diminuição (bom) e vermelho significa aumento (ruim)
  const isCusto = title.toLowerCase().includes("custo") || title.toLowerCase().includes("tempo")
  const showPositiveColor = isCusto ? isNegative : isPositive
  const showNegativeColor = isCusto ? isPositive : isNegative

  return (
    <div className={cn(
      "group relative flex flex-col rounded-xl bg-card border transition-all duration-300",
      isLarge 
        ? "gap-4 p-6 border-primary/30 hover:border-primary hover:shadow-[0_0_30px_rgba(220,38,38,0.25)]" 
        : "gap-3 p-5 border-border hover:border-primary/50 hover:shadow-[0_0_20px_rgba(220,38,38,0.15)]"
    )}>
      <div className="flex items-center justify-between">
        <span className={cn(
          "font-medium text-muted-foreground",
          isLarge ? "text-base" : "text-sm"
        )}>{title}</span>
        <div className={cn(
          "rounded-lg bg-primary/10",
          isLarge ? "p-3" : "p-2"
        )}>
          <Icon className={cn(
            "text-primary",
            isLarge ? "w-6 h-6" : "w-4 h-4"
          )} />
        </div>
      </div>
      <div className="flex flex-col gap-1.5">
        <span className={cn(
          "font-bold text-foreground tracking-tight",
          isLarge ? "text-4xl" : "text-2xl"
        )}>{value}</span>
        {variacao !== undefined && (
          <div className="flex items-center gap-1.5">
            {showPositiveColor ? (
              <TrendingUp className={cn(
                "text-emerald-500",
                isLarge ? "w-4 h-4" : "w-3.5 h-3.5"
              )} />
            ) : (
              <TrendingDown className={cn(
                "text-red-500",
                isLarge ? "w-4 h-4" : "w-3.5 h-3.5"
              )} />
            )}
            <span className={cn(
              "font-medium",
              isLarge ? "text-sm" : "text-xs",
              showPositiveColor ? "text-emerald-500" : "text-red-500"
            )}>
              {Math.abs(variacao).toFixed(1)}% vs período anterior
            </span>
          </div>
        )}
      </div>
      <div className={cn(
        "absolute inset-0 rounded-xl bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none",
        isLarge && "from-primary/10"
      )} />
    </div>
  )
}
