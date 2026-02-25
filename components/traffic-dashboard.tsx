"use client"

import { useEffect, useState } from "react"
import { useDateFilter } from "@/lib/date-filter-context"
import type { TrafficMetrics, TrafficCampaign, DailyMetrics, PlatformComparison } from "@/lib/types"
import { formatarMoeda, formatarNumero, formatarNumeroCompacto } from "@/lib/types"
import { Loader2, DollarSign, MousePointerClick, Eye, Download, UserPlus, TrendingUp } from "lucide-react"
import { Card } from "@/components/ui/card"
import { EmptyState } from "@/components/empty-state"
import { TrafficMetricCard } from "@/components/traffic-metric-card"
import { TrafficCampaignsTable } from "@/components/traffic-campaigns-table"
import { TrafficCharts } from "@/components/traffic-charts"

interface TrafficDashboardData {
  kpis: TrafficMetrics
  metaCampaigns: TrafficCampaign[]
  googleCampaigns: TrafficCampaign[]
  dailyMetrics: DailyMetrics[]
  platformComparison: PlatformComparison[]
}

export function TrafficDashboard() {
  const { startDate, endDate } = useDateFilter()
  const [data, setData] = useState<TrafficDashboardData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isInitialLoad, setIsInitialLoad] = useState(true)

  const isToday = (date: Date) => {
    const today = new Date()
    return (
      date.getFullYear() === today.getFullYear() &&
      date.getMonth() === today.getMonth() &&
      date.getDate() === today.getDate()
    )
  }

  const isOnlyTodaySelected = isToday(startDate) && isToday(endDate)

  useEffect(() => {
    const fetchData = async () => {
      if (isOnlyTodaySelected) {
        setIsLoading(false)
        setIsInitialLoad(false)
        return
      }

      setIsLoading(true)
      try {
        const startStr = startDate.toISOString().split("T")[0]
        const endStr = endDate.toISOString().split("T")[0]

        const response = await fetch(
          `/api/getemprestimos/data?startDate=${startStr}&endDate=${endStr}`
        )
        
        if (response.ok) {
          const newData = await response.json()
          setData(newData)
        } else {
          console.error("API error:", await response.text())
        }
      } catch (error) {
        console.error("Erro ao buscar dados:", error)
      } finally {
        setIsLoading(false)
        setIsInitialLoad(false)
      }
    }

    fetchData()
  }, [startDate, endDate, isOnlyTodaySelected])

  if (isInitialLoad) {
    return (
      <div className="flex flex-col items-center justify-center py-24">
        <Loader2 className="w-12 h-12 text-primary animate-spin mb-4" />
        <p className="text-muted-foreground">Carregando dados...</p>
      </div>
    )
  }

  if (isOnlyTodaySelected) {
    return <EmptyState />
  }

  if (!data) {
    return (
      <div className="flex flex-col items-center justify-center py-24">
        <p className="text-muted-foreground">Nenhum dado disponível</p>
      </div>
    )
  }

  const mainMetrics = [
    {
      title: "Investimento Total",
      value: formatarMoeda(data.kpis.valorInvestido),
      icon: DollarSign,
      description: "Total investido no período",
    },
    {
      title: "Leads",
      value: formatarNumero(data.kpis.leads),
      icon: UserPlus,
      description: `CPL: ${formatarMoeda(data.kpis.cpl)}`,
    },
    {
      title: "Downloads",
      value: formatarNumero(data.kpis.downloads),
      icon: Download,
      description: `CPD: ${formatarMoeda(data.kpis.cpd)}`,
    },
  ]

  const secondaryMetrics = [
    {
      title: "CPL Médio",
      value: formatarMoeda(data.kpis.cpl),
      subtitle: "Custo por Lead",
    },
    {
      title: "CPC Médio",
      value: formatarMoeda(data.kpis.cpc),
      subtitle: "Custo por Clique",
    },
    {
      title: "CPM Médio",
      value: formatarMoeda(data.kpis.cpm),
      subtitle: "Custo por Mil",
    },
    {
      title: "Impressões",
      value: formatarNumeroCompacto(data.kpis.impressoes),
      subtitle: "Total de impressões",
    },
    {
      title: "Cliques",
      value: formatarNumeroCompacto(data.kpis.cliques),
      subtitle: "Total de cliques",
    },
    {
      title: "Alcance",
      value: formatarNumeroCompacto(data.kpis.alcance),
      subtitle: "Pessoas alcançadas",
    },
  ]

  return (
    <div className="space-y-8">
      {isLoading && (
        <div className="fixed top-20 right-4 z-50 bg-primary text-primary-foreground px-4 py-2 rounded-md shadow-lg text-sm">
          Atualizando dados...
        </div>
      )}

      {/* Main KPI Cards */}
      <section>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {mainMetrics.map((metric) => (
            <TrafficMetricCard
              key={metric.title}
              title={metric.title}
              value={metric.value}
              icon={metric.icon}
              description={metric.description}
              size="large"
            />
          ))}
        </div>
      </section>

      {/* Secondary Metrics Grid */}
      <section>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {secondaryMetrics.map((metric) => (
            <Card key={metric.title} className="p-4">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">{metric.title}</p>
                <p className="text-2xl font-bold">{metric.value}</p>
                <p className="text-xs text-muted-foreground">{metric.subtitle}</p>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Charts */}
      <TrafficCharts
        dailyMetrics={data.dailyMetrics}
        platformComparison={data.platformComparison}
        metaCampaigns={data.metaCampaigns}
        googleCampaigns={data.googleCampaigns}
      />

      {/* Campaigns Tables */}
      <TrafficCampaignsTable
        metaCampaigns={data.metaCampaigns}
        googleCampaigns={data.googleCampaigns}
      />
    </div>
  )
}
