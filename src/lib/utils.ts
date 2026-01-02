import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { format, startOfWeek, endOfWeek, eachDayOfInterval, subDays, isToday, isSameDay, parseISO } from "date-fns"
import { DailyStats, BeverageType, IntakeRecord, WeeklyStats, MonthlyStats } from "@/types/hydration"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Format date to YYYY-MM-DD
export function formatDate(date: Date): string {
  return format(date, "yyyy-MM-dd")
}

// Format date for display
export function formatDisplayDate(date: Date | string): string {
  const d = typeof date === "string" ? parseISO(date) : date
  return format(d, "MMMM d, yyyy")
}

// Format time for display
export function formatTime(date: Date | string): string {
  const d = typeof date === "string" ? parseISO(date) : date
  return format(d, "h:mm a")
}

// Get week range
export function getWeekRange(date: Date): { start: Date; end: Date } {
  return {
    start: startOfWeek(date, { weekStartsOn: 0 }),
    end: endOfWeek(date, { weekStartsOn: 0 }),
  }
}

// Get days of current week
export function getDaysOfWeek(date: Date): Date[] {
  const { start, end } = getWeekRange(date)
  return eachDayOfInterval({ start, end })
}

// Get last N days
export function getLastNDays(n: number): Date[] {
  const today = new Date()
  return Array.from({ length: n }, (_, i) => subDays(today, n - 1 - i))
}

// Check if same day
export function isSameDayUtil(date1: Date | string, date2: Date | string): boolean {
  const d1 = typeof date1 === "string" ? parseISO(date1) : date1
  const d2 = typeof date2 === "string" ? parseISO(date2) : date2
  return isSameDay(d1, d2)
}

// Check if today
export function isTodayUtil(date: Date | string): boolean {
  const d = typeof date === "string" ? parseISO(date) : date
  return isToday(d)
}

// Calculate hydration effectiveness
export function calculateEffectiveHydration(amount: number, hydrationFactor: number): number {
  return Math.round(amount * hydrationFactor)
}

// Generate unique ID
export function generateId(): string {
  return crypto.randomUUID()
}

// Calculate recommended daily intake based on weight and factors
export function calculateRecommendedIntake(
  weightKg: number,
  activityMultiplier: number,
  climateMultiplier: number
): number {
  const baseIntake = weightKg * 30 // 30ml per kg
  return Math.round(baseIntake * activityMultiplier * climateMultiplier)
}

// Group records by date
export function groupRecordsByDate(records: IntakeRecord[]): Map<string, IntakeRecord[]> {
  const grouped = new Map<string, IntakeRecord[]>()

  records.forEach((record) => {
    const date = formatDate(parseISO(record.timestamp))
    const existing = grouped.get(date) || []
    grouped.set(date, [...existing, record])
  })

  return grouped
}

// Calculate daily stats from records
export function calculateDailyStats(records: IntakeRecord[], goal: number, date: string): DailyStats {
  const beverageBreakdown: Record<BeverageType, number> = {
    water: 0,
    tea: 0,
    coffee: 0,
    juice: 0,
    smoothie: 0,
    milk: 0,
    "sports-drink": 0,
    "sparkling-water": 0,
    other: 0,
  }

  let totalIntake = 0

  records.forEach((record) => {
    totalIntake += record.amount
    beverageBreakdown[record.beverageType] = (beverageBreakdown[record.beverageType] || 0) + record.amount
  })

  return {
    date,
    totalIntake,
    goal,
    percentage: Math.min(100, Math.round((totalIntake / goal) * 100)),
    beverageBreakdown,
    intakeCount: records.length,
  }
}

// Calculate weekly stats
export function calculateWeeklyStats(dailyStats: DailyStats[]): Omit<WeeklyStats, "weekStart" | "weekEnd"> {
  if (dailyStats.length === 0) {
    return {
      dailyStats: [],
      averageIntake: 0,
      totalIntake: 0,
      completionRate: 0,
      bestDay: null,
      worstDay: null,
    }
  }

  const totalIntake = dailyStats.reduce((sum, day) => sum + day.totalIntake, 0)
  const completedDays = dailyStats.filter((day) => day.percentage >= 100).length

  const sortedByIntake = [...dailyStats].sort((a, b) => b.totalIntake - a.totalIntake)

  return {
    dailyStats,
    averageIntake: Math.round(totalIntake / dailyStats.length),
    totalIntake,
    completionRate: Math.round((completedDays / dailyStats.length) * 100),
    bestDay: sortedByIntake[0] || null,
    worstDay: sortedByIntake[sortedByIntake.length - 1] || null,
  }
}

// Get greeting based on time of day
export function getGreeting(): string {
  const hour = new Date().getHours()
  if (hour < 12) return "Good Morning"
  if (hour < 17) return "Good Afternoon"
  return "Good Evening"
}

// Get motivational message based on progress
export function getMotivationalMessage(progress: number): string {
  if (progress === 0) return "Let's start hydrating! 💧"
  if (progress < 25) return "Great start! Keep going! 🌱"
  if (progress < 50) return "You're making progress! 💪"
  if (progress < 75) return "More than halfway there! 🎯"
  if (progress < 100) return "Almost at your goal! 🔥"
  if (progress === 100) return "Goal reached! Amazing! 🎉"
  return "You're super hydrated! 🌊"
}

// Format number with commas
export function formatNumber(num: number): string {
  return num.toLocaleString()
}

// Convert ml to liters
export function mlToLiters(ml: number): number {
  return ml / 1000
}

// Convert liters to ml
export function litersToMl(liters: number): number {
  return liters * 1000
}

// Get color based on progress
export function getProgressColor(progress: number): string {
  if (progress >= 100) return "text-green-500"
  if (progress >= 75) return "text-blue-500"
  if (progress >= 50) return "text-yellow-500"
  if (progress >= 25) return "text-orange-500"
  return "text-red-500"
}

// Get background color based on progress
export function getProgressBgColor(progress: number): string {
  if (progress >= 100) return "bg-green-500"
  if (progress >= 75) return "bg-blue-500"
  if (progress >= 50) return "bg-yellow-500"
  if (progress >= 25) return "bg-orange-500"
  return "bg-red-500"
}

// Debounce function
export function debounce<T extends (...args: unknown[]) => unknown>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null
  return (...args: Parameters<T>) => {
    if (timeout) clearTimeout(timeout)
    timeout = setTimeout(() => func(...args), wait)
  }
}

// Get random item from array
export function getRandomItem<T>(array: T[]): T {
  return array[Math.floor(Math.random() * array.length)]
}

// Pluralize word
export function pluralize(count: number, singular: string, plural?: string): string {
  return count === 1 ? singular : (plural || `${singular}s`)
}

// Calculate streak
export function calculateStreak(completedDates: string[]): number {
  if (completedDates.length === 0) return 0

  const sortedDates = [...completedDates].sort().reverse()
  const today = formatDate(new Date())
  const yesterday = formatDate(subDays(new Date(), 1))

  // Check if streak is still active (completed today or yesterday)
  if (sortedDates[0] !== today && sortedDates[0] !== yesterday) {
    return 0
  }

  let streak = 1
  for (let i = 1; i < sortedDates.length; i++) {
    const currentDate = parseISO(sortedDates[i - 1])
    const previousDate = parseISO(sortedDates[i])
    const diffDays = Math.round((currentDate.getTime() - previousDate.getTime()) / (1000 * 60 * 60 * 24))

    if (diffDays === 1) {
      streak++
    } else {
      break
    }
  }

  return streak
}

// Export data to JSON
export function exportToJson(data: object, filename: string): void {
  const json = JSON.stringify(data, null, 2)
  const blob = new Blob([json], { type: "application/json" })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = `${filename}.json`
  a.click()
  URL.revokeObjectURL(url)
}

// Export data to CSV
export function exportToCsv(data: object[], filename: string): void {
  if (data.length === 0) return

  const headers = Object.keys(data[0])
  const csvContent = [
    headers.join(","),
    ...data.map((row) =>
      headers.map((header) => {
        const value = (row as Record<string, unknown>)[header]
        return typeof value === "string" && value.includes(",")
          ? `"${value}"`
          : value
      }).join(",")
    ),
  ].join("\n")

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = `${filename}.csv`
  a.click()
  URL.revokeObjectURL(url)
}
