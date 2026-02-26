import { notFound } from "next/navigation"
import { DashboardHeader } from "@/components/dashboard-header"
import { ClientDashboardWrapper } from "@/components/client-dashboard-wrapper"
import { DateFilterProvider } from "@/lib/date-filter-context"
import { clients, getClientBySlug } from "@/lib/clients"

interface ClientPageProps {
  params: Promise<{ slug: string }>
}

export async function generateStaticParams() {
  return clients.map((client) => ({
    slug: client.slug,
  }))
}

export async function generateMetadata({ params }: ClientPageProps) {
  const { slug } = await params
  const client = getClientBySlug(slug)
  
  if (!client) {
    return { title: "Cliente não encontrado" }
  }
  
  return {
    title: `${client.name} | Get Empréstimos`,
    description: `Get Empréstimos - Dashboard de métricas do ${client.name}`,
  }
}

export default async function ClientPage({ params }: ClientPageProps) {
  const { slug } = await params
  const client = getClientBySlug(slug)

  if (!client) {
    notFound()
  }

  // Dados iniciais zerados - serao carregados via API
  const initialData = {
    investimento: 0,
    vendas: 0,
    faturamento: 0,
    custoPorLead: 0,
    custoPorOportunidade: 0,
    custoPorVenda: 0,
    efetividadeFunil: 0,
    tempoMedioFechamento: 0,
    dailySpending: [],
    metaCampaigns: [],
    googleCampaigns: [],
    funnelData: [],
  }

  return (
    <DateFilterProvider>
      <div className="min-h-screen bg-background">
        <DashboardHeader title={client.name} subtitle="Dashboard de Performance" showDateFilter />
        <ClientDashboardWrapper clientSlug={slug} initialData={initialData} />
      </div>
    </DateFilterProvider>
  )
}
