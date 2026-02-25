// Types for the new paid traffic dashboard

export interface TrafficMetrics {
  cpm: number
  impressoes: number
  alcance: number
  cliques: number
  cpc: number
  downloads: number
  cpd: number
  leads: number
  cpl: number
  valorInvestido: number
}

export interface AdCreative {
  id: string
  urls: string[] // Array para suportar carousel
  tipo: 'imagem' | 'video'
  isCarousel: boolean
  thumbnail?: string
}

export interface TrafficAd {
  id: string
  nome: string
  criativo?: AdCreative
  metrics: TrafficMetrics
}

export interface TrafficAdSet {
  id: string
  nome: string
  metrics: TrafficMetrics
  anuncios: TrafficAd[]
}

export interface TrafficCampaign {
  id: string
  nome: string
  plataforma: 'meta' | 'google'
  metrics: TrafficMetrics
  conjuntos: TrafficAdSet[]
}

export interface DailyMetrics {
  data: string
  valorInvestido: number
  leads: number
  downloads: number
  impressoes: number
  cliques: number
}

export interface PlatformComparison {
  plataforma: string
  valorInvestido: number
  leads: number
  cpl: number
  impressoes: number
  cliques: number
  cpc: number
}

// Utility functions
export function calcularCPC(valorGasto: number, cliques: number): number {
  return cliques > 0 ? valorGasto / cliques : 0
}

export function calcularCPD(valorGasto: number, downloads: number): number {
  return downloads > 0 ? valorGasto / downloads : 0
}

export function calcularCPL(valorGasto: number, leads: number): number {
  return leads > 0 ? valorGasto / leads : 0
}

export function calcularCPM(valorGasto: number, impressoes: number): number {
  return impressoes > 0 ? (valorGasto / impressoes) * 1000 : 0
}

export function formatarMoeda(valor: number): string {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
}

export function formatarNumero(valor: number): string {
  return valor.toLocaleString("pt-BR")
}

export function formatarNumeroCompacto(valor: number): string {
  if (valor >= 1000000) {
    return `${(valor / 1000000).toFixed(1)}M`
  }
  if (valor >= 1000) {
    return `${(valor / 1000).toFixed(1)}K`
  }
  return valor.toString()
}
