"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { Flame, Trophy, Target } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

interface StreakDisplayProps {
    currentStreak: number;
    longestStreak: number;
    totalDaysCompleted: number;
    streakAtRisk?: boolean;
    className?: string;
}

export function StreakDisplay({
    currentStreak,
    longestStreak,
    totalDaysCompleted,
    streakAtRisk,
    className,
}: StreakDisplayProps) {
    return (
        <Card className={cn("overflow-hidden", className)}>
            <CardContent className="p-4">
                <div className="grid grid-cols-3 gap-4">
                    {/* Current Streak */}
                    <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <motion.div
                                    className={cn(
                                        "flex flex-col items-center justify-center p-3 rounded-xl",
                                        "bg-gradient-to-br from-orange-100 to-red-100 dark:from-orange-900/30 dark:to-red-900/30",
                                        streakAtRisk && "animate-pulse"
                                    )}
                                    whileHover={{ scale: 1.05 }}
                                >
                                    <motion.div
                                        animate={currentStreak > 0 ? {
                                            scale: [1, 1.2, 1],
                                        } : {}}
                                        transition={{ duration: 0.5, repeat: Infinity, repeatDelay: 2 }}
                                    >
                                        <Flame className={cn(
                                            "w-6 h-6",
                                            currentStreak > 0 ? "text-orange-500" : "text-muted-foreground"
                                        )} />
                                    </motion.div>
                                    <motion.span
                                        key={currentStreak}
                                        initial={{ scale: 0.5 }}
                                        animate={{ scale: 1 }}
                                        className="text-2xl font-bold mt-1"
                                    >
                                        {currentStreak}
                                    </motion.span>
                                    <span className="text-xs text-muted-foreground">Current</span>
                                    {streakAtRisk && (
                                        <span className="text-[10px] text-orange-500 font-medium mt-1">
                                            At Risk!
                                        </span>
                                    )}
                                </motion.div>
                            </TooltipTrigger>
                            <TooltipContent>
                                <p>Your current streak of consecutive days completing your goal</p>
                            </TooltipContent>
                        </Tooltip>
                    </TooltipProvider>

                    {/* Longest Streak */}
                    <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <motion.div
                                    className="flex flex-col items-center justify-center p-3 rounded-xl bg-gradient-to-br from-yellow-100 to-amber-100 dark:from-yellow-900/30 dark:to-amber-900/30"
                                    whileHover={{ scale: 1.05 }}
                                >
                                    <Trophy className="w-6 h-6 text-yellow-500" />
                                    <span className="text-2xl font-bold mt-1">{longestStreak}</span>
                                    <span className="text-xs text-muted-foreground">Best</span>
                                </motion.div>
                            </TooltipTrigger>
                            <TooltipContent>
                                <p>Your longest streak ever</p>
                            </TooltipContent>
                        </Tooltip>
                    </TooltipProvider>

                    {/* Total Days */}
                    <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <motion.div
                                    className="flex flex-col items-center justify-center p-3 rounded-xl bg-gradient-to-br from-green-100 to-emerald-100 dark:from-green-900/30 dark:to-emerald-900/30"
                                    whileHover={{ scale: 1.05 }}
                                >
                                    <Target className="w-6 h-6 text-green-500" />
                                    <span className="text-2xl font-bold mt-1">{totalDaysCompleted}</span>
                                    <span className="text-xs text-muted-foreground">Total</span>
                                </motion.div>
                            </TooltipTrigger>
                            <TooltipContent>
                                <p>Total days you&apos;ve completed your goal</p>
                            </TooltipContent>
                        </Tooltip>
                    </TooltipProvider>
                </div>

                {/* Motivation Message */}
                {currentStreak > 0 && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mt-4 text-center"
                    >
                        <p className="text-sm text-muted-foreground">
                            {currentStreak === 1 && "🌱 Great start! Keep it going tomorrow!"}
                            {currentStreak >= 2 && currentStreak < 7 && "🔥 You're building momentum!"}
                            {currentStreak >= 7 && currentStreak < 14 && "⚡ One week strong! Amazing!"}
                            {currentStreak >= 14 && currentStreak < 30 && "💪 Two weeks! Incredible dedication!"}
                            {currentStreak >= 30 && "👑 A month! You're a hydration legend!"}
                        </p>
                    </motion.div>
                )}
            </CardContent>
        </Card>
    );
}
