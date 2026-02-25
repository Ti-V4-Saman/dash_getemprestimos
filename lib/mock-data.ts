// Mock data for client dashboard - prepared for future API integration

export interface KpiData {
  investimento: number
  investimentoAnterior: number
  vendas: number
  vendasAnterior: number
  faturamento: number
  faturamentoAnterior: number
  custoPorLead: number
  custoPorLeadAnterior: number
  custoPorOportunidade: number
  custoPorOportunidadeAnterior: number
  custoPorVenda: number
  custoPorVendaAnterior: number
  efetividadeFunil: number
  efetividadeFunilAnterior: number
  tempoMedioFechamento: number
  tempoMedioFechamentoAnterior: number
}

export interface FunnelData {
  etapa: string
  quantidade: number
  percentual: number
}

export interface DailySpendingData {
  data: string
  valor: number
}

export interface Ad {
  id: string
  nome: string
  valorGasto: number
  leads: number
  cpl: number
}

export interface AdSet {
  id: string
  nome: string
  valorGasto: number
  leads: number
  cpl: number
  anuncios: Ad[]
}

export interface Campaign {
  id: string
  nome: string
  valorGasto: number
  leads: number
  cpl: number
  conjuntos: AdSet[]
}

export const mockKpiData: KpiData = {
  investimento: 45750.00,
  investimentoAnterior: 42300.00,
  vendas: 128,
  vendasAnterior: 115,
  faturamento: 287500.00,
  faturamentoAnterior: 265000.00,
  custoPorLead: 35.50,
  custoPorLeadAnterior: 38.20,
  custoPorOportunidade: 70.89,
  custoPorOportunidadeAnterior: 72.50,
  custoPorVenda: 357.42,
  custoPorVendaAnterior: 367.83,
  efetividadeFunil: 12.8,
  efetividadeFunilAnterior: 11.5,
  tempoMedioFechamento: 7,
  tempoMedioFechamentoAnterior: 9,
}

export const mockFunnelData: FunnelData[] = [
  { etapa: "Novos Leads", quantidade: 1289, percentual: 100 },
  { etapa: "Contato Realizado", quantidade: 965, percentual: 74.9 },
  { etapa: "Cliente Respondeu", quantidade: 772, percentual: 59.9 },
  { etapa: "Lead Qualificado", quantidade: 645, percentual: 50.0 },
  { etapa: "Experimental Agendada", quantidade: 451, percentual: 35.0 },
  { etapa: "Em Negociação", quantidade: 322, percentual: 25.0 },
  { etapa: "Preenchimento Dados", quantidade: 258, percentual: 20.0 },
  { etapa: "Assinatura Contrato", quantidade: 193, percentual: 15.0 },
  { etapa: "Finalização Matricula", quantidade: 154, percentual: 11.9 },
  { etapa: "Ganho", quantidade: 128, percentual: 9.9 },
  { etapa: "Perdido", quantidade: 26, percentual: 2.0 },
]

export const mockDailySpending: DailySpendingData[] = [
  { data: "01/01", valor: 1520 },
  { data: "02/01", valor: 1680 },
  { data: "03/01", valor: 1450 },
  { data: "04/01", valor: 1890 },
  { data: "05/01", valor: 2100 },
  { data: "06/01", valor: 1750 },
  { data: "07/01", valor: 1620 },
  { data: "08/01", valor: 1980 },
  { data: "09/01", valor: 2250 },
  { data: "10/01", valor: 1870 },
  { data: "11/01", valor: 1540 },
  { data: "12/01", valor: 1690 },
  { data: "13/01", valor: 1820 },
  { data: "14/01", valor: 2050 },
]

export const mockMetaCampaigns: Campaign[] = [
  {
    id: "meta-camp-1",
    nome: "Black Friday 2025",
    valorGasto: 15250.00,
    leads: 420,
    cpl: 36.31,
    conjuntos: [
      {
        id: "meta-set-1-1",
        nome: "Lookalike - Compradores",
        valorGasto: 8500.00,
        leads: 245,
        cpl: 34.69,
        anuncios: [
          { id: "meta-ad-1-1-1", nome: "Video - Oferta Principal", valorGasto: 4200.00, leads: 130, cpl: 32.31 },
          { id: "meta-ad-1-1-2", nome: "Carrossel - Produtos", valorGasto: 2800.00, leads: 75, cpl: 37.33 },
          { id: "meta-ad-1-1-3", nome: "Static - Countdown", valorGasto: 1500.00, leads: 40, cpl: 37.50 },
        ],
      },
      {
        id: "meta-set-1-2",
        nome: "Interesse - E-commerce",
        valorGasto: 6750.00,
        leads: 175,
        cpl: 38.57,
        anuncios: [
          { id: "meta-ad-1-2-1", nome: "Video - Depoimentos", valorGasto: 3500.00, leads: 95, cpl: 36.84 },
          { id: "meta-ad-1-2-2", nome: "Static - Desconto", valorGasto: 3250.00, leads: 80, cpl: 40.63 },
        ],
      },
    ],
  },
  {
    id: "meta-camp-2",
    nome: "Remarketing - Carrinho Abandonado",
    valorGasto: 8750.00,
    leads: 310,
    cpl: 28.23,
    conjuntos: [
      {
        id: "meta-set-2-1",
        nome: "Visitantes 7 dias",
        valorGasto: 5200.00,
        leads: 195,
        cpl: 26.67,
        anuncios: [
          { id: "meta-ad-2-1-1", nome: "Dynamic - Produtos Vistos", valorGasto: 3100.00, leads: 120, cpl: 25.83 },
          { id: "meta-ad-2-1-2", nome: "Static - Cupom 10%", valorGasto: 2100.00, leads: 75, cpl: 28.00 },
        ],
      },
      {
        id: "meta-set-2-2",
        nome: "Visitantes 30 dias",
        valorGasto: 3550.00,
        leads: 115,
        cpl: 30.87,
        anuncios: [
          { id: "meta-ad-2-2-1", nome: "Video - Novidades", valorGasto: 2050.00, leads: 68, cpl: 30.15 },
          { id: "meta-ad-2-2-2", nome: "Carrossel - Mais Vendidos", valorGasto: 1500.00, leads: 47, cpl: 31.91 },
        ],
      },
    ],
  },
  {
    id: "meta-camp-3",
    nome: "Tráfego Frio - Prospecção",
    valorGasto: 12500.00,
    leads: 380,
    cpl: 32.89,
    conjuntos: [
      {
        id: "meta-set-3-1",
        nome: "Broad - 25-45 anos",
        valorGasto: 7200.00,
        leads: 225,
        cpl: 32.00,
        anuncios: [
          { id: "meta-ad-3-1-1", nome: "Video - Institucional", valorGasto: 4000.00, leads: 130, cpl: 30.77 },
          { id: "meta-ad-3-1-2", nome: "Static - Benefícios", valorGasto: 3200.00, leads: 95, cpl: 33.68 },
        ],
      },
      {
        id: "meta-set-3-2",
        nome: "Interesse - Fitness",
        valorGasto: 5300.00,
        leads: 155,
        cpl: 34.19,
        anuncios: [
          { id: "meta-ad-3-2-1", nome: "Video - Lifestyle", valorGasto: 3000.00, leads: 90, cpl: 33.33 },
          { id: "meta-ad-3-2-2", nome: "Carrossel - Antes/Depois", valorGasto: 2300.00, leads: 65, cpl: 35.38 },
        ],
      },
    ],
  },
]

export const mockGoogleCampaigns: Campaign[] = [
  {
    id: "google-camp-1",
    nome: "Search - Marca",
    valorGasto: 8500.00,
    leads: 285,
    cpl: 29.82,
    conjuntos: [
      {
        id: "google-set-1-1",
        nome: "Palavras Exatas",
        valorGasto: 5200.00,
        leads: 180,
        cpl: 28.89,
        anuncios: [
          { id: "google-ad-1-1-1", nome: "RSA - Oferta Principal", valorGasto: 3200.00, leads: 115, cpl: 27.83 },
          { id: "google-ad-1-1-2", nome: "RSA - Benefícios", valorGasto: 2000.00, leads: 65, cpl: 30.77 },
        ],
      },
      {
        id: "google-set-1-2",
        nome: "Palavras Amplas Modificadas",
        valorGasto: 3300.00,
        leads: 105,
        cpl: 31.43,
        anuncios: [
          { id: "google-ad-1-2-1", nome: "RSA - Genérico", valorGasto: 1800.00, leads: 55, cpl: 32.73 },
          { id: "google-ad-1-2-2", nome: "RSA - Promoção", valorGasto: 1500.00, leads: 50, cpl: 30.00 },
        ],
      },
    ],
  },
  {
    id: "google-camp-2",
    nome: "Search - Concorrentes",
    valorGasto: 6200.00,
    leads: 145,
    cpl: 42.76,
    conjuntos: [
      {
        id: "google-set-2-1",
        nome: "Termos Concorrente A",
        valorGasto: 3500.00,
        leads: 85,
        cpl: 41.18,
        anuncios: [
          { id: "google-ad-2-1-1", nome: "RSA - Comparativo", valorGasto: 2000.00, leads: 50, cpl: 40.00 },
          { id: "google-ad-2-1-2", nome: "RSA - Alternativa", valorGasto: 1500.00, leads: 35, cpl: 42.86 },
        ],
      },
      {
        id: "google-set-2-2",
        nome: "Termos Concorrente B",
        valorGasto: 2700.00,
        leads: 60,
        cpl: 45.00,
        anuncios: [
          { id: "google-ad-2-2-1", nome: "RSA - Migração", valorGasto: 1500.00, leads: 35, cpl: 42.86 },
          { id: "google-ad-2-2-2", nome: "RSA - Desconto", valorGasto: 1200.00, leads: 25, cpl: 48.00 },
        ],
      },
    ],
  },
  {
    id: "google-camp-3",
    nome: "Performance Max",
    valorGasto: 9800.00,
    leads: 320,
    cpl: 30.63,
    conjuntos: [
      {
        id: "google-set-3-1",
        nome: "Feed Shopping",
        valorGasto: 6000.00,
        leads: 205,
        cpl: 29.27,
        anuncios: [
          { id: "google-ad-3-1-1", nome: "Asset Group - Principal", valorGasto: 4000.00, leads: 140, cpl: 28.57 },
          { id: "google-ad-3-1-2", nome: "Asset Group - Promoções", valorGasto: 2000.00, leads: 65, cpl: 30.77 },
        ],
      },
      {
        id: "google-set-3-2",
        nome: "Discovery",
        valorGasto: 3800.00,
        leads: 115,
        cpl: 33.04,
        anuncios: [
          { id: "google-ad-3-2-1", nome: "Asset Group - Awareness", valorGasto: 2200.00, leads: 65, cpl: 33.85 },
          { id: "google-ad-3-2-2", nome: "Asset Group - Remarketing", valorGasto: 1600.00, leads: 50, cpl: 32.00 },
        ],
      },
    ],
  },
  {
    id: "google-camp-4",
    nome: "YouTube - Awareness",
    valorGasto: 5500.00,
    leads: 125,
    cpl: 44.00,
    conjuntos: [
      {
        id: "google-set-4-1",
        nome: "In-Stream Skippable",
        valorGasto: 3200.00,
        leads: 75,
        cpl: 42.67,
        anuncios: [
          { id: "google-ad-4-1-1", nome: "Video 15s - Produto", valorGasto: 1800.00, leads: 45, cpl: 40.00 },
          { id: "google-ad-4-1-2", nome: "Video 30s - Institucional", valorGasto: 1400.00, leads: 30, cpl: 46.67 },
        ],
      },
      {
        id: "google-set-4-2",
        nome: "Discovery Ads",
        valorGasto: 2300.00,
        leads: 50,
        cpl: 46.00,
        anuncios: [
          { id: "google-ad-4-2-1", nome: "Carrossel - Produtos", valorGasto: 1300.00, leads: 30, cpl: 43.33 },
          { id: "google-ad-4-2-2", nome: "Single Image - Oferta", valorGasto: 1000.00, leads: 20, cpl: 50.00 },
        ],
      },
    ],
  },
]

// Legacy export for backwards compatibility
export const mockCampaigns: Campaign[] = [...mockMetaCampaigns, ...mockGoogleCampaigns]

// Utility functions to calculate variations
export function calcularVariacao(atual: number, anterior: number): number {
  if (anterior === 0) return 0
  return ((atual - anterior) / anterior) * 100
}

export function formatarMoeda(valor: number): string {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
}

export function formatarNumero(valor: number): string {
  return valor.toLocaleString("pt-BR")
}

export function formatarPercentual(valor: number): string {
  return `${valor.toFixed(1)}%`
}
