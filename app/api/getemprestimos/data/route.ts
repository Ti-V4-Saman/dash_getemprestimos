import { NextRequest, NextResponse } from "next/server"
import {
  getTrafficKpis,
  getMetaTrafficCampaigns,
  getGoogleTrafficCampaigns,
  getDailyTrafficMetrics,
  getPlatformComparison,
} from "@/lib/getemprestimos-traffic-data"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const startDate = searchParams.get("startDate") || undefined
    const endDate = searchParams.get("endDate") || undefined

    const [kpis, metaCampaigns, googleCampaigns, dailyMetrics, platformComparison] = await Promise.all([
      getTrafficKpis(startDate, endDate),
      getMetaTrafficCampaigns(startDate, endDate),
      getGoogleTrafficCampaigns(startDate, endDate),
      getDailyTrafficMetrics(startDate, endDate),
      getPlatformComparison(startDate, endDate),
    ])

    return NextResponse.json({
      kpis,
      metaCampaigns,
      googleCampaigns,
      dailyMetrics,
      platformComparison,
    })
  } catch (error) {
    console.error("Erro na API do Get Empréstimos:", error)
    return NextResponse.json(
      { 
        error: "Erro ao buscar dados",
        message: error instanceof Error ? error.message : "Unknown error"
      },
      { status: 500 }
    )
  }
}
