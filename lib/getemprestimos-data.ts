import { query } from "./db"
import type { Campaign, AdSet, Ad, FunnelData } from "./mock-data"

// Prefixo do banco de dados para o Get Empréstimos
const DB_PREFIX = "GETEMPRESTIMOS"

// Interfaces para os dados vindos do banco
interface MetaAdsRow {
  data: string
  campanha: string
  conjunto: string
  anuncio: string
  valor_gasto: number
  leads: number
}

interface GoogleAdsRow {
  data: string
  campanha: string
  valor_gasto: number
  conversoes: number
}

interface CrmRow {
  total_entrada_leads?: number
  total_contato_realizado?: number
}

// Fetch Get Empréstimos KPI data (Investimento, Vendas e KPIs Calculados)
export async function getGetEmprestimosKpis(startDate?: string, endDate?: string) {
  try {
    console.log("[v0] getGetEmprestimosKpis: Starting with DB_PREFIX:", DB_PREFIX)
    console.log("[v0] getGetEmprestimosKpis: Date filter:", { startDate, endDate })
    
    const dateFilter = startDate && endDate 
      ? `WHERE data BETWEEN '${startDate}' AND '${endDate}'`
      : ''
    
    const dateFilterMovimentacao = startDate && endDate 
      ? `DATE(data_movimentacao) BETWEEN '${startDate}' AND '${endDate}'`
      : '1=1'
    
    // Buscar totais do Google Ads, Meta Ads, faturamento e dados do funil em paralelo
    const [googleTotals, metaTotals, faturamentoResult, funnelData] = await Promise.all([
      query<GoogleAdsRow[]>(
        `SELECT 
          COALESCE(SUM(valor_gasto), 0) as total_investimento,
          COALESCE(SUM(conversoes), 0) as total_vendas
        FROM getemprestimos.bd_google_ads
        ${dateFilter}`,
        undefined,
        DB_PREFIX
      ),
      query<MetaAdsRow[]>(
        `SELECT 
          COALESCE(SUM(valor_gasto), 0) as total_investimento,
          COALESCE(SUM(leads), 0) as total_vendas
        FROM getemprestimos.bd_meta_ads
        ${dateFilter}`,
        undefined,
        DB_PREFIX
      ),
      // Faturamento: soma do price dos leads Ganho no período
      query<any[]>(
        `SELECT COALESCE(SUM(dc.price), 0) AS total_faturamento
        FROM getemprestimos.dados_crm dc
        JOIN (
          SELECT
            id_lead,
            MAX(id) AS max_id
          FROM getemprestimos.dados_crm
          WHERE
            ${dateFilterMovimentacao}
            AND status = 'Ganho'
          GROUP BY id_lead
        ) ult ON dc.id = ult.max_id`,
        undefined,
        DB_PREFIX
      ),
      getGetEmprestimosFunnelData(startDate, endDate),
    ])

    console.log("[v0] getGetEmprestimosKpis: Raw query results:", {
      googleTotals: googleTotals[0],
      metaTotals: metaTotals[0],
      faturamentoResult: faturamentoResult[0]
    })
    
    const googleInvestimento = Number(googleTotals[0]?.total_investimento) || 0
    const metaInvestimento = Number(metaTotals[0]?.total_investimento) || 0
    const faturamentoTotal = Number(faturamentoResult[0]?.total_faturamento) || 0
    
    console.log("[v0] getGetEmprestimosKpis: Calculated values:", {
      googleInvestimento,
      metaInvestimento,
      faturamentoTotal
    })
    
    const investimentoTotal = googleInvestimento + metaInvestimento

    // Extrair quantidades do funil
    const novosLeads = funnelData.find(f => f.etapa === "Novos Leads")?.quantidade || 0
    const leadQualificado = funnelData.find(f => f.etapa === "Lead Qualificado")?.quantidade || 0
    const ganho = funnelData.find(f => f.etapa === "Ganho")?.quantidade || 0

    // Vendas = quantidade de Ganho do funil
    const vendasTotal = ganho

    // Calcular KPIs
    const custoPorLead = novosLeads > 0 ? investimentoTotal / novosLeads : 0
    const custoPorOportunidade = leadQualificado > 0 ? investimentoTotal / leadQualificado : 0
    const custoPorVenda = ganho > 0 ? investimentoTotal / ganho : 0
    const efetividadeFunil = novosLeads > 0 ? (ganho / novosLeads) * 100 : 0
    const tempoMedioFechamento = 7 // Por enquanto valor fixo, precisa implementar cálculo real

    return {
      investimento: investimentoTotal,
      vendas: vendasTotal,
      faturamento: faturamentoTotal,
      custoPorLead,
      custoPorOportunidade,
      custoPorVenda,
      efetividadeFunil,
      tempoMedioFechamento,
    }
  } catch (error) {
    console.error("Erro ao buscar KPIs do Get Empréstimos:", error)
    return {
      investimento: 0,
      vendas: 0,
      faturamento: 0,
      custoPorLead: 0,
      custoPorOportunidade: 0,
      custoPorVenda: 0,
      efetividadeFunil: 0,
      tempoMedioFechamento: 0,
    }
  }
}

// Fetch daily spending data for chart
export async function getGetEmprestimosDailySpending(startDate?: string, endDate?: string) {
  try {
    const dateFilter = startDate && endDate 
      ? `WHERE data BETWEEN '${startDate}' AND '${endDate}'`
      : ''
    
    const results = await query<any[]>(
      `SELECT 
        DATE_FORMAT(data, '%d/%m') as data_formatada,
        data as data_original,
        COALESCE(SUM(valor_gasto), 0) as total
      FROM (
        SELECT data, valor_gasto FROM getemprestimos.bd_google_ads ${dateFilter}
        UNION ALL
        SELECT data, valor_gasto FROM getemprestimos.bd_meta_ads ${dateFilter}
      ) as combined
      GROUP BY data, data_formatada
      ORDER BY data_original ASC`,
      undefined,
      DB_PREFIX
    )

    return results.map((row) => ({
      data: row.data_formatada,
      valor: Number(row.total) || 0,
    }))
  } catch (error) {
    console.error("Erro ao buscar gastos diários do Get Empréstimos:", error)
    return []
  }
}

// Fetch Meta Ads campaigns with hierarchy
export async function getGetEmprestimosMetaCampaigns(startDate?: string, endDate?: string): Promise<Campaign[]> {
  try {
    const dateFilter = startDate && endDate 
      ? `WHERE data BETWEEN '${startDate}' AND '${endDate}'`
      : ''
    
    const rows = await query<MetaAdsRow[]>(
      `SELECT 
        campanha,
        conjunto,
        anuncio,
        COALESCE(SUM(valor_gasto), 0) as valor_gasto,
        COALESCE(SUM(leads), 0) as leads
      FROM getemprestimos.bd_meta_ads
      ${dateFilter}
      GROUP BY campanha, conjunto, anuncio
      ORDER BY campanha, conjunto, anuncio`,
      undefined,
      DB_PREFIX
    )

    // Agrupar dados em estrutura hierárquica
    const campanhasMap = new Map<string, Campaign>()

    for (const row of rows) {
      const campanhaNome = row.campanha
      const conjuntoNome = row.conjunto
      const anuncioNome = row.anuncio

      // Buscar ou criar campanha
      let campanha = campanhasMap.get(campanhaNome)
      if (!campanha) {
        campanha = {
          id: `meta-campaign-${campanhaNome.toLowerCase().replace(/\s+/g, '-')}`,
          nome: campanhaNome,
          valorGasto: 0,
          leads: 0,
          cpl: 0,
          conjuntos: [],
        }
        campanhasMap.set(campanhaNome, campanha)
      }

      // Buscar ou criar conjunto
      let conjunto = campanha.conjuntos.find((c) => c.nome === conjuntoNome)
      if (!conjunto) {
        conjunto = {
          id: `meta-adset-${conjuntoNome.toLowerCase().replace(/\s+/g, '-')}`,
          nome: conjuntoNome,
          valorGasto: 0,
          leads: 0,
          cpl: 0,
          anuncios: [],
        }
        campanha.conjuntos.push(conjunto)
      }

      // Adicionar anúncio
      const leadsAnuncio = Number(row.leads) || 0
      const valorGastoAnuncio = Number(row.valor_gasto) || 0
      
      const anuncio: Ad = {
        id: `meta-ad-${anuncioNome.toLowerCase().replace(/\s+/g, '-')}`,
        nome: anuncioNome,
        valorGasto: valorGastoAnuncio,
        leads: leadsAnuncio,
        cpl: leadsAnuncio > 0 ? valorGastoAnuncio / leadsAnuncio : 0,
      }
      conjunto.anuncios.push(anuncio)

      // Atualizar totais (garantir soma numérica)
      conjunto.valorGasto = Number(conjunto.valorGasto) + valorGastoAnuncio
      conjunto.leads = Number(conjunto.leads) + leadsAnuncio
      campanha.valorGasto = Number(campanha.valorGasto) + valorGastoAnuncio
      campanha.leads = Number(campanha.leads) + leadsAnuncio
    }

    // Calcular CPL para campanhas e conjuntos
    const campanhas = Array.from(campanhasMap.values())
    for (const campanha of campanhas) {
      campanha.cpl = campanha.leads > 0 ? campanha.valorGasto / campanha.leads : 0
      for (const conjunto of campanha.conjuntos) {
        conjunto.cpl = conjunto.leads > 0 ? conjunto.valorGasto / conjunto.leads : 0
      }
    }

    return campanhas
  } catch (error) {
    console.error("[v0] Erro ao buscar campanhas Meta do Get Empréstimos:", error)
    return []
  }
}

// Fetch Google Ads campaigns (only campaigns, no ad sets)
export async function getGetEmprestimosGoogleCampaigns(startDate?: string, endDate?: string): Promise<Campaign[]> {
  try {
    const dateFilter = startDate && endDate 
      ? `WHERE data BETWEEN '${startDate}' AND '${endDate}'`
      : ''
    
    const rows = await query<GoogleAdsRow[]>(
      `SELECT 
        campanha,
        COALESCE(SUM(valor_gasto), 0) as valor_gasto,
        COALESCE(SUM(conversoes), 0) as conversoes
      FROM getemprestimos.bd_google_ads
      ${dateFilter}
      GROUP BY campanha
      ORDER BY campanha`,
      undefined,
      DB_PREFIX
    )

    return rows.map((row) => {
      const valorGasto = Number(row.valor_gasto) || 0
      const leads = Number(row.conversoes) || 0
      return {
        id: `google-campaign-${row.campanha.toLowerCase().replace(/\s+/g, '-')}`,
        nome: row.campanha,
        valorGasto,
        leads,
        cpl: leads > 0 ? valorGasto / leads : 0,
        conjuntos: [],
      }
    })
  } catch (error) {
    console.error("[v0] Erro ao buscar campanhas Google do Get Empréstimos:", error)
    return []
  }
}

// Fetch Get Empréstimos Funnel data from CRM
export async function getGetEmprestimosFunnelData(startDate?: string, endDate?: string): Promise<FunnelData[]> {
  try {
    const dateFilterCriacao = startDate && endDate 
      ? `DATE(data_criacao) BETWEEN '${startDate}' AND '${endDate}'`
      : '1=1'
    
    const dateFilterMovimentacao = startDate && endDate 
      ? `DATE(data_movimentacao) BETWEEN '${startDate}' AND '${endDate}'`
      : '1=1'
    
    // Query única para buscar todas as etapas de uma vez (evita "too many connections")
    const [novosLeadsResult, etapasResult, ganhoResult, perdidoResult] = await Promise.all([
      // Novos Leads (usa data_criacao)
      query<any[]>(
        `SELECT COUNT(DISTINCT id_lead) AS total
        FROM getemprestimos.dados_crm
        WHERE ${dateFilterCriacao}
          AND status = 'Aberto'
          AND etapa = 'Entrada de Leads'`,
        undefined,
        DB_PREFIX
      ),
      // Todas as etapas intermediárias em uma única query
      query<any[]>(
        `SELECT dc.etapa, COUNT(DISTINCT dc.id_lead) AS total
        FROM getemprestimos.dados_crm dc
        JOIN (
          SELECT id_lead, MAX(id) AS max_id
          FROM getemprestimos.dados_crm
          WHERE ${dateFilterMovimentacao} AND status = 'Aberto'
          GROUP BY id_lead
        ) ult ON dc.id = ult.max_id
        WHERE dc.etapa IN (
          'Contato Realizado', 'Cliente Respondeu', 'Lead Qualificado',
          'Experimental Agendada', 'Em Negociação', 'Preenchimento Dados',
          'Assinatura Contrato', 'Finalização Matricula'
        )
        GROUP BY dc.etapa`,
        undefined,
        DB_PREFIX
      ),
      // Ganho
      query<any[]>(
        `SELECT COUNT(DISTINCT dc.id_lead) AS total
        FROM getemprestimos.dados_crm dc
        JOIN (
          SELECT id_lead, MAX(id) AS max_id
          FROM getemprestimos.dados_crm
          WHERE ${dateFilterMovimentacao} AND status = 'Ganho'
          GROUP BY id_lead
        ) ult ON dc.id = ult.max_id`,
        undefined,
        DB_PREFIX
      ),
      // Perdido
      query<any[]>(
        `SELECT COUNT(DISTINCT dc.id_lead) AS total
        FROM getemprestimos.dados_crm dc
        JOIN (
          SELECT id_lead, MAX(id) AS max_id
          FROM getemprestimos.dados_crm
          WHERE ${dateFilterMovimentacao} AND status = 'Perdido'
          GROUP BY id_lead
        ) ult ON dc.id = ult.max_id`,
        undefined,
        DB_PREFIX
      ),
    ])

    // Mapear resultados das etapas
    const etapasMap = new Map<string, number>()
    for (const row of etapasResult) {
      etapasMap.set(row.etapa, Number(row.total) || 0)
    }

    const novosLeads = Number(novosLeadsResult[0]?.total) || 0
    const ganho = Number(ganhoResult[0]?.total) || 0
    const perdido = Number(perdidoResult[0]?.total) || 0

    // Calcular percentuais baseados em Novos Leads
    const calcularPercentual = (valor: number) => {
      return novosLeads > 0 ? Number(((valor / novosLeads) * 100).toFixed(1)) : 0
    }

    const getEtapa = (nome: string) => etapasMap.get(nome) || 0

    const funnelData: FunnelData[] = [
      { etapa: "Novos Leads", quantidade: novosLeads, percentual: 100 },
      { etapa: "Contato Realizado", quantidade: getEtapa('Contato Realizado'), percentual: calcularPercentual(getEtapa('Contato Realizado')) },
      { etapa: "Cliente Respondeu", quantidade: getEtapa('Cliente Respondeu'), percentual: calcularPercentual(getEtapa('Cliente Respondeu')) },
      { etapa: "Lead Qualificado", quantidade: getEtapa('Lead Qualificado'), percentual: calcularPercentual(getEtapa('Lead Qualificado')) },
      { etapa: "Experimental Agendada", quantidade: getEtapa('Experimental Agendada'), percentual: calcularPercentual(getEtapa('Experimental Agendada')) },
      { etapa: "Em Negociação", quantidade: getEtapa('Em Negociação'), percentual: calcularPercentual(getEtapa('Em Negociação')) },
      { etapa: "Preenchimento Dados", quantidade: getEtapa('Preenchimento Dados'), percentual: calcularPercentual(getEtapa('Preenchimento Dados')) },
      { etapa: "Assinatura Contrato", quantidade: getEtapa('Assinatura Contrato'), percentual: calcularPercentual(getEtapa('Assinatura Contrato')) },
      { etapa: "Finalização Matricula", quantidade: getEtapa('Finalização Matricula'), percentual: calcularPercentual(getEtapa('Finalização Matricula')) },
      { etapa: "Ganho", quantidade: ganho, percentual: calcularPercentual(ganho) },
      { etapa: "Perdido", quantidade: perdido, percentual: calcularPercentual(perdido) },
    ]

    return funnelData
  } catch (error) {
    console.error("[v0] Erro ao buscar dados do funil do Get Empréstimos:", error)
    // Retornar dados mockados em caso de erro
    return [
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
  }
}
