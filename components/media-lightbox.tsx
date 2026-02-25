"use client"

import { useState, useEffect } from "react"
import { X, ChevronLeft, ChevronRight, Play, Download } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import Image from "next/image"

interface MediaLightboxProps {
  urls: string[]
  initialIndex?: number
  isOpen: boolean
  onClose: () => void
  creativeId: string
  tipo?: 'imagem' | 'video'
}

export function MediaLightbox({ urls, initialIndex = 0, isOpen, onClose, creativeId, tipo = 'imagem' }: MediaLightboxProps) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex)

  useEffect(() => {
    setCurrentIndex(initialIndex)
  }, [initialIndex, isOpen])

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return
      
      if (e.key === "ArrowLeft") handlePrev()
      if (e.key === "ArrowRight") handleNext()
      if (e.key === "Escape") onClose()
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [isOpen, currentIndex])

  const currentUrl = urls[currentIndex]
  const isSingleMedia = urls.length === 1
  const isVideoType = tipo === 'video'

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev === 0 ? urls.length - 1 : prev - 1))
  }

  const handleNext = () => {
    setCurrentIndex((prev) => (prev === urls.length - 1 ? 0 : prev + 1))
  }

  const handleDownload = async () => {
    try {
      const response = await fetch(currentUrl)
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `criativo-${creativeId}-${currentIndex + 1}.${isVideoType ? 'mp4' : 'jpg'}`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
    } catch (error) {
      console.error("Erro ao baixar mídia:", error)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-[95vw] max-h-[95vh] p-0 bg-black/95 border-none">
        <div className="relative w-full h-[95vh] flex items-center justify-center">
          {/* Close Button */}
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-4 right-4 z-50 bg-black/60 backdrop-blur-sm hover:bg-black/80 text-white"
            onClick={onClose}
          >
            <X className="w-6 h-6" />
          </Button>

          {/* Download Button */}
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-4 right-16 z-50 bg-black/60 backdrop-blur-sm hover:bg-black/80 text-white"
            onClick={handleDownload}
          >
            <Download className="w-5 h-5" />
          </Button>

          {/* Media Display */}
          <div className="w-full h-full flex items-center justify-center p-8">
            {isVideoType ? (
              <video
                key={currentUrl}
                className="max-w-full max-h-full object-contain"
                controls
                autoPlay
                crossOrigin="anonymous"
                onError={(e) => {
                  console.error("[v0] Erro ao carregar vídeo no lightbox:", currentUrl)
                }}
                onLoadedData={() => {
                  console.log("[v0] Vídeo carregado no lightbox:", currentUrl)
                }}
              >
                <source src={currentUrl} type="video/mp4" />
                Seu navegador não suporta vídeos.
              </video>
            ) : (
              <img
                src={currentUrl}
                alt={`Criativo ${creativeId} - ${currentIndex + 1}`}
                className="max-w-full max-h-[85vh] object-contain"
                onError={(e) => {
                  console.error("[v0] Erro ao carregar imagem no lightbox:", currentUrl)
                }}
              />
            )}
          </div>

          {!isSingleMedia && (
            <>
              {/* Navigation Buttons */}
              <Button
                variant="ghost"
                size="icon"
                className="absolute left-4 top-1/2 -translate-y-1/2 bg-black/60 backdrop-blur-sm hover:bg-black/80 text-white h-12 w-12"
                onClick={handlePrev}
              >
                <ChevronLeft className="w-8 h-8" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="absolute right-4 top-1/2 -translate-y-1/2 bg-black/60 backdrop-blur-sm hover:bg-black/80 text-white h-12 w-12"
                onClick={handleNext}
              >
                <ChevronRight className="w-8 h-8" />
              </Button>

              {/* Counter and Indicators */}
              <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3">
                {/* Counter */}
                <div className="bg-black/60 backdrop-blur-sm px-4 py-2 rounded-full text-sm text-white font-medium">
                  {currentIndex + 1} / {urls.length}
                </div>

                {/* Indicators */}
                <div className="flex gap-2 bg-black/40 backdrop-blur-sm px-3 py-2 rounded-full">
                  {urls.map((_, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentIndex(index)}
                      className={`h-2 rounded-full transition-all ${
                        index === currentIndex
                          ? "bg-white w-8"
                          : "bg-white/50 hover:bg-white/75 w-2"
                      }`}
                      aria-label={`Ir para mídia ${index + 1}`}
                    />
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
