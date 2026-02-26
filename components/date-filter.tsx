"use client"

import { useState, useEffect } from "react"
import { Calendar, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"
import { useDateFilter } from "@/lib/date-filter-context"

type DatePreset = "hoje" | "ontem" | "7dias" | "14dias" | "30dias" | "total" | "custom"

interface DayCell {
  date: Date
  isCurrentMonth: boolean
  isToday: boolean
  isInRange: boolean
  isRangeStart: boolean
  isRangeEnd: boolean
}

export function DateFilter() {
  const [mounted, setMounted] = useState(false)
  
  const today = new Date()
  const yesterday = new Date(today)
  yesterday.setDate(today.getDate() - 1)
  
  const { setDateRange } = useDateFilter()
  const [isOpen, setIsOpen] = useState(false)
  const [selectedPreset, setSelectedPreset] = useState<DatePreset>("7dias")

  // Por padrao, iniciar com os ultimos 7 dias (ontem - 6 dias ate ontem)
  const defaultEnd = new Date(yesterday)
  const defaultStart = new Date(yesterday)
  defaultStart.setDate(yesterday.getDate() - 6)

  const [startDate, setStartDate] = useState<Date>(defaultStart)
  const [endDate, setEndDate] = useState<Date>(defaultEnd)
  const [currentMonth, setCurrentMonth] = useState<Date>(new Date(today.getFullYear(), today.getMonth(), 1))
  const [hoverDate, setHoverDate] = useState<Date | null>(null)

  useEffect(() => {
    setMounted(true)
  }, [])

  // Sync local state with context whenever dates change
  useEffect(() => {
    setDateRange(startDate, endDate)
  }, [startDate, endDate, setDateRange])

  const getDateRange = (preset: DatePreset): { start: Date; end: Date } | null => {
    const now = new Date()
    const yesterday = new Date(now)
    yesterday.setDate(now.getDate() - 1)
    
    const end = new Date(yesterday)
    let start = new Date(yesterday)

    switch (preset) {
      case "hoje":
        start = new Date(yesterday)
        break
      case "ontem":
        start.setDate(yesterday.getDate())
        end.setDate(yesterday.getDate())
        break
      case "7dias":
        start.setDate(yesterday.getDate() - 6)
        break
      case "14dias":
        start.setDate(yesterday.getDate() - 13)
        break
      case "30dias":
        start.setDate(yesterday.getDate() - 29)
        break
      case "total":
        start.setFullYear(2020, 0, 1)
        break
      default:
        return null
    }

    return { start, end }
  }

  const handlePresetClick = (preset: DatePreset) => {
    setSelectedPreset(preset)
    const range = getDateRange(preset)
    if (range) {
      setStartDate(range.start)
      setEndDate(range.end)
    }
  }

  const formatDisplayDate = (date: Date) => {
    return date.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "2-digit" })
  }

  const getDisplayText = () => {
    return `${formatDisplayDate(startDate)} - ${formatDisplayDate(endDate)}`
  }

  const getDaysInMonth = (date: Date): DayCell[] => {
    const year = date.getFullYear()
    const month = date.getMonth()
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const daysInMonth = lastDay.getDate()
    const startDayOfWeek = firstDay.getDay()

    const days: DayCell[] = []

    // Previous month days
    const prevMonthLastDay = new Date(year, month, 0).getDate()
    for (let i = startDayOfWeek - 1; i >= 0; i--) {
      const date = new Date(year, month - 1, prevMonthLastDay - i)
      days.push({
        date,
        isCurrentMonth: false,
        isToday: false,
        isInRange: isDateInRange(date),
        isRangeStart: isSameDay(date, startDate),
        isRangeEnd: isSameDay(date, endDate),
      })
    }

    // Current month days
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day)
      days.push({
        date,
        isCurrentMonth: true,
        isToday: isSameDay(date, today),
        isInRange: isDateInRange(date),
        isRangeStart: isSameDay(date, startDate),
        isRangeEnd: isSameDay(date, endDate),
      })
    }

    // Next month days
    const remainingDays = 42 - days.length
    for (let day = 1; day <= remainingDays; day++) {
      const date = new Date(year, month + 1, day)
      days.push({
        date,
        isCurrentMonth: false,
        isToday: false,
        isInRange: isDateInRange(date),
        isRangeStart: isSameDay(date, startDate),
        isRangeEnd: isSameDay(date, endDate),
      })
    }

    return days
  }

  const isSameDay = (date1: Date, date2: Date) => {
    return (
      date1.getFullYear() === date2.getFullYear() &&
      date1.getMonth() === date2.getMonth() &&
      date1.getDate() === date2.getDate()
    )
  }

  const isDateInRange = (date: Date) => {
    return date >= startDate && date <= endDate
  }

  const handleDateClick = (date: Date) => {
    // Se já temos início e fim definidos, começar nova seleção
    if (startDate && endDate && !isSameDay(startDate, endDate)) {
      setStartDate(date)
      setEndDate(date)
      setSelectedPreset("custom")
    } 
    // Se só temos início (ou início = fim), definir o fim
    else if (startDate && isSameDay(startDate, endDate)) {
      if (date < startDate) {
        setEndDate(startDate)
        setStartDate(date)
      } else {
        setEndDate(date)
      }
      setSelectedPreset("custom")
    }
    // Primeira seleção
    else {
      setStartDate(date)
      setEndDate(date)
      setSelectedPreset("custom")
    }
  }

  const nextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1))
  }

  const prevMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1))
  }

  const getMonthName = (date: Date) => {
    return date.toLocaleDateString("pt-BR", { month: "long", year: "numeric" })
  }

  const weekDays = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"]

  const firstMonthDays = getDaysInMonth(currentMonth)
  const secondMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1)
  const secondMonthDays = getDaysInMonth(secondMonth)

  if (!mounted) {
    return (
      <Button 
        variant="outline" 
        className="gap-2 border-border bg-card hover:bg-card/80 h-9"
        disabled
        suppressHydrationWarning
      >
        <Calendar className="w-4 h-4 text-muted-foreground" />
        <span className="text-sm font-medium" suppressHydrationWarning>Carregando...</span>
      </Button>
    )
  }

  return (
    <div suppressHydrationWarning>
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
          <Button 
            variant="outline" 
            className="gap-2 border-border bg-card hover:bg-card/80 h-9"
          >
            <Calendar className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm font-medium">{getDisplayText()}</span>
            <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />
          </Button>
        </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="end">
        <div className="flex">
          {/* Sidebar with presets */}
          <div className="w-32 border-r border-border bg-muted/30 p-3">
            <div className="text-xs font-semibold text-muted-foreground mb-2">Presets</div>
            <div className="space-y-1">
              {[
                { key: "7dias", label: "7 dias" },
                { key: "14dias", label: "14 dias" },
                { key: "30dias", label: "30 dias" },
                { key: "total", label: "Total" },
              ].map((preset) => (
                <button
                  key={preset.key}
                  type="button"
                  onClick={() => handlePresetClick(preset.key as DatePreset)}
                  className={cn(
                    "w-full text-left px-2 py-1.5 text-sm rounded transition-colors",
                    selectedPreset === preset.key
                      ? "bg-primary text-primary-foreground"
                      : "hover:bg-muted text-foreground"
                  )}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Calendar */}
          <div className="p-4">
            <div className="flex gap-8">
              {/* First Month */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <button type="button" onClick={prevMonth} className="p-1 hover:bg-muted rounded">
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="text-sm font-semibold capitalize">{getMonthName(currentMonth)}</span>
                  <div className="w-6" />
                </div>
                <div className="grid grid-cols-7 gap-1">
                  {weekDays.map((day) => (
                    <div key={day} className="text-xs text-center text-muted-foreground w-8 h-8 flex items-center justify-center">
                      {day}
                    </div>
                  ))}
                  {firstMonthDays.map((day, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleDateClick(day.date)}
                      className={cn(
                        "w-8 h-8 text-sm rounded transition-colors",
                        !day.isCurrentMonth && "text-muted-foreground/40",
                        day.isToday && !day.isInRange && "border border-primary",
                        day.isInRange && "bg-emerald-500/20",
                        day.isRangeStart && "bg-emerald-500 text-white hover:bg-emerald-600",
                        day.isRangeEnd && "bg-blue-500 text-white hover:bg-blue-600",
                        !day.isInRange && !day.isToday && "hover:bg-muted"
                      )}
                    >
                      {day.date.getDate()}
                    </button>
                  ))}
                </div>
              </div>

              {/* Second Month */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="w-6" />
                  <span className="text-sm font-semibold capitalize">{getMonthName(secondMonth)}</span>
                  <button type="button" onClick={nextMonth} className="p-1 hover:bg-muted rounded">
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
                <div className="grid grid-cols-7 gap-1">
                  {weekDays.map((day) => (
                    <div key={day} className="text-xs text-center text-muted-foreground w-8 h-8 flex items-center justify-center">
                      {day}
                    </div>
                  ))}
                  {secondMonthDays.map((day, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleDateClick(day.date)}
                      className={cn(
                        "w-8 h-8 text-sm rounded transition-colors",
                        !day.isCurrentMonth && "text-muted-foreground/40",
                        day.isToday && !day.isInRange && "border border-primary",
                        day.isInRange && "bg-emerald-500/20",
                        day.isRangeStart && "bg-emerald-500 text-white hover:bg-emerald-600",
                        day.isRangeEnd && "bg-blue-500 text-white hover:bg-blue-600",
                        !day.isInRange && !day.isToday && "hover:bg-muted"
                      )}
                    >
                      {day.date.getDate()}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </PopoverContent>
    </Popover>
    </div>
  )
}
