import { DashboardHeader } from "@/components/dashboard-header"
import { ClientCard } from "@/components/client-card"
import { clients } from "@/lib/clients"

export default function AdminPage() {
  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader title="Get Empréstimos - Clientes" />
      <main className="container mx-auto px-4 py-12">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-foreground">Selecione um Cliente</h2>
          <p className="mt-2 text-muted-foreground">
            Escolha um cliente para visualizar suas metricas e dados
          </p>
        </div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {clients.map((client) => (
            <ClientCard key={client.id} client={client} />
          ))}
        </div>
      </main>
    </div>
  )
}
