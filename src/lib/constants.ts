import { BeverageInfo, BeverageType, Achievement } from "@/types/hydration";

export const DEFAULT_DAILY_GOAL = 2000; // ml
export const DEFAULT_INTAKE_AMOUNT = 250; // ml
export const MIN_GOAL = 500;
export const MAX_GOAL = 5000;
export const PRESET_AMOUNTS = [100, 200, 250, 500];

export const STORAGE_KEYS = {
    HYDRATION: "hydration-data",
    REMINDER: "hydration-reminder",
    THEME: "ui-theme",
    STREAK: "hydration-streak",
    ACHIEVEMENTS: "hydration-achievements",
    PROFILE: "user-profile",
    SETTINGS: "app-settings",
    STATISTICS: "hydration-statistics",
    PLAN: "hydration-plan",
    PLAN_HISTORY: "hydration-plan-history",
};

// Beverage configurations with hydration factors
export const BEVERAGES: Record<BeverageType, BeverageInfo> = {
    "water": {
        id: "water",
        name: "Water",
        icon: "💧",
        hydrationFactor: 1.0,
        color: "#3b82f6",
    },
    "tea": {
        id: "tea",
        name: "Tea",
        icon: "🍵",
        hydrationFactor: 0.95,
        color: "#84cc16",
    },
    "coffee": {
        id: "coffee",
        name: "Coffee",
        icon: "☕",
        hydrationFactor: 0.8,
        color: "#78350f",
    },
    "juice": {
        id: "juice",
        name: "Juice",
        icon: "🧃",
        hydrationFactor: 0.85,
        color: "#f97316",
    },
    "smoothie": {
        id: "smoothie",
        name: "Smoothie",
        icon: "🥤",
        hydrationFactor: 0.9,
        color: "#ec4899",
    },
    "milk": {
        id: "milk",
        name: "Milk",
        icon: "🥛",
        hydrationFactor: 0.87,
        color: "#fafafa",
    },
    "sports-drink": {
        id: "sports-drink",
        name: "Sports Drink",
        icon: "⚡",
        hydrationFactor: 1.0,
        color: "#22c55e",
    },
    "sparkling-water": {
        id: "sparkling-water",
        name: "Sparkling Water",
        icon: "🫧",
        hydrationFactor: 1.0,
        color: "#06b6d4",
    },
    "other": {
        id: "other",
        name: "Other",
        icon: "🍹",
        hydrationFactor: 0.7,
        color: "#8b5cf6",
    },
};

// Achievement definitions
export const ACHIEVEMENTS_CONFIG: Achievement[] = [
    {
        id: "first-glass",
        name: "First Drop",
        description: "Log your first glass of water",
        icon: "💧",
        rarity: "common",
    },
    {
        id: "goal-reached",
        name: "Daily Champion",
        description: "Reach your daily hydration goal for the first time",
        icon: "🏆",
        rarity: "common",
    },
    {
        id: "streak-3",
        name: "Consistency Starter",
        description: "Maintain a 3-day streak of reaching your goal",
        icon: "🔥",
        rarity: "common",
        maxProgress: 3,
    },
    {
        id: "streak-7",
        name: "Week Warrior",
        description: "Maintain a 7-day streak of reaching your goal",
        icon: "⚡",
        rarity: "rare",
        maxProgress: 7,
    },
    {
        id: "streak-30",
        name: "Monthly Master",
        description: "Maintain a 30-day streak of reaching your goal",
        icon: "👑",
        rarity: "legendary",
        maxProgress: 30,
    },
    {
        id: "early-bird",
        name: "Early Bird",
        description: "Log water intake before 7 AM",
        icon: "🌅",
        rarity: "rare",
    },
    {
        id: "night-owl",
        name: "Night Owl",
        description: "Log water intake after 10 PM",
        icon: "🦉",
        rarity: "rare",
    },
    {
        id: "hydration-master",
        name: "Hydration Master",
        description: "Drink 3L in a single day",
        icon: "🌊",
        rarity: "epic",
    },
    {
        id: "variety-seeker",
        name: "Variety Seeker",
        description: "Try 5 different beverage types",
        icon: "🎨",
        rarity: "rare",
        maxProgress: 5,
    },
    {
        id: "consistent-week",
        name: "Perfect Week",
        description: "Complete your goal every day for a week",
        icon: "📅",
        rarity: "epic",
        maxProgress: 7,
    },
    {
        id: "super-hydrated",
        name: "Super Hydrated",
        description: "Exceed your daily goal by 50%",
        icon: "💪",
        rarity: "rare",
    },
    {
        id: "monthly-champion",
        name: "Monthly Champion",
        description: "Complete your goal at least 25 days in a month",
        icon: "🎖️",
        rarity: "legendary",
        maxProgress: 25,
    },
];

// Hydration tips
export const HYDRATION_TIPS = [
    "Drink a glass of water first thing in the morning to kickstart your metabolism.",
    "Keep a water bottle at your desk as a visual reminder to drink.",
    "Set reminders on your phone to drink water throughout the day.",
    "Eat water-rich foods like cucumbers, watermelon, and oranges.",
    "Drink a glass of water before each meal to aid digestion.",
    "If you feel hungry, try drinking water first - sometimes thirst is mistaken for hunger.",
    "Add a slice of lemon or cucumber to make water more appealing.",
    "Track your water intake to stay accountable.",
    "Replace one sugary drink per day with water.",
    "Drink more water during exercise and hot weather.",
    "Your urine color can indicate hydration - aim for light yellow.",
    "Herbal teas count toward your daily water intake.",
    "Cold water may boost your metabolism slightly.",
    "Staying hydrated helps maintain energy levels and focus.",
    "Proper hydration supports healthy skin.",
];

// Recommended daily intake based on weight (ml per kg)
export const ML_PER_KG_BASE = 30;

// Activity level multipliers
export const ACTIVITY_MULTIPLIERS = {
    "sedentary": 1.0,
    "light": 1.1,
    "moderate": 1.2,
    "active": 1.3,
    "very-active": 1.5,
};

// Climate multipliers
export const CLIMATE_MULTIPLIERS = {
    "cold": 0.9,
    "temperate": 1.0,
    "hot": 1.2,
};

// Days of week
export const DAYS_OF_WEEK = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export const DAYS_OF_WEEK_FULL = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

// Months
export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const MONTHS_FULL = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
