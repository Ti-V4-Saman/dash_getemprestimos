import { Card } from "@/components/ui/card"
import { LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

interface TrafficMetricCardProps {
  title: string
  value: string
  icon: LucideIcon
  description?: string
  size?: "default" | "large"
}

export function TrafficMetricCard({
  title,
  value,
  icon: Icon,
  description,
  size = "default",
}: TrafficMetricCardProps) {
  return (
    <Card className={cn(
      "relative overflow-hidden",
      size === "large" ? "p-6" : "p-4"
    )}>
      <div className="flex items-start justify-between">
        <div className="space-y-2 flex-1">
          <p className={cn(
            "font-medium text-muted-foreground",
            size === "large" ? "text-sm" : "text-xs"
          )}>
            {title}
          </p>
          <p className={cn(
            "font-bold",
            size === "large" ? "text-4xl" : "text-2xl"
          )}>
            {value}
          </p>
          {description && (
            <p className="text-sm text-muted-foreground">{description}</p>
          )}
        </div>
        <div className={cn(
          "rounded-full bg-primary/10 p-3 text-primary",
          size === "large" && "p-4"
        )}>
          <Icon className={cn(
            size === "large" ? "w-6 h-6" : "w-5 h-5"
          )} />
        </div>
      </div>
    </Card>
  )
}
