"use client";

import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Droplets, Flame, Target, TrendingUp } from "lucide-react";

interface QuickStatsProps {
    currentIntake: number;
    dailyGoal: number;
    streak: number;
    weeklyAverage: number;
}

export function QuickStats({ currentIntake, dailyGoal, streak, weeklyAverage }: QuickStatsProps) {
    const stats = [
        {
            label: "Today",
            value: `${currentIntake}ml`,
            icon: Droplets,
            color: "text-blue-500",
            bgColor: "bg-blue-100 dark:bg-blue-900/30",
        },
        {
            label: "Goal",
            value: `${dailyGoal}ml`,
            icon: Target,
            color: "text-green-500",
            bgColor: "bg-green-100 dark:bg-green-900/30",
        },
        {
            label: "Streak",
            value: `${streak} days`,
            icon: Flame,
            color: "text-orange-500",
            bgColor: "bg-orange-100 dark:bg-orange-900/30",
        },
        {
            label: "Weekly Avg",
            value: `${weeklyAverage}ml`,
            icon: TrendingUp,
            color: "text-purple-500",
            bgColor: "bg-purple-100 dark:bg-purple-900/30",
        },
    ];

    return (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {stats.map((stat, index) => {
                const Icon = stat.icon;
                return (
                    <motion.div
                        key={stat.label}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                    >
                        <Card className="hover:shadow-md transition-shadow">
                            <CardContent className="p-4">
                                <div className="flex items-center gap-3">
                                    <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                                        <Icon className={`w-5 h-5 ${stat.color}`} />
                                    </div>
                                    <div>
                                        <p className="text-xs text-muted-foreground">{stat.label}</p>
                                        <p className="text-lg font-bold">{stat.value}</p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>
                );
            })}
        </div>
    );
}

