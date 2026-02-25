export interface Client {
  id: string
  name: string
  slug: string
  description?: string
  image?: string
  dbPrefix?: string // Prefixo das variáveis de ambiente do banco (ex: "PIRIKITO", "CLIENTE3")
}

export const clients: Client[] = [
  {
    id: "1",
    name: "Chapp",
    slug: "chapp",
    description: "Dashboard de Performance Chapp",
    image: "https://v4saman.com/wp-content/uploads/2026/02/fe4qmmagdqro9ovqsqai.jpg",
    dbPrefix: "CHAPP", // Usa variáveis CHAPP_DB_HOST, CHAPP_DB_USER, etc.
  },
]

export function getClientBySlug(slug: string): Client | undefined {
  return clients.find((client) => client.slug === slug)
}
