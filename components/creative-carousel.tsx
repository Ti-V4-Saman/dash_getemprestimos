"use client"

import { useState } from "react"
import { ChevronLeft, ChevronRight, Play, Expand } from "lucide-react"
import { Button } from "@/components/ui/button"
import { MediaLightbox } from "./media-lightbox"
import Image from "next/image"

interface CreativeCarouselProps {
  urls: string[]
  creativeId: string
  tipo?: 'imagem' | 'video'
}

export function CreativeCarousel({ urls, creativeId, tipo = 'imagem' }: CreativeCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isLightboxOpen, setIsLightboxOpen] = useState(false)

  if (!urls || urls.length === 0) {
    return (
      <div className="w-full aspect-video bg-muted rounded-lg flex items-center justify-center">
        <p className="text-sm text-muted-foreground">Sem mídia</p>
      </div>
    )
  }

  const currentUrl = urls[currentIndex]
  const isSingleMedia = urls.length === 1
  const currentIsVideo = tipo === 'video'
  
  console.log("[v0] CreativeCarousel:", { 
    creativeId, 
    currentUrl, 
    currentIsVideo,
    urlsCount: urls.length 
  })

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev === 0 ? urls.length - 1 : prev - 1))
  }

  const handleNext = () => {
    setCurrentIndex((prev) => (prev === urls.length - 1 ? 0 : prev + 1))
  }

  return (
    <>
      <div className="relative w-full group">
        <div 
          className="relative w-full aspect-video bg-muted rounded-lg overflow-hidden cursor-pointer"
          onClick={() => setIsLightboxOpen(true)}
        >
          {currentIsVideo ? (
            <div className="relative w-full h-full bg-gradient-to-br from-gray-900 to-gray-800">
              <video
                key={currentUrl}
                className="w-full h-full object-contain"
                preload="metadata"
                muted
                playsInline
                crossOrigin="anonymous"
                onLoadedMetadata={(e) => {
                  console.log("[v0] Vídeo carregado:", currentUrl)
                }}
                onError={(e) => {
                  console.error("[v0] Erro ao carregar vídeo:", currentUrl, e)
                }}
              >
                <source src={currentUrl} type="video/mp4" />
                Seu navegador não suporta vídeos.
              </video>
              <div className="absolute inset-0 bg-black/20 flex items-center justify-center pointer-events-none">
                <div className="bg-white/20 backdrop-blur-md p-5 rounded-full border-2 border-white/30 group-hover:scale-110 transition-all">
                  <Play className="w-10 h-10 text-white drop-shadow-lg" fill="white" />
                </div>
              </div>
              <div className="absolute top-3 left-3 bg-red-600 backdrop-blur-sm px-3 py-1.5 rounded-full text-xs font-semibold text-white flex items-center gap-1.5 shadow-lg">
                <Play className="w-3 h-3" fill="white" />
                VÍDEO
              </div>
            </div>
          ) : (
            <div className="relative w-full h-full">
              <img
                src={currentUrl}
                alt={`Criativo ${creativeId} - ${currentIndex + 1}`}
                className="w-full h-full object-cover"
                onError={(e) => {
                  const target = e.target as HTMLImageElement
                  target.style.display = 'none'
                  console.error("Erro ao carregar imagem:", currentUrl)
                }}
              />
              <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                <div className="bg-black/80 backdrop-blur-sm p-3 rounded-full">
                  <Expand className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          )}
        </div>

      {!isSingleMedia && (
        <>
          {/* Navigation Buttons */}
          <Button
            variant="ghost"
            size="icon"
            className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/60 backdrop-blur-sm hover:bg-black/80 text-white opacity-0 group-hover:opacity-100 transition-opacity"
            onClick={handlePrev}
          >
            <ChevronLeft className="w-5 h-5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/60 backdrop-blur-sm hover:bg-black/80 text-white opacity-0 group-hover:opacity-100 transition-opacity"
            onClick={handleNext}
          >
            <ChevronRight className="w-5 h-5" />
          </Button>

          {/* Indicators */}
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 bg-black/40 backdrop-blur-sm px-2 py-1 rounded-full">
            {urls.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentIndex(index)}
                className={`w-2 h-2 rounded-full transition-all ${
                  index === currentIndex
                    ? "bg-white w-4"
                    : "bg-white/50 hover:bg-white/75"
                }`}
                aria-label={`Ir para mídia ${index + 1}`}
              />
            ))}
          </div>

          {/* Counter */}
          <div className="absolute top-2 right-2 bg-black/60 backdrop-blur-sm px-2 py-1 rounded text-xs text-white">
            {currentIndex + 1} / {urls.length}
          </div>
        </>
      )}
      </div>

      <MediaLightbox
        urls={urls}
        initialIndex={currentIndex}
        isOpen={isLightboxOpen}
        onClose={() => setIsLightboxOpen(false)}
        creativeId={creativeId}
        tipo={tipo}
      />
    </>
  )
}
