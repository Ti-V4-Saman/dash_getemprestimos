"use client"

import Link from "next/link"
import Image from "next/image"
import { Building2 } from "lucide-react"
import type { Client } from "@/lib/clients"

interface ClientCardProps {
  client: Client
}

export function ClientCard({ client }: ClientCardProps) {
  return (
    <Link href={`/${client.slug}`} className="block group">
      <div className="relative flex flex-col items-center justify-center gap-4 p-8 rounded-xl bg-card border border-border transition-all duration-300 hover:border-primary hover:shadow-[0_0_30px_rgba(220,38,38,0.15)] group-hover:scale-[1.02]">
        {client.image ? (
          <div className="flex items-center justify-center w-20 h-20 rounded-full overflow-hidden bg-white border border-border transition-all duration-300 group-hover:border-primary/40">
            <Image
              src={client.image || "/placeholder.svg"}
              alt={client.name}
              width={80}
              height={80}
              className="w-full h-full object-contain p-1"
            />
          </div>
        ) : (
          <div className="flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 border border-primary/20 transition-all duration-300 group-hover:bg-primary/20 group-hover:border-primary/40">
            <Building2 className="w-8 h-8 text-primary" />
          </div>
        )}
        <div className="text-center">
          <h2 className="text-xl font-semibold text-foreground">{client.name}</h2>
          {client.description && (
            <p className="mt-1 text-sm text-muted-foreground">{client.description}</p>
          )}
        </div>
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-0.5 bg-primary transition-all duration-300 group-hover:w-1/2" />
      </div>
    </Link>
  )
}
