export type Unit = "ml" | "liter";

// Beverage types for tracking different drinks
export type BeverageType =
  | "water"
  | "tea"
  | "coffee"
  | "juice"
  | "smoothie"
  | "milk"
  | "sports-drink"
  | "sparkling-water"
  | "other";

export interface BeverageInfo {
  id: BeverageType;
  name: string;
  icon: string;
  hydrationFactor: number; // 1.0 = 100% hydration, 0.8 = 80% etc
  color: string;
}

export interface IntakeRecord {
  id: string;
  amount: number;
  timestamp: string; // ISO date
  beverageType: BeverageType;
  note?: string;
}

export interface DailyRecord {
  date: string; // YYYY-MM-DD format
  totalIntake: number;
  goal: number;
  completed: boolean;
  records: IntakeRecord[];
}

export interface HydrationState {
  dailyGoal: number;
  currentIntake: number;
  unit: Unit;
  history: IntakeRecord[];
  lastUpdated: string; // ISO date
  weeklyHistory: DailyRecord[];
}

export interface ReminderSettings {
  enabled: boolean;
  intervalMinutes: number; // e.g. 30, 60, 90
  startTime: string; // "09:00"
  endTime: string; // "20:00"
  sound: boolean;
  vibration: boolean;

  // Smart/Adaptive mode
  adaptiveEnabled?: boolean;
  adaptiveSensitivity?: "low" | "medium" | "high";
  adaptiveMinIntervalMinutes?: number;
  adaptiveMaxIntervalMinutes?: number;
  adaptiveQuietHoursStart?: string; // "22:00"
  adaptiveQuietHoursEnd?: string; // "07:00"
  adaptiveDailyNudgeLimit?: number;
}

// Hydration planner
export type PlanStrategy = "even" | "custom";

export interface HourlyTarget {
  hour: number; // 0-23
  targetMl: number; // >= 0
}

export interface HydrationPlan {
  enabled: boolean;
  version: number;
  updatedAt: string; // ISO
  timezone?: string;
  dailyGoalMl: number;
  strategy: PlanStrategy;
  schedule: HourlyTarget[]; // length 24 recommended
}

// Streak tracking
export interface StreakData {
  currentStreak: number;
  longestStreak: number;
  lastCompletedDate: string | null;
  totalDaysCompleted: number;
  weeklyCompletions: number; // completions in current week
  monthlyCompletions: number; // completions in current month
}

// Achievement system
export type AchievementId =
  | "first-glass"
  | "goal-reached"
  | "streak-3"
  | "streak-7"
  | "streak-30"
  | "early-bird"
  | "night-owl"
  | "hydration-master"
  | "variety-seeker"
  | "consistent-week"
  | "super-hydrated"
  | "monthly-champion";

export interface Achievement {
  id: AchievementId;
  name: string;
  description: string;
  icon: string;
  unlockedAt?: string;
  progress?: number;
  maxProgress?: number;
  rarity: "common" | "rare" | "epic" | "legendary";
}

export interface AchievementsState {
  unlocked: Achievement[];
  displayed: AchievementId[];
}

// Statistics
export interface DailyStats {
  date: string;
  totalIntake: number;
  goal: number;
  percentage: number;
  beverageBreakdown: Record<BeverageType, number>;
  intakeCount: number;
}

export interface WeeklyStats {
  weekStart: string;
  weekEnd: string;
  dailyStats: DailyStats[];
  averageIntake: number;
  totalIntake: number;
  completionRate: number;
  bestDay: DailyStats | null;
  worstDay: DailyStats | null;
}

export interface MonthlyStats {
  month: string; // YYYY-MM
  weeklyStats: WeeklyStats[];
  averageIntake: number;
  totalIntake: number;
  completionRate: number;
  daysCompleted: number;
  totalDays: number;
}

// User Profile
export interface UserProfile {
  name: string;
  weight: number; // kg
  activityLevel: "sedentary" | "light" | "moderate" | "active" | "very-active";
  climate: "cold" | "temperate" | "hot";
  avatar?: string;
  createdAt: string;
}

// App Settings
export interface AppSettings {
  theme: "light" | "dark" | "system";
  unit: Unit;
  language: string;
  showAnimations: boolean;
  compactMode: boolean;
  showTips: boolean;
}

// Export/Import
export interface ExportData {
  version: string;
  exportedAt: string;
  profile: UserProfile;
  hydration: HydrationState;
  reminders: ReminderSettings;
  achievements: AchievementsState;
  settings: AppSettings;
}
