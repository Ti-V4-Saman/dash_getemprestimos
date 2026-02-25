'use client';

import { SearchX } from "lucide-react"

export function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <div className="w-24 h-24 rounded-full bg-muted/50 flex items-center justify-center mb-6">
        <SearchX className="w-12 h-12 text-muted-foreground" />
      </div>
      
      <h2 className="text-2xl font-semibold text-foreground mb-3">
        Nenhum dado encontrado
      </h2>
      
      <p className="text-center text-muted-foreground max-w-md">
        Os dados de Google Ads e Meta Ads não estão disponíveis para o dia atual. Selecione um período anterior para visualizar os dados.
      </p>
    </div>
  )
}
