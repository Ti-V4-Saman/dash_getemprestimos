import Link from "next/link"
import { LayoutDashboard } from "lucide-react"
import { DateFilter } from "@/components/date-filter"

interface DashboardHeaderProps {
  title: string
  subtitle?: string
  showBackLink?: boolean
  showDateFilter?: boolean
}

export function DashboardHeader({ title, subtitle, showBackLink = false, showDateFilter = false }: DashboardHeaderProps) {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-3">
          {showBackLink && (
            <Link
              href="/"
              className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Get Empréstimos</span>
            </Link>
          )}
          {showBackLink && <span className="text-muted-foreground">/</span>}
          <div className="flex flex-col">
            <h1 className="text-lg font-semibold text-foreground leading-tight">{title}</h1>
            {subtitle && (
              <span className="text-xs text-muted-foreground">{subtitle}</span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-3">
          {showDateFilter && <DateFilter />}
          <div className="h-8 w-8 rounded-full bg-primary/20 border border-primary/40 flex items-center justify-center">
            <span className="text-xs font-medium text-primary">V4</span>
          </div>
        </div>
      </div>
    </header>
  )
}
