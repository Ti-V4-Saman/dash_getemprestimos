import { query } from "./db"
import type {
  TrafficMetrics,
  TrafficCampaign,
  TrafficAdSet,
  TrafficAd,
  DailyMetrics,
  PlatformComparison,
} from "./types"
import {
  calcularCPC,
  calcularCPL,
  calcularCPM,
} from "./types"

const DB_PREFIX = "GETEMPRESTIMOS"

// Fetch main KPIs for traffic
export async function getTrafficKpis(startDate?: string, endDate?: string): Promise<TrafficMetrics> {
  try {
    const dateFilter = startDate && endDate 
      ? `WHERE data BETWEEN '${startDate}' AND '${endDate}'`
      : ''
    
    const [metaTotals, googleTotals] = await Promise.all([
      query<any[]>(
        `SELECT 
          COALESCE(SUM(valor_gasto), 0) as valor_gasto,
          COALESCE(SUM(impressoes), 0) as impressoes,
          COALESCE(SUM(clicks_no_link), 0) as cliques,
          COALESCE(SUM(leads), 0) as leads
        FROM getemprestimos.bd_meta_ads
        ${dateFilter}`,
        undefined,
        DB_PREFIX
      ),
      query<any[]>(
        `SELECT 
          COALESCE(SUM(valor_gasto), 0) as valor_gasto,
          COALESCE(SUM(impressoes), 0) as impressoes,
          COALESCE(SUM(clicks_no_link), 0) as cliques
        FROM getemprestimos.bd_google_ads
        ${dateFilter}`,
        undefined,
        DB_PREFIX
      ),
    ])

    const metaData = metaTotals[0] || {}
    const googleData = googleTotals[0] || {}

    const valorInvestido = Number(metaData.valor_gasto || 0) + Number(googleData.valor_gasto || 0)
    const impressoes = Number(metaData.impressoes || 0) + Number(googleData.impressoes || 0)
    const cliques = Number(metaData.cliques || 0) + Number(googleData.cliques || 0)
    const leads = Number(metaData.leads || 0)

    return {
      cpm: calcularCPM(valorInvestido, impressoes),
      impressoes,
      cliques,
      cpc: calcularCPC(valorInvestido, cliques),
      leads,
      cpl: calcularCPL(valorInvestido, leads),
      valorInvestido,
    }
  } catch (error) {
    console.error("Erro ao buscar KPIs de tráfego do Get Empréstimos:", error)
    return {
      cpm: 0,
      impressoes: 0,
      cliques: 0,
      cpc: 0,
      leads: 0,
      cpl: 0,
      valorInvestido: 0,
    }
  }
}

// Fetch Meta Ads campaigns with hierarchy
export async function getMetaTrafficCampaigns(startDate?: string, endDate?: string): Promise<TrafficCampaign[]> {
  try {
    const dateFilter = startDate && endDate 
      ? `AND m.data BETWEEN '${startDate}' AND '${endDate}'`
      : ''
    
    const aggregatedData = await query<any[]>(
      `SELECT 
        m.campanha,
        m.conjunto,
        m.anuncio,
        COALESCE(SUM(m.valor_gasto), 0) as valor_gasto,
        COALESCE(SUM(m.impressoes), 0) as impressoes,
        COALESCE(SUM(m.clicks_no_link), 0) as cliques,
        COALESCE(SUM(m.leads), 0) as leads
      FROM getemprestimos.bd_meta_ads m
      WHERE 1=1 ${dateFilter}
      GROUP BY m.campanha, m.conjunto, m.anuncio`,
      undefined,
      DB_PREFIX
    )

    const campanhasMap = new Map<string, TrafficCampaign>()

    for (const row of aggregatedData) {
      const campanhaNome = row.campanha
      const conjuntoNome = row.conjunto
      const anuncioNome = row.anuncio

      let campanha = campanhasMap.get(campanhaNome)
      if (!campanha) {
        campanha = {
          id: `meta-campaign-${campanhaNome.toLowerCase().replace(/\s+/g, '-')}`,
          nome: campanhaNome,
          plataforma: 'meta',
          metrics: { cpm: 0, impressoes: 0, cliques: 0, cpc: 0, leads: 0, cpl: 0, valorInvestido: 0 },
          conjuntos: [],
        }
        campanhasMap.set(campanhaNome, campanha)
      }

      let conjunto = campanha.conjuntos.find((c) => c.nome === conjuntoNome)
      if (!conjunto) {
        conjunto = {
          id: `meta-adset-${conjuntoNome.toLowerCase().replace(/\s+/g, '-')}`,
          nome: conjuntoNome,
          metrics: { cpm: 0, impressoes: 0, cliques: 0, cpc: 0, leads: 0, cpl: 0, valorInvestido: 0 },
          anuncios: [],
        }
        campanha.conjuntos.push(conjunto)
      }

      const valorGasto = Number(row.valor_gasto) || 0
      const impressoes = Number(row.impressoes) || 0
      const cliques = Number(row.cliques) || 0
      const leads = Number(row.leads) || 0

      const anuncio: TrafficAd = {
        id: `meta-ad-${anuncioNome.toLowerCase().replace(/\s+/g, '-')}`,
        nome: anuncioNome,
        metrics: {
          cpm: calcularCPM(valorGasto, impressoes),
          impressoes,
          cliques,
          cpc: calcularCPC(valorGasto, cliques),
          leads,
          cpl: calcularCPL(valorGasto, leads),
          valorInvestido: valorGasto,
        },
      }
      conjunto.anuncios.push(anuncio)

      conjunto.metrics.valorInvestido += valorGasto
      conjunto.metrics.impressoes += impressoes
      conjunto.metrics.cliques += cliques
      conjunto.metrics.leads += leads

      campanha.metrics.valorInvestido += valorGasto
      campanha.metrics.impressoes += impressoes
      campanha.metrics.cliques += cliques
      campanha.metrics.leads += leads
    }

    const campanhas = Array.from(campanhasMap.values())
    for (const campanha of campanhas) {
      campanha.metrics.cpm = calcularCPM(campanha.metrics.valorInvestido, campanha.metrics.impressoes)
      campanha.metrics.cpc = calcularCPC(campanha.metrics.valorInvestido, campanha.metrics.cliques)
      campanha.metrics.cpl = calcularCPL(campanha.metrics.valorInvestido, campanha.metrics.leads)
      
      for (const conjunto of campanha.conjuntos) {
        conjunto.metrics.cpm = calcularCPM(conjunto.metrics.valorInvestido, conjunto.metrics.impressoes)
        conjunto.metrics.cpc = calcularCPC(conjunto.metrics.valorInvestido, conjunto.metrics.cliques)
        conjunto.metrics.cpl = calcularCPL(conjunto.metrics.valorInvestido, conjunto.metrics.leads)
      }
    }

    return campanhas
  } catch (error) {
    console.error("Erro ao buscar campanhas Meta do Get Empréstimos:", error)
    return []
  }
}

// Fetch Google Ads campaigns
export async function getGoogleTrafficCampaigns(startDate?: string, endDate?: string): Promise<TrafficCampaign[]> {
  try {
    const dateFilter = startDate && endDate 
      ? `WHERE data BETWEEN '${startDate}' AND '${endDate}'`
      : ''
    
    const rows = await query<any[]>(
      `SELECT 
        campanha,
        conjunto,
        COALESCE(SUM(valor_gasto), 0) as valor_gasto,
        COALESCE(SUM(impressoes), 0) as impressoes,
        COALESCE(SUM(clicks_no_link), 0) as cliques
      FROM getemprestimos.bd_google_ads
      ${dateFilter}
      GROUP BY campanha, conjunto
      ORDER BY campanha, conjunto`,
      undefined,
      DB_PREFIX
    )

    const campanhasMap = new Map<string, TrafficCampaign>()

    for (const row of rows) {
      const campanhaNome = row.campanha
      const conjuntoNome = row.conjunto || 'Padrão'

      let campanha = campanhasMap.get(campanhaNome)
      if (!campanha) {
        campanha = {
          id: `google-campaign-${campanhaNome.toLowerCase().replace(/\s+/g, '-')}`,
          nome: campanhaNome,
          plataforma: 'google',
          metrics: { cpm: 0, impressoes: 0, cliques: 0, cpc: 0, leads: 0, cpl: 0, valorInvestido: 0 },
          conjuntos: [],
        }
        campanhasMap.set(campanhaNome, campanha)
      }

      const valorGasto = Number(row.valor_gasto) || 0
      const impressoes = Number(row.impressoes) || 0
      const cliques = Number(row.cliques) || 0

      const conjunto: TrafficAdSet = {
        id: `google-adset-${conjuntoNome.toLowerCase().replace(/\s+/g, '-')}`,
        nome: conjuntoNome,
        metrics: {
          cpm: calcularCPM(valorGasto, impressoes),
          impressoes,
          cliques,
          cpc: calcularCPC(valorGasto, cliques),
          leads: 0,
          cpl: 0,
          valorInvestido: valorGasto,
        },
        anuncios: [],
      }
      campanha.conjuntos.push(conjunto)

      campanha.metrics.valorInvestido += valorGasto
      campanha.metrics.impressoes += impressoes
      campanha.metrics.cliques += cliques
    }

    const campanhas = Array.from(campanhasMap.values())
    for (const campanha of campanhas) {
      campanha.metrics.cpm = calcularCPM(campanha.metrics.valorInvestido, campanha.metrics.impressoes)
      campanha.metrics.cpc = calcularCPC(campanha.metrics.valorInvestido, campanha.metrics.cliques)
    }

    return campanhas
  } catch (error) {
    console.error("Erro ao buscar campanhas Google do Get Empréstimos:", error)
    return []
  }
}

// Fetch daily metrics for charts
export async function getDailyTrafficMetrics(startDate?: string, endDate?: string): Promise<DailyMetrics[]> {
  try {
    const dateFilter = startDate && endDate 
      ? `WHERE data BETWEEN '${startDate}' AND '${endDate}'`
      : ''
    
    const results = await query<any[]>(
      `SELECT 
        DATE_FORMAT(data, '%d/%m') as data_formatada,
        data as data_original,
        COALESCE(SUM(valor_gasto), 0) as valorInvestido,
        COALESCE(SUM(leads), 0) as leads,
        COALESCE(SUM(impressoes), 0) as impressoes,
        COALESCE(SUM(cliques), 0) as cliques
      FROM (
        SELECT 
          data, 
          valor_gasto, 
          leads, 
          impressoes, 
          clicks_no_link as cliques 
        FROM getemprestimos.bd_meta_ads ${dateFilter}
        UNION ALL
        SELECT 
          data, 
          valor_gasto, 
          0 as leads, 
          impressoes, 
          clicks_no_link as cliques 
        FROM getemprestimos.bd_google_ads ${dateFilter}
      ) as combined
      GROUP BY data, data_formatada
      ORDER BY data_original ASC`,
      undefined,
      DB_PREFIX
    )

    return results.map((row) => ({
      data: row.data_formatada,
      valorInvestido: Number(row.valorInvestido) || 0,
      leads: Number(row.leads) || 0,
      impressoes: Number(row.impressoes) || 0,
      cliques: Number(row.cliques) || 0,
    }))
  } catch (error) {
    console.error("Erro ao buscar métricas diárias do Get Empréstimos:", error)
    return []
  }
}

// Fetch platform comparison
export async function getPlatformComparison(startDate?: string, endDate?: string): Promise<PlatformComparison[]> {
  try {
    const dateFilter = startDate && endDate 
      ? `WHERE data BETWEEN '${startDate}' AND '${endDate}'`
      : ''
    
    const [metaTotals, googleTotals] = await Promise.all([
      query<any[]>(
        `SELECT 
          COALESCE(SUM(valor_gasto), 0) as valor_gasto,
          COALESCE(SUM(impressoes), 0) as impressoes,
          COALESCE(SUM(clicks_no_link), 0) as cliques,
          COALESCE(SUM(leads), 0) as leads
        FROM getemprestimos.bd_meta_ads
        ${dateFilter}`,
        undefined,
        DB_PREFIX
      ),
      query<any[]>(
        `SELECT 
          COALESCE(SUM(valor_gasto), 0) as valor_gasto,
          COALESCE(SUM(impressoes), 0) as impressoes,
          COALESCE(SUM(clicks_no_link), 0) as cliques
        FROM getemprestimos.bd_google_ads
        ${dateFilter}`,
        undefined,
        DB_PREFIX
      ),
    ])

    const metaData = metaTotals[0] || {}
    const googleData = googleTotals[0] || {}

    return [
      {
        plataforma: 'Meta Ads',
        valorInvestido: Number(metaData.valor_gasto) || 0,
        leads: Number(metaData.leads) || 0,
        cpl: calcularCPL(Number(metaData.valor_gasto) || 0, Number(metaData.leads) || 0),
        impressoes: Number(metaData.impressoes) || 0,
        cliques: Number(metaData.cliques) || 0,
        cpc: calcularCPC(Number(metaData.valor_gasto) || 0, Number(metaData.cliques) || 0),
      },
      {
        plataforma: 'Google Ads',
        valorInvestido: Number(googleData.valor_gasto) || 0,
        leads: 0,
        cpl: 0,
        impressoes: Number(googleData.impressoes) || 0,
        cliques: Number(googleData.cliques) || 0,
        cpc: calcularCPC(Number(googleData.valor_gasto) || 0, Number(googleData.cliques) || 0),
      },
    ]
  } catch (error) {
    console.error("Erro ao buscar comparação de plataformas do Get Empréstimos:", error)
    return []
  }
}
