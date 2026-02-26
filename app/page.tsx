import { DashboardHeader } from "@/components/dashboard-header"
import { TrafficDashboard } from "@/components/traffic-dashboard"
import { DateFilterProvider } from "@/lib/date-filter-context"

export const metadata = {
  title: "Get Empréstimos | Dashboard de Tráfego Pago",
  description: "Get Empréstimos - Plataforma de gestão de tráfego pago (Google Ads e Meta Ads)",
}

export default function HomePage() {
  return (
    <DateFilterProvider>
      <div className="min-h-screen bg-background">
        <DashboardHeader 
          title="Get Empréstimos" 
          subtitle="Dashboard de Tráfego Pago" 
          showDateFilter 
        />
        <main className="container mx-auto px-4 py-8">
          <TrafficDashboard />
        </main>
      </div>
    </DateFilterProvider>
  )
}
