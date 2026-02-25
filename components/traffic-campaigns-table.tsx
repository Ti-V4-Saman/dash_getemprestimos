"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ChevronDown, ChevronRight, Play, Image as ImageIcon, Layers } from "lucide-react"
import type { TrafficCampaign, TrafficAdSet, TrafficAd } from "@/lib/types"
import { formatarMoeda, formatarNumero, formatarNumeroCompacto } from "@/lib/types"
import { CreativeCarousel } from "./creative-carousel"

interface TrafficCampaignsTableProps {
  metaCampaigns: TrafficCampaign[]
  googleCampaigns: TrafficCampaign[]
}

export function TrafficCampaignsTable({ metaCampaigns, googleCampaigns }: TrafficCampaignsTableProps) {
  return (
    <section>
      <Tabs defaultValue="meta" className="w-full">
        <TabsList className="grid w-full max-w-md grid-cols-2">
          <TabsTrigger value="meta">
            Meta Ads ({metaCampaigns.length})
          </TabsTrigger>
          <TabsTrigger value="google">
            Google Ads ({googleCampaigns.length})
          </TabsTrigger>
        </TabsList>
        <TabsContent value="meta" className="mt-6">
          <CampaignsList campaigns={metaCampaigns} platform="meta" />
        </TabsContent>
        <TabsContent value="google" className="mt-6">
          <CampaignsList campaigns={googleCampaigns} platform="google" />
        </TabsContent>
      </Tabs>
    </section>
  )
}

interface CampaignsListProps {
  campaigns: TrafficCampaign[]
  platform: 'meta' | 'google'
}

function CampaignsList({ campaigns, platform }: CampaignsListProps) {
  const [expandedCampaigns, setExpandedCampaigns] = useState<Set<string>>(new Set())
  const [expandedAdSets, setExpandedAdSets] = useState<Set<string>>(new Set())

  const toggleCampaign = (id: string) => {
    const newExpanded = new Set(expandedCampaigns)
    if (newExpanded.has(id)) {
      newExpanded.delete(id)
    } else {
      newExpanded.add(id)
    }
    setExpandedCampaigns(newExpanded)
  }

  const toggleAdSet = (id: string) => {
    const newExpanded = new Set(expandedAdSets)
    if (newExpanded.has(id)) {
      newExpanded.delete(id)
    } else {
      newExpanded.add(id)
    }
    setExpandedAdSets(newExpanded)
  }

  if (campaigns.length === 0) {
    return (
      <Card className="p-8 text-center">
        <p className="text-muted-foreground">Nenhuma campanha encontrada</p>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      {campaigns.map((campaign) => (
        <Card key={campaign.id} className="overflow-hidden">
          {/* Campaign Header */}
          <div
            className="p-4 cursor-pointer hover:bg-muted/50 transition-colors"
            onClick={() => toggleCampaign(campaign.id)}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3 flex-1">
                <Button
                  variant="ghost"
                  size="sm"
                  className="p-0 h-6 w-6"
                  onClick={(e) => {
                    e.stopPropagation()
                    toggleCampaign(campaign.id)
                  }}
                >
                  {expandedCampaigns.has(campaign.id) ? (
                    <ChevronDown className="h-4 w-4" />
                  ) : (
                    <ChevronRight className="h-4 w-4" />
                  )}
                </Button>
                <div className="flex-1">
                  <h4 className="font-semibold">{campaign.nome}</h4>
                  <div className="flex gap-4 mt-1">
                    <span className="text-sm text-muted-foreground">
                      {formatarMoeda(campaign.metrics.valorInvestido)}
                    </span>
                    <span className="text-sm text-muted-foreground">
                      {campaign.metrics.leads} leads
                    </span>
                    <span className="text-sm text-muted-foreground">
                      CPL: {formatarMoeda(campaign.metrics.cpl)}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex gap-4 text-right">
                <div>
                  <p className="text-xs text-muted-foreground">Impressões</p>
                  <p className="font-semibold">{formatarNumeroCompacto(campaign.metrics.impressoes)}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Cliques</p>
                  <p className="font-semibold">{formatarNumeroCompacto(campaign.metrics.cliques)}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Downloads</p>
                  <p className="font-semibold">{formatarNumeroCompacto(campaign.metrics.downloads)}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">CPC</p>
                  <p className="font-semibold">{formatarMoeda(campaign.metrics.cpc)}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">CPD</p>
                  <p className="font-semibold">{formatarMoeda(campaign.metrics.cpd)}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Ad Sets */}
          {expandedCampaigns.has(campaign.id) && campaign.conjuntos.length > 0 && (
            <div className="border-t bg-muted/20">
              {campaign.conjuntos.map((adSet) => (
                <div key={adSet.id} className="border-b last:border-b-0">
                  {/* AdSet Header */}
                  <div
                    className="p-4 pl-12 cursor-pointer hover:bg-muted/50 transition-colors"
                    onClick={() => toggleAdSet(adSet.id)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3 flex-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="p-0 h-6 w-6"
                          onClick={(e) => {
                            e.stopPropagation()
                            toggleAdSet(adSet.id)
                          }}
                        >
                          {expandedAdSets.has(adSet.id) ? (
                            <ChevronDown className="h-4 w-4" />
                          ) : (
                            <ChevronRight className="h-4 w-4" />
                          )}
                        </Button>
                        <div className="flex-1">
                          <h5 className="font-medium text-sm">{adSet.nome}</h5>
                          <div className="flex gap-4 mt-1">
                            <span className="text-xs text-muted-foreground">
                              {formatarMoeda(adSet.metrics.valorInvestido)}
                            </span>
                            <span className="text-xs text-muted-foreground">
                              {adSet.metrics.leads} leads
                            </span>
                            <span className="text-xs text-muted-foreground">
                              CPL: {formatarMoeda(adSet.metrics.cpl)}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-4 text-right">
                        <div>
                          <p className="text-xs text-muted-foreground">Impressões</p>
                          <p className="text-sm font-semibold">{formatarNumero(adSet.metrics.impressoes)}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Cliques</p>
                          <p className="text-sm font-semibold">{formatarNumero(adSet.metrics.cliques)}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Downloads</p>
                          <p className="text-sm font-semibold">{formatarNumero(adSet.metrics.downloads)}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">CPC</p>
                          <p className="text-sm font-semibold">{formatarMoeda(adSet.metrics.cpc)}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">CPD</p>
                          <p className="text-sm font-semibold">{formatarMoeda(adSet.metrics.cpd)}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Ads (Creatives) */}
                  {expandedAdSets.has(adSet.id) && adSet.anuncios.length > 0 && (
                    <div className="p-4 pl-20 bg-background/50">
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                        {adSet.anuncios.map((ad) => (
                          <AdCreativeCard key={ad.id} ad={ad} />
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </Card>
      ))}
    </div>
  )
}

interface AdCreativeCardProps {
  ad: TrafficAd
}

function AdCreativeCard({ ad }: AdCreativeCardProps) {
  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow">
      {/* Creative Media */}
      {ad.criativo ? (
        <div className="relative">
          <CreativeCarousel 
            urls={ad.criativo.urls} 
            creativeId={ad.criativo.id}
            tipo={ad.criativo.tipo}
          />
          {ad.criativo.isCarousel && (
            <Badge className="absolute top-2 left-2 z-10" variant="default">
              <Layers className="w-3 h-3 mr-1" />
              Carousel
            </Badge>
          )}
        </div>
      ) : (
        <div className="relative aspect-video bg-muted flex items-center justify-center">
          <ImageIcon className="w-12 h-12 text-muted-foreground" />
        </div>
      )}

      {/* Ad Metrics */}
      <div className="p-3 space-y-2">
        <h6 className="font-medium text-sm line-clamp-2">{ad.nome}</h6>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div>
            <p className="text-muted-foreground">Investimento</p>
            <p className="font-semibold">{formatarMoeda(ad.metrics.valorInvestido)}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Impressões</p>
            <p className="font-semibold">{formatarNumeroCompacto(ad.metrics.impressoes)}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Cliques</p>
            <p className="font-semibold">{formatarNumeroCompacto(ad.metrics.cliques)}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Downloads</p>
            <p className="font-semibold">{ad.metrics.downloads}</p>
          </div>
          <div>
            <p className="text-muted-foreground">CPC</p>
            <p className="font-semibold">{formatarMoeda(ad.metrics.cpc)}</p>
          </div>
          <div>
            <p className="text-muted-foreground">CPD</p>
            <p className="font-semibold">{formatarMoeda(ad.metrics.cpd)}</p>
          </div>
        </div>
      </div>
    </Card>
  )
}
