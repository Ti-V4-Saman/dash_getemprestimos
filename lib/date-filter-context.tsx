"use client"

import { createContext, useContext, useState, type ReactNode } from "react"

interface DateFilterContextType {
  startDate: Date
  endDate: Date
  setDateRange: (start: Date, end: Date) => void
}

const DateFilterContext = createContext<DateFilterContextType | undefined>(undefined)

export function DateFilterProvider({ children }: { children: ReactNode }) {
  const today = new Date()
  const yesterday = new Date(today)
  yesterday.setDate(today.getDate() - 1)

  // Por padrao, iniciar com os ultimos 7 dias (ontem - 6 dias ate ontem)
  const defaultEnd = new Date(yesterday)
  const defaultStart = new Date(yesterday)
  defaultStart.setDate(yesterday.getDate() - 6)

  const [startDate, setStartDate] = useState<Date>(defaultStart)
  const [endDate, setEndDate] = useState<Date>(defaultEnd)

  const setDateRange = (start: Date, end: Date) => {
    setStartDate(start)
    setEndDate(end)
  }

  return (
    <DateFilterContext.Provider value={{ startDate, endDate, setDateRange }}>
      {children}
    </DateFilterContext.Provider>
  )
}

export function useDateFilter() {
  const context = useContext(DateFilterContext)
  if (!context) {
    throw new Error("useDateFilter must be used within DateFilterProvider")
  }
  return context
}
