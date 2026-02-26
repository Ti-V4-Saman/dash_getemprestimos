"use client"

import { useEffect, useState } from "react"
import { KpiCard } from "@/components/kpi-card"
import { FunnelChart } from "@/components/funnel-chart"
import { SpendingChart } from "@/components/spending-chart"
import { CampaignsTabs } from "@/components/campaigns-tabs"
import { EmptyState } from "@/components/empty-state"
import type { Campaign, FunnelData } from "@/lib/mock-data"
import {
  DollarSign,
  ShoppingCart,
  TrendingUp,
  UserPlus,
  Receipt,
  Target,
  Clock,
  Briefcase,
  Loader2,
} from "lucide-react"
import {
  formatarMoeda,
  formatarNumero,
  formatarPercentual,
} from "@/lib/mock-data"
import { useDateFilter } from "@/lib/date-filter-context"
import { mockKpiData } from "@/lib/mock-data" // Declare the mockKpiData variable here

interface ClientDashboardWrapperProps {
  clientSlug: string
  initialData: {
    investimento: number
    vendas: number
    faturamento?: number
    custoPorLead?: number
    custoPorOportunidade?: number
    custoPorVenda?: number
    efetividadeFunil?: number
    tempoMedioFechamento?: number
    dailySpending: any[]
    metaCampaigns: Campaign[]
    googleCampaigns: Campaign[]
    funnelData: FunnelData[]
  }
}

export function ClientDashboardWrapper({ clientSlug, initialData }: ClientDashboardWrapperProps) {
  const { startDate, endDate } = useDateFilter()
  const [data, setData] = useState(initialData)
  const [isLoading, setIsLoading] = useState(true) // Comecar carregando
  const [isInitialLoad, setIsInitialLoad] = useState(true)

  // Verificar se uma data é hoje
  const isToday = (date: Date) => {
    const today = new Date()
    return (
      date.getFullYear() === today.getFullYear() &&
      date.getMonth() === today.getMonth() &&
      date.getDate() === today.getDate()
    )
  }

  // Mostrar empty state APENAS quando ambas as datas (inicio E fim) sao hoje
  const isOnlyTodaySelected = isToday(startDate) && isToday(endDate)

  useEffect(() => {
    const fetchFilteredData = async () => {
      if (clientSlug !== "getemprestimos") {
        setIsLoading(false)
        setIsInitialLoad(false)
        return
      }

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
          `/api/${clientSlug}/data?startDate=${startStr}&endDate=${endStr}`
        )
        
        if (response.ok) {
          const newData = await response.json()
          setData(newData)
        } else {
          const errorText = await response.text()
          console.error("API error response:", errorText)
        }
      } catch (error) {
        console.error(`Erro ao buscar dados filtrados do ${clientSlug}:`, error)
      } finally {
        setIsLoading(false)
        setIsInitialLoad(false)
      }
    }

    fetchFilteredData()
  }, [startDate, endDate, clientSlug, isOnlyTodaySelected])



  const kpisPrincipais = [
    {
      title: "Investimento",
      value: formatarMoeda(data.investimento),
      icon: DollarSign,
    },
    {
      title: "Vendas",
      value: formatarNumero(data.vendas),
      icon: ShoppingCart,
    },
    {
      title: "Faturamento",
      value: formatarMoeda(data.faturamento ?? 0),
      icon: TrendingUp,
    },
  ]

  const kpisSecundarios = [
    {
      title: "Custo por Lead",
      value: formatarMoeda(data.custoPorLead ?? 0),
      icon: UserPlus,
    },
    {
      title: "Custo por Oportunidade",
      value: formatarMoeda(data.custoPorOportunidade ?? 0),
      icon: Briefcase,
    },
    {
      title: "Custo por Venda",
      value: formatarMoeda(data.custoPorVenda ?? 0),
      icon: Receipt,
    },
    {
      title: "Efetividade do Funil",
      value: formatarPercentual(data.efetividadeFunil ?? 0),
      icon: Target,
    },
    {
      title: "Tempo Médio de Fechamento",
      value: `${data.tempoMedioFechamento ?? 0} dias`,
      icon: Clock,
    },
  ]

  // Mostrar loading durante carregamento inicial
  if (isInitialLoad) {
    return (
      <main className="container mx-auto px-4 py-8">
        <div className="flex flex-col items-center justify-center py-24">
          <Loader2 className="w-12 h-12 text-primary animate-spin mb-4" />
          <p className="text-muted-foreground">Carregando dados...</p>
        </div>
      </main>
    )
  }

  // Mostrar empty state APENAS quando ambas as datas (inicio E fim) sao hoje
  if (isOnlyTodaySelected) {
    return (
      <main className="container mx-auto px-4 py-8">
        <EmptyState />
      </main>
    )
  }

  return (
    <main className="container mx-auto px-4 py-8 space-y-8">
      {isLoading && (
        <div className="fixed top-20 right-4 z-50 bg-primary text-primary-foreground px-4 py-2 rounded-md shadow-lg text-sm">
          Atualizando dados...
        </div>
      )}

      {/* KPIs Principais */}
      <section>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {kpisPrincipais.map((kpi) => (
            <KpiCard
              key={kpi.title}
              title={kpi.title}
              value={kpi.value}
              icon={kpi.icon}
              size="large"
            />
          ))}
        </div>
      </section>

      {/* KPIs Secundários */}
      <section>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {kpisSecundarios.map((kpi) => (
            <KpiCard
              key={kpi.title}
              title={kpi.title}
              value={kpi.value}
              icon={kpi.icon}
            />
          ))}
        </div>
      </section>

      {/* Charts */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <FunnelChart data={data.funnelData} />
        <SpendingChart data={data.dailySpending} />
      </section>

      {/* Campaigns by Platform */}
      <section>
        <CampaignsTabs metaCampaigns={data.metaCampaigns} googleCampaigns={data.googleCampaigns} />
      </section>
    </main>
  )
}
