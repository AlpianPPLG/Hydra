"use client";

import { motion } from "framer-motion";
import { Achievement } from "@/types/hydration";
import { ACHIEVEMENTS_CONFIG } from "@/lib/constants";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { Lock, CheckCircle2 } from "lucide-react";

interface AchievementsGridProps {
    achievements: Array<Achievement & { isUnlocked: boolean; unlockedAt?: string }>;
    currentStreak?: number;
    weeklyCompletions?: number;
    monthlyCompletions?: number;
    uniqueBeveragesCount?: number;
}

const rarityColors = {
    common: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
    rare: "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300",
    epic: "bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300",
    legendary: "bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300",
};

const rarityBorders = {
    common: "border-gray-200 dark:border-gray-700",
    rare: "border-blue-200 dark:border-blue-700",
    epic: "border-purple-200 dark:border-purple-700",
    legendary: "border-amber-200 dark:border-amber-700 ring-1 ring-amber-300/50",
};

export function AchievementsGrid({
    achievements,
    currentStreak = 0,
    weeklyCompletions = 0,
    monthlyCompletions = 0,
    uniqueBeveragesCount = 0,
}: AchievementsGridProps) {
    const getProgress = (achievement: Achievement & { isUnlocked: boolean }) => {
        if (achievement.isUnlocked) return 100;
        if (!achievement.maxProgress) return 0;

        switch (achievement.id) {
            case "streak-3":
            case "streak-7":
            case "streak-30":
                return Math.min(100, (currentStreak / achievement.maxProgress) * 100);
            case "variety-seeker":
                return Math.min(100, (uniqueBeveragesCount / achievement.maxProgress) * 100);
            case "consistent-week":
                return Math.min(100, (weeklyCompletions / achievement.maxProgress) * 100);
            case "monthly-champion":
                return Math.min(100, (monthlyCompletions / achievement.maxProgress) * 100);
            default:
                return 0;
        }
    };

    return (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {achievements.map((achievement) => {
                const progress = getProgress(achievement);

                return (
                    <motion.div
                        key={achievement.id}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        whileHover={{ scale: 1.02 }}
                        transition={{ duration: 0.2 }}
                    >
                        <Card
                            className={cn(
                                "relative overflow-hidden transition-all",
                                rarityBorders[achievement.rarity],
                                achievement.isUnlocked
                                    ? "opacity-100"
                                    : "opacity-60 grayscale-[30%]"
                            )}
                        >
                            {/* Rarity indicator */}
                            <div
                                className={cn(
                                    "absolute top-0 right-0 w-16 h-16 -mr-8 -mt-8 rotate-45",
                                    achievement.rarity === "legendary" && "bg-gradient-to-br from-amber-400 to-yellow-500",
                                    achievement.rarity === "epic" && "bg-gradient-to-br from-purple-400 to-purple-500",
                                    achievement.rarity === "rare" && "bg-gradient-to-br from-blue-400 to-blue-500",
                                    achievement.rarity === "common" && "bg-gradient-to-br from-gray-400 to-gray-500"
                                )}
                            />

                            <CardContent className="p-4">
                                <div className="flex flex-col items-center text-center space-y-2">
                                    {/* Icon */}
                                    <div
                                        className={cn(
                                            "relative w-12 h-12 rounded-full flex items-center justify-center text-2xl",
                                            achievement.isUnlocked
                                                ? "bg-primary/10"
                                                : "bg-muted"
                                        )}
                                    >
                                        {achievement.isUnlocked ? (
                                            <span>{achievement.icon}</span>
                                        ) : (
                                            <Lock className="w-5 h-5 text-muted-foreground" />
                                        )}
                                        {achievement.isUnlocked && (
                                            <CheckCircle2 className="absolute -bottom-1 -right-1 w-5 h-5 text-green-500 bg-background rounded-full" />
                                        )}
                                    </div>

                                    {/* Name */}
                                    <h4 className="font-semibold text-sm leading-tight">
                                        {achievement.name}
                                    </h4>

                                    {/* Description */}
                                    <p className="text-xs text-muted-foreground line-clamp-2">
                                        {achievement.description}
                                    </p>

                                    {/* Progress bar for locked achievements with progress */}
                                    {!achievement.isUnlocked && achievement.maxProgress && (
                                        <div className="w-full space-y-1">
                                            <Progress value={progress} className="h-1.5" />
                                            <span className="text-[10px] text-muted-foreground">
                                                {Math.round(progress)}%
                                            </span>
                                        </div>
                                    )}

                                    {/* Rarity badge */}
                                    <Badge
                                        variant="secondary"
                                        className={cn("text-[10px] capitalize", rarityColors[achievement.rarity])}
                                    >
                                        {achievement.rarity}
                                    </Badge>

                                    {/* Unlocked date */}
                                    {achievement.isUnlocked && achievement.unlockedAt && (
                                        <span className="text-[10px] text-muted-foreground">
                                            {new Date(achievement.unlockedAt).toLocaleDateString()}
                                        </span>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>
                );
            })}
        </div>
    );
}

