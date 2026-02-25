"use client"

import { useState } from "react"
import { ChevronRight, ChevronDown } from "lucide-react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Checkbox } from "@/components/ui/checkbox"
import { cn } from "@/lib/utils"
import type { Campaign, AdSet, Ad } from "@/lib/mock-data"

interface CampaignsTableProps {
  campaigns: Campaign[]
  platform?: "meta" | "google"
}

export function CampaignsTable({ campaigns, platform = "meta" }: CampaignsTableProps) {
  const [expandedCampaigns, setExpandedCampaigns] = useState<Set<string>>(new Set())
  const [expandedSets, setExpandedSets] = useState<Set<string>>(new Set())
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set())

  const toggleCampaign = (id: string) => {
    const newExpanded = new Set(expandedCampaigns)
    if (newExpanded.has(id)) {
      newExpanded.delete(id)
    } else {
      newExpanded.add(id)
    }
    setExpandedCampaigns(newExpanded)
  }

  const toggleSet = (id: string) => {
    const newExpanded = new Set(expandedSets)
    if (newExpanded.has(id)) {
      newExpanded.delete(id)
    } else {
      newExpanded.add(id)
    }
    setExpandedSets(newExpanded)
  }

  const toggleSelected = (id: string) => {
    const newSelected = new Set(selectedItems)
    if (newSelected.has(id)) {
      newSelected.delete(id)
    } else {
      newSelected.add(id)
    }
    setSelectedItems(newSelected)
  }

  const formatCurrency = (value: number | null | undefined) => {
    if (value === null || value === undefined || Number.isNaN(value)) {
      return "R$ 0,00"
    }
    return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
  }
  
  const formatNumber = (value: number | null | undefined) => {
    if (value === null || value === undefined || Number.isNaN(value)) {
      return "0"
    }
    return value.toLocaleString("pt-BR")
  }

  return (
    <div className="rounded-xl bg-card border border-border overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent border-border">
            <TableHead className="w-[50px]"></TableHead>
            <TableHead className="w-[50px]"></TableHead>
            <TableHead>Nome</TableHead>
            <TableHead className="text-right">Valor Gasto</TableHead>
            <TableHead className="text-right">Leads</TableHead>
            <TableHead className="text-right">CPL</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {campaigns.map((campaign) => (
            <CampaignRow
              key={campaign.id}
              campaign={campaign}
              isExpanded={expandedCampaigns.has(campaign.id)}
              expandedSets={expandedSets}
              selectedItems={selectedItems}
              onToggleCampaign={() => toggleCampaign(campaign.id)}
              onToggleSet={toggleSet}
              onToggleSelected={toggleSelected}
              formatCurrency={formatCurrency}
              formatNumber={formatNumber}
              platform={platform}
            />
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

interface CampaignRowProps {
  campaign: Campaign
  isExpanded: boolean
  expandedSets: Set<string>
  selectedItems: Set<string>
  onToggleCampaign: () => void
  onToggleSet: (id: string) => void
  onToggleSelected: (id: string) => void
  formatCurrency: (value: number | null | undefined) => string
  formatNumber: (value: number | null | undefined) => string
  platform: "meta" | "google"
}

function CampaignRow({
  campaign,
  isExpanded,
  expandedSets,
  selectedItems,
  onToggleCampaign,
  onToggleSet,
  onToggleSelected,
  formatCurrency,
  formatNumber,
  platform,
}: CampaignRowProps) {
  const showAds = platform === "meta"
  
  return (
    <>
      <TableRow 
        className="cursor-pointer hover:bg-secondary/50 border-border"
        onClick={onToggleCampaign}
      >
        <TableCell onClick={(e) => e.stopPropagation()}>
          <Checkbox
            checked={selectedItems.has(campaign.id)}
            onCheckedChange={() => onToggleSelected(campaign.id)}
          />
        </TableCell>
        <TableCell>
          <button 
            type="button"
            className="p-1 rounded hover:bg-secondary transition-colors"
            onClick={(e) => {
              e.stopPropagation()
              onToggleCampaign()
            }}
          >
            {isExpanded ? (
              <ChevronDown className="w-4 h-4 text-primary" />
            ) : (
              <ChevronRight className="w-4 h-4 text-muted-foreground" />
            )}
          </button>
        </TableCell>
        <TableCell className="font-medium text-foreground">{campaign.nome}</TableCell>
        <TableCell className="text-right font-mono">{formatCurrency(campaign.valorGasto)}</TableCell>
        <TableCell className="text-right font-mono">{formatNumber(campaign.leads)}</TableCell>
        <TableCell className="text-right font-mono">{formatCurrency(campaign.cpl)}</TableCell>
      </TableRow>
      {isExpanded && campaign.conjuntos.map((conjunto) => (
        <AdSetRow
          key={conjunto.id}
          adSet={conjunto}
          isExpanded={expandedSets.has(conjunto.id)}
          onToggle={() => onToggleSet(conjunto.id)}
          formatCurrency={formatCurrency}
          formatNumber={formatNumber}
          showAds={showAds}
        />
      ))}
    </>
  )
}

interface AdSetRowProps {
  adSet: AdSet
  isExpanded: boolean
  onToggle: () => void
  formatCurrency: (value: number | null | undefined) => string
  formatNumber: (value: number | null | undefined) => string
  showAds?: boolean
}

function AdSetRow({ adSet, isExpanded, onToggle, formatCurrency, formatNumber, showAds = true }: AdSetRowProps) {
  const hasAds = showAds && adSet.anuncios && adSet.anuncios.length > 0
  
  return (
    <>
      <TableRow 
        className={cn(
          "bg-secondary/10 border-border",
          hasAds && "cursor-pointer hover:bg-secondary/30"
        )}
        onClick={hasAds ? onToggle : undefined}
      >
        <TableCell></TableCell>
        <TableCell className="pl-6">
          {hasAds && (
            <button 
              type="button"
              className="p-1 rounded hover:bg-secondary transition-colors"
              onClick={(e) => {
                e.stopPropagation()
                onToggle()
              }}
            >
              {isExpanded ? (
                <ChevronDown className="w-4 h-4 text-primary" />
              ) : (
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
              )}
            </button>
          )}
        </TableCell>
        <TableCell className="pl-8">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wide bg-blue-500/20 text-blue-400 border border-blue-500/30">
              Conjunto
            </span>
            <span className="text-muted-foreground">{adSet.nome}</span>
          </div>
        </TableCell>
        <TableCell className="text-right font-mono text-muted-foreground">{formatCurrency(adSet.valorGasto)}</TableCell>
        <TableCell className="text-right font-mono text-muted-foreground">{formatNumber(adSet.leads)}</TableCell>
        <TableCell className="text-right font-mono text-muted-foreground">{formatCurrency(adSet.cpl)}</TableCell>
      </TableRow>
      {hasAds && isExpanded && adSet.anuncios.map((anuncio) => (
        <AdRow key={anuncio.id} ad={anuncio} formatCurrency={formatCurrency} formatNumber={formatNumber} />
      ))}
    </>
  )
}

interface AdRowProps {
  ad: Ad
  formatCurrency: (value: number | null | undefined) => string
  formatNumber: (value: number | null | undefined) => string
}

function AdRow({ ad, formatCurrency, formatNumber }: AdRowProps) {
  return (
    <TableRow className="hover:bg-secondary/20 bg-secondary/5 border-border">
      <TableCell></TableCell>
      <TableCell></TableCell>
      <TableCell className="pl-16">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wide bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
            Anuncio
          </span>
          <span className="text-muted-foreground/80 text-sm">{ad.nome}</span>
        </div>
      </TableCell>
      <TableCell className="text-right font-mono text-muted-foreground/80 text-sm">{formatCurrency(ad.valorGasto)}</TableCell>
      <TableCell className="text-right font-mono text-muted-foreground/80 text-sm">{formatNumber(ad.leads)}</TableCell>
      <TableCell className="text-right font-mono text-muted-foreground/80 text-sm">{formatCurrency(ad.cpl)}</TableCell>
    </TableRow>
  )
}
