"use client";

import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Droplets, Trophy } from "lucide-react";
import { cn } from "@/lib/utils";

interface ProgressDisplayProps {
    current: number;
    goal: number;
    progress: number;
}

export function ProgressDisplay({ current, goal, progress }: ProgressDisplayProps) {
    const radius = 80;
    const stroke = 12;
    const normalizedRadius = radius - stroke * 2;
    const circumference = normalizedRadius * 2 * Math.PI;
    const strokeDashoffset = circumference - (progress / 100) * circumference;

    return (
        <div className="flex flex-col items-center justify-center p-6 space-y-6">
            <div className="relative flex items-center justify-center">
                {/* Glow Effect */}
                <div className="absolute inset-0 bg-blue-500/20 blur-3xl rounded-full scale-110" />

                <svg
                    height={radius * 2}
                    width={radius * 2}
                    className="rotate-[-90deg] transform relative z-10"
                >
                    <circle
                        stroke="currentColor"
                        fill="transparent"
                        strokeWidth={stroke}
                        strokeDasharray={circumference + " " + circumference}
                        style={{ strokeDashoffset: 0 }}
                        r={normalizedRadius}
                        cx={radius}
                        cy={radius}
                        className="text-muted/20"
                    />
                    <motion.circle
                        initial={{ strokeDashoffset: circumference }}
                        animate={{ strokeDashoffset }}
                        transition={{ duration: 1, ease: "easeOut" }}
                        stroke="currentColor"
                        fill="transparent"
                        strokeWidth={stroke}
                        strokeDasharray={circumference + " " + circumference}
                        strokeLinecap="round"
                        r={normalizedRadius}
                        cx={radius}
                        cy={radius}
                        className={cn(
                            "text-blue-500 drop-shadow-lg",
                            progress >= 100 ? "text-green-500" : "text-blue-500"
                        )}
                    />
                </svg>

                <div className="absolute inset-0 flex flex-col items-center justify-center text-center z-20">
                    <motion.div
                        key={current}
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="text-4xl font-bold tracking-tighter"
                    >
                        {Math.round(progress)}%
                    </motion.div>
                    <span className="text-sm text-muted-foreground font-medium">Daily Goal</span>
                </div>
            </div>

            <div className="text-center space-y-1">
                <div className="flex items-center justify-center gap-2 text-2xl font-bold">
                    <Droplets className="w-6 h-6 text-blue-500" />
                    <span>{current} / {goal} ml</span>
                </div>
                {progress >= 100 && (
                    <motion.div
                        initial={{ y: 10, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        className="flex items-center justify-center gap-2 text-green-500 font-medium"
                    >
                        <Trophy className="w-4 h-4" />
                        <span>Goal Completed!</span>
                    </motion.div>
                )}
            </div>
        </div>
    );
}
