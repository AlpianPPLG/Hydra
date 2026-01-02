"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { HYDRATION_TIPS } from "@/lib/constants";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Lightbulb, Pause, Play } from "lucide-react";

export function TipsCarousel() {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isAutoPlay, setIsAutoPlay] = useState(true);

    useEffect(() => {
        if (!isAutoPlay) return;

        const interval = setInterval(() => {
            setCurrentIndex((prev) => (prev + 1) % HYDRATION_TIPS.length);
        }, 8000);

        return () => clearInterval(interval);
    }, [isAutoPlay]);

    const goToPrevious = () => {
        setCurrentIndex((prev) =>
            prev === 0 ? HYDRATION_TIPS.length - 1 : prev - 1
        );
    };

    const goToNext = () => {
        setCurrentIndex((prev) => (prev + 1) % HYDRATION_TIPS.length);
    };

    return (
        <Card className="bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-950/30 dark:to-cyan-950/30 border-blue-200 dark:border-blue-800">
            <CardContent className="pt-4">
                <div className="flex items-start gap-3">
                    <div className="p-2 rounded-full bg-blue-100 dark:bg-blue-900">
                        <Lightbulb className="w-5 h-5 text-blue-500" />
                    </div>

                    <div className="flex-1 min-h-[60px]">
                        <p className="text-xs font-medium text-blue-600 dark:text-blue-400 mb-1">
                            Hydration Tip #{currentIndex + 1}
                        </p>
                        <AnimatePresence mode="wait">
                            <motion.p
                                key={currentIndex}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                transition={{ duration: 0.3 }}
                                className="text-sm text-blue-700 dark:text-blue-300"
                            >
                                {HYDRATION_TIPS[currentIndex]}
                            </motion.p>
                        </AnimatePresence>
                    </div>
                </div>

                <div className="flex items-center justify-between mt-4">
                    <div className="flex items-center gap-1">
                        {HYDRATION_TIPS.map((_, index) => (
                            <button
                                key={index}
                                onClick={() => setCurrentIndex(index)}
                                className={`w-1.5 h-1.5 rounded-full transition-all ${
                                    index === currentIndex
                                        ? "bg-blue-500 w-3"
                                        : "bg-blue-300 dark:bg-blue-700"
                                }`}
                            />
                        ))}
                    </div>

                    <div className="flex items-center gap-1">
                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7"
                            onClick={() => setIsAutoPlay(!isAutoPlay)}
                        >
                            {isAutoPlay ? (
                                <Pause className="w-3 h-3" />
                            ) : (
                                <Play className="w-3 h-3" />
                            )}
                        </Button>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7"
                            onClick={goToPrevious}
                        >
                            <ChevronLeft className="w-4 h-4" />
                        </Button>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7"
                            onClick={goToNext}
                        >
                            <ChevronRight className="w-4 h-4" />
                        </Button>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}

