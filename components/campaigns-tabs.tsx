"use client"

import { useState } from "react"
import { CampaignsTable } from "./campaigns-table"
import { cn } from "@/lib/utils"
import type { Campaign } from "@/lib/mock-data"

interface CampaignsTabsProps {
  metaCampaigns: Campaign[]
  googleCampaigns: Campaign[]
}

type Platform = "meta" | "google"

export function CampaignsTabs({ metaCampaigns, googleCampaigns }: CampaignsTabsProps) {
  const [activePlatform, setActivePlatform] = useState<Platform>("meta")

  const metaTotal = metaCampaigns.reduce((sum, c) => sum + c.valorGasto, 0)
  const googleTotal = googleCampaigns.reduce((sum, c) => sum + c.valorGasto, 0)

  const formatCurrency = (value: number) =>
    value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })

  return (
    <div className="space-y-4">
      {/* Platform Tabs */}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setActivePlatform("meta")}
          className={cn(
            "flex items-center gap-3 px-5 py-3 rounded-lg border transition-all duration-200",
            activePlatform === "meta"
              ? "bg-[#1877F2]/10 border-[#1877F2] text-foreground"
              : "bg-card border-border text-muted-foreground hover:border-muted-foreground/50"
          )}
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none">
            <defs>
              <linearGradient id="metaGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#0081FB"/>
                <stop offset="25%" stopColor="#0064E0"/>
                <stop offset="50%" stopColor="#0052CC"/>
                <stop offset="75%" stopColor="#9F00C5"/>
                <stop offset="100%" stopColor="#FF0169"/>
              </linearGradient>
            </defs>
            <path 
              fill="url(#metaGradient)" 
              d="M12 2C6.477 2 2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.879V14.89h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.989C18.343 21.129 22 16.99 22 12c0-5.523-4.477-10-10-10z"
            />
          </svg>
          <div className="flex flex-col items-start">
            <span className="font-medium">Meta Ads</span>
            <span className="text-xs text-muted-foreground">{formatCurrency(metaTotal)}</span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActivePlatform("google")}
          className={cn(
            "flex items-center gap-3 px-5 py-3 rounded-lg border transition-all duration-200",
            activePlatform === "google"
              ? "bg-[#4285F4]/10 border-[#4285F4] text-foreground"
              : "bg-card border-border text-muted-foreground hover:border-muted-foreground/50"
          )}
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
          </svg>
          <div className="flex flex-col items-start">
            <span className="font-medium">Google Ads</span>
            <span className="text-xs text-muted-foreground">{formatCurrency(googleTotal)}</span>
          </div>
        </button>
      </div>

      {/* Platform Content */}
      {activePlatform === "meta" ? (
        <CampaignsTable campaigns={metaCampaigns} platform="meta" />
      ) : (
        <CampaignsTable campaigns={googleCampaigns} platform="google" />
      )}
    </div>
  )
}
