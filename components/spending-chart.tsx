"use client"

import { Area, AreaChart, XAxis, YAxis, CartesianGrid } from "recharts"
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart"
import type { DailySpendingData } from "@/lib/mock-data"

interface SpendingChartProps {
  data: DailySpendingData[]
}

const chartConfig = {
  valor: {
    label: "Valor Gasto",
    color: "oklch(0.55 0.22 25)",
  },
} satisfies ChartConfig

export function SpendingChart({ data }: SpendingChartProps) {
  return (
    <div className="rounded-xl bg-card border border-border p-6">
      <h3 className="text-lg font-semibold text-foreground mb-6">Valor Gasto por Dia</h3>
      <ChartContainer config={chartConfig} className="h-[480px] w-full">
        <AreaChart
          data={data}
          margin={{ top: 10, right: 10, bottom: 0, left: 0 }}
        >
          <defs>
            <linearGradient id="spendingGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="oklch(0.55 0.22 25)" stopOpacity={0.4} />
              <stop offset="100%" stopColor="oklch(0.55 0.22 25)" stopOpacity={0.05} />
            </linearGradient>
            <filter id="glow">
              <feGaussianBlur stdDeviation="2" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          <CartesianGrid 
            strokeDasharray="3 3" 
            stroke="var(--border)" 
            vertical={false}
          />
          <XAxis 
            dataKey="data" 
            axisLine={false}
            tickLine={false}
            tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
            dy={10}
          />
          <YAxis 
            axisLine={false}
            tickLine={false}
            tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
            tickFormatter={(value) => `R$ ${(value / 1000).toFixed(1)}k`}
            dx={-10}
          />
          <ChartTooltip
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null
              const data = payload[0].payload
              return (
                <div className="rounded-lg bg-popover border border-border p-3 shadow-md">
                  <p className="text-sm text-muted-foreground">{data.data}</p>
                  <p className="font-medium text-foreground">
                    {Number(data.valor).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                  </p>
                </div>
              )
            }}
          />
          <Area
            type="monotone"
            dataKey="valor"
            stroke="oklch(0.55 0.22 25)"
            strokeWidth={2}
            fill="url(#spendingGradient)"
            filter="url(#glow)"
            dot={false}
            activeDot={{ 
              r: 6, 
              fill: "oklch(0.55 0.22 25)", 
              stroke: "var(--background)",
              strokeWidth: 2
            }}
          />
        </AreaChart>
      </ChartContainer>
    </div>
  )
}
