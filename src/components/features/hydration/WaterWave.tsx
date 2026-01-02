"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface WaterWaveProps {
    progress: number;
    className?: string;
}

export function WaterWave({ progress, className }: WaterWaveProps) {
    const clampedProgress = Math.min(100, Math.max(0, progress));
    const waterLevel = 100 - clampedProgress;

    return (
        <div className={cn("relative w-32 h-32 overflow-hidden rounded-full", className)}>
            {/* Background */}
            <div className="absolute inset-0 bg-gradient-to-b from-blue-100 to-blue-50 dark:from-blue-950 dark:to-blue-900 rounded-full" />

            {/* Water Container */}
            <div className="absolute inset-0 overflow-hidden rounded-full">
                {/* Water */}
                <motion.div
                    className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-blue-500 to-cyan-400 dark:from-blue-600 dark:to-cyan-500"
                    initial={{ height: "0%" }}
                    animate={{ height: `${clampedProgress}%` }}
                    transition={{ duration: 1, ease: "easeOut" }}
                >
                    {/* Wave Effect 1 */}
                    <motion.div
                        className="absolute -top-2 left-0 right-0 h-4"
                        animate={{
                            x: ["-100%", "100%"],
                        }}
                        transition={{
                            duration: 3,
                            repeat: Infinity,
                            ease: "linear",
                        }}
                    >
                        <svg
                            viewBox="0 0 1200 120"
                            preserveAspectRatio="none"
                            className="w-[200%] h-full fill-cyan-300/50 dark:fill-cyan-400/50"
                        >
                            <path d="M0,0V46.29c47.79,22.2,103.59,32.17,158,28,70.36-5.37,136.33-33.31,206.8-37.5C438.64,32.43,512.34,53.67,583,72.05c69.27,18,138.3,24.88,209.4,13.08,36.15-6,69.85-17.84,104.45-29.34C989.49,25,1113-14.29,1200,52.47V0Z" />
                        </svg>
                    </motion.div>

                    {/* Wave Effect 2 */}
                    <motion.div
                        className="absolute -top-1 left-0 right-0 h-3"
                        animate={{
                            x: ["100%", "-100%"],
                        }}
                        transition={{
                            duration: 4,
                            repeat: Infinity,
                            ease: "linear",
                        }}
                    >
                        <svg
                            viewBox="0 0 1200 120"
                            preserveAspectRatio="none"
                            className="w-[200%] h-full fill-blue-400/30 dark:fill-blue-300/30"
                        >
                            <path d="M0,0V46.29c47.79,22.2,103.59,32.17,158,28,70.36-5.37,136.33-33.31,206.8-37.5C438.64,32.43,512.34,53.67,583,72.05c69.27,18,138.3,24.88,209.4,13.08,36.15-6,69.85-17.84,104.45-29.34C989.49,25,1113-14.29,1200,52.47V0Z" />
                        </svg>
                    </motion.div>

                    {/* Bubbles */}
                    {clampedProgress > 10 && (
                        <>
                            <motion.div
                                className="absolute w-2 h-2 bg-white/40 rounded-full"
                                style={{ left: "20%", bottom: "10%" }}
                                animate={{
                                    y: [0, -50, 0],
                                    opacity: [0.4, 0.8, 0.4],
                                }}
                                transition={{
                                    duration: 2,
                                    repeat: Infinity,
                                    ease: "easeInOut",
                                }}
                            />
                            <motion.div
                                className="absolute w-1.5 h-1.5 bg-white/30 rounded-full"
                                style={{ left: "60%", bottom: "20%" }}
                                animate={{
                                    y: [0, -40, 0],
                                    opacity: [0.3, 0.7, 0.3],
                                }}
                                transition={{
                                    duration: 2.5,
                                    repeat: Infinity,
                                    ease: "easeInOut",
                                    delay: 0.5,
                                }}
                            />
                            <motion.div
                                className="absolute w-1 h-1 bg-white/20 rounded-full"
                                style={{ left: "80%", bottom: "15%" }}
                                animate={{
                                    y: [0, -30, 0],
                                    opacity: [0.2, 0.5, 0.2],
                                }}
                                transition={{
                                    duration: 1.8,
                                    repeat: Infinity,
                                    ease: "easeInOut",
                                    delay: 1,
                                }}
                            />
                        </>
                    )}
                </motion.div>
            </div>

            {/* Glass Reflection */}
            <div className="absolute inset-0 rounded-full bg-gradient-to-br from-white/20 to-transparent pointer-events-none" />

            {/* Border */}
            <div className="absolute inset-0 rounded-full border-4 border-blue-200/50 dark:border-blue-700/50" />

            {/* Percentage Text */}
            <div className="absolute inset-0 flex items-center justify-center">
                <motion.span
                    key={clampedProgress}
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className={cn(
                        "text-2xl font-bold",
                        clampedProgress > 50 ? "text-white drop-shadow-lg" : "text-blue-600 dark:text-blue-300"
                    )}
                >
                    {Math.round(clampedProgress)}%
                </motion.span>
            </div>
        </div>
    );
}

