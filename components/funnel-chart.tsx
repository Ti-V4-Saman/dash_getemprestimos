"use client"

import { Bar, BarChart, XAxis, YAxis, Cell, LabelList } from "recharts"
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart"
import type { FunnelData } from "@/lib/mock-data"

interface FunnelChartProps {
  data: FunnelData[]
}

const chartConfig = {
  quantidade: {
    label: "Quantidade",
    color: "var(--primary)",
  },
} satisfies ChartConfig

const barColors = [
  "oklch(0.60 0.18 240)",   // Novos Leads (azul)
  "oklch(0.58 0.17 230)",   // Contato Realizado
  "oklch(0.56 0.16 220)",   // Cliente Respondeu
  "oklch(0.54 0.15 210)",   // Lead Qualificado
  "oklch(0.55 0.14 200)",   // Experimental Agendada
  "oklch(0.56 0.14 190)",   // Em Negociação
  "oklch(0.57 0.15 175)",   // Preenchimento Dados
  "oklch(0.58 0.16 160)",   // Assinatura Contrato
  "oklch(0.60 0.17 145)",   // Finalização Matricula
  "oklch(0.60 0.20 145)",   // Ganho (verde)
  "oklch(0.50 0.20 25)",    // Perdido (vermelho)
]

export function FunnelChart({ data }: FunnelChartProps) {
  return (
    <div className="rounded-xl bg-card border border-border p-6">
      <h3 className="text-lg font-semibold text-foreground mb-6">Funil de Vendas</h3>
      <ChartContainer config={chartConfig} className="h-[480px] w-full">
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 0, right: 100, bottom: 0, left: 0 }}
          barCategoryGap="8%"
        >
          <XAxis type="number" hide />
          <YAxis 
            type="category" 
            dataKey="etapa" 
            axisLine={false}
            tickLine={false}
            tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
            width={160}
          />
          <ChartTooltip
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null
              const data = payload[0].payload
              return (
                <div className="rounded-lg bg-popover border border-border p-3 shadow-md">
                  <p className="font-medium text-foreground">{data.etapa}</p>
                  <p className="text-sm text-muted-foreground">
                    {Number(data.quantidade).toLocaleString("pt-BR")} leads ({data.percentual}%)
                  </p>
                </div>
              )
            }}
          />
          <Bar 
            dataKey="quantidade" 
            radius={[0, 6, 6, 0]}
            maxBarSize={40}
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${entry.etapa}`} fill={barColors[index]} />
            ))}
            <LabelList
              dataKey="quantidade"
              position="right"
              formatter={(value: number) => `${value.toLocaleString("pt-BR")} (${data.find(d => d.quantidade === value)?.percentual}%)`}
              fill="var(--muted-foreground)"
              fontSize={12}
            />
          </Bar>
        </BarChart>
      </ChartContainer>
    </div>
  )
}
