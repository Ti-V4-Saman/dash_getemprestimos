"use client"

import { Card } from "@/components/ui/card"
import { Line, Bar } from "react-chartjs-2"
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js'
import type { DailyMetrics, PlatformComparison, TrafficCampaign } from "@/lib/types"
import { formatarMoeda, formatarNumeroCompacto } from "@/lib/types"

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
)

interface TrafficChartsProps {
  dailyMetrics: DailyMetrics[]
  platformComparison: PlatformComparison[]
  metaCampaigns: TrafficCampaign[]
  googleCampaigns: TrafficCampaign[]
}

export function TrafficCharts({
  dailyMetrics,
  platformComparison,
  metaCampaigns,
  googleCampaigns,
}: TrafficChartsProps) {
  // Daily evolution chart
  const dailyChartData = {
    labels: dailyMetrics.map((d) => d.data),
    datasets: [
      {
        label: 'Investimento',
        data: dailyMetrics.map((d) => d.valorInvestido),
        borderColor: 'rgb(239, 68, 68)',
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
        tension: 0.4,
        fill: true,
      },
      {
        label: 'Leads',
        data: dailyMetrics.map((d) => d.leads),
        borderColor: 'rgb(34, 197, 94)',
        backgroundColor: 'rgba(34, 197, 94, 0.1)',
        tension: 0.4,
        fill: true,
        yAxisID: 'y1',
      },
    ],
  }

  const dailyChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index' as const,
      intersect: false,
    },
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          color: 'rgb(156, 163, 175)',
          padding: 20,
        },
      },
      tooltip: {
        backgroundColor: 'rgb(17, 24, 39)',
        titleColor: 'rgb(243, 244, 246)',
        bodyColor: 'rgb(209, 213, 219)',
        borderColor: 'rgb(55, 65, 81)',
        borderWidth: 1,
        padding: 12,
        displayColors: true,
        callbacks: {
          label: function(context: any) {
            let label = context.dataset.label || '';
            if (label) {
              label += ': ';
            }
            if (context.parsed.y !== null) {
              if (context.dataset.label === 'Investimento') {
                label += formatarMoeda(context.parsed.y);
              } else {
                label += context.parsed.y;
              }
            }
            return label;
          }
        }
      },
    },
    scales: {
      x: {
        grid: {
          color: 'rgba(55, 65, 81, 0.5)',
        },
        ticks: {
          color: 'rgb(156, 163, 175)',
        },
      },
      y: {
        type: 'linear' as const,
        display: true,
        position: 'left' as const,
        grid: {
          color: 'rgba(55, 65, 81, 0.5)',
        },
        ticks: {
          color: 'rgb(156, 163, 175)',
          callback: function(value: any) {
            return 'R$ ' + value.toLocaleString('pt-BR');
          }
        },
      },
      y1: {
        type: 'linear' as const,
        display: true,
        position: 'right' as const,
        grid: {
          drawOnChartArea: false,
        },
        ticks: {
          color: 'rgb(156, 163, 175)',
        },
      },
    },
  }

  // Platform comparison chart
  const platformChartData = {
    labels: platformComparison.map((p) => p.plataforma),
    datasets: [
      {
        label: 'Investimento',
        data: platformComparison.map((p) => p.valorInvestido),
        backgroundColor: 'rgba(239, 68, 68, 0.8)',
      },
      {
        label: 'Leads',
        data: platformComparison.map((p) => p.leads),
        backgroundColor: 'rgba(34, 197, 94, 0.8)',
      },
    ],
  }

  const platformChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          color: 'rgb(156, 163, 175)',
          padding: 20,
        },
      },
      tooltip: {
        backgroundColor: 'rgb(17, 24, 39)',
        titleColor: 'rgb(243, 244, 246)',
        bodyColor: 'rgb(209, 213, 219)',
        borderColor: 'rgb(55, 65, 81)',
        borderWidth: 1,
        padding: 12,
      },
    },
    scales: {
      x: {
        grid: {
          color: 'rgba(55, 65, 81, 0.5)',
        },
        ticks: {
          color: 'rgb(156, 163, 175)',
        },
      },
      y: {
        grid: {
          color: 'rgba(55, 65, 81, 0.5)',
        },
        ticks: {
          color: 'rgb(156, 163, 175)',
        },
      },
    },
  }

  // Campaign performance chart
  const allCampaigns = [...metaCampaigns, ...googleCampaigns].slice(0, 10)
  const campaignChartData = {
    labels: allCampaigns.map((c) => c.nome.length > 20 ? c.nome.substring(0, 20) + '...' : c.nome),
    datasets: [
      {
        label: 'Investimento',
        data: allCampaigns.map((c) => c.metrics.valorInvestido),
        backgroundColor: 'rgba(99, 102, 241, 0.8)',
      },
      {
        label: 'Leads',
        data: allCampaigns.map((c) => c.metrics.leads),
        backgroundColor: 'rgba(34, 197, 94, 0.8)',
      },
    ],
  }

  const campaignChartOptions = {
    indexAxis: 'y' as const,
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          color: 'rgb(156, 163, 175)',
          padding: 20,
        },
      },
      tooltip: {
        backgroundColor: 'rgb(17, 24, 39)',
        titleColor: 'rgb(243, 244, 246)',
        bodyColor: 'rgb(209, 213, 219)',
        borderColor: 'rgb(55, 65, 81)',
        borderWidth: 1,
        padding: 12,
        callbacks: {
          label: function(context: any) {
            let label = context.dataset.label || '';
            if (label) {
              label += ': ';
            }
            if (context.parsed.x !== null) {
              if (context.dataset.label === 'Investimento') {
                label += formatarMoeda(context.parsed.x);
              } else {
                label += context.parsed.x;
              }
            }
            return label;
          }
        }
      },
    },
    scales: {
      x: {
        grid: {
          color: 'rgba(55, 65, 81, 0.5)',
        },
        ticks: {
          color: 'rgb(156, 163, 175)',
        },
      },
      y: {
        grid: {
          color: 'rgba(55, 65, 81, 0.5)',
        },
        ticks: {
          color: 'rgb(156, 163, 175)',
        },
      },
    },
  }

  return (
    <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Evolução Diária</h3>
        <div className="h-[300px]">
          <Line data={dailyChartData} options={dailyChartOptions} />
        </div>
      </Card>

      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Comparativo de Plataformas</h3>
        <div className="h-[300px]">
          <Bar data={platformChartData} options={platformChartOptions} />
        </div>
      </Card>

      <Card className="p-6 lg:col-span-2">
        <h3 className="text-lg font-semibold mb-4">Investimento por Campanha (Top 10)</h3>
        <div className="h-[400px]">
          <Bar data={campaignChartData} options={campaignChartOptions} />
        </div>
      </Card>
    </section>
  )
}
