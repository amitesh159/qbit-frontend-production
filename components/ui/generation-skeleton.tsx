"use client";

import { memo } from "react";
import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Generation Skeleton - Shows immediately after prompt submission
 * 
 * Purpose: Keep user engaged while SCP is being generated
 * Design: Monochrome with shimmer animations
 */
export const GenerationSkeleton = memo(function GenerationSkeleton({
    className
}: {
    className?: string;
}) {
    return (
        <div className={cn(
            "flex flex-col h-full overflow-hidden rounded-2xl",
            "bg-gradient-to-br from-neutral-950 to-black",
            "backdrop-blur-2xl border border-white/10",
            "animate-in fade-in duration-300",
            className
        )}>
            {/* Header Skeleton */}
            <div className="flex-shrink-0 p-4 border-b border-white/10">
                <div className="flex items-center gap-3">
                    {/* Pulsing icon */}
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-white/10 to-white/5 border border-white/10 flex items-center justify-center">
                        <Sparkles className="w-5 h-5 text-white/60 animate-pulse" />
                    </div>
                    <div className="flex-1">
                        {/* Title shimmer */}
                        <div className="h-4 w-32 bg-gradient-to-r from-neutral-800 via-neutral-700 to-neutral-800 rounded animate-shimmer bg-[length:200%_100%]" />
                        <div className="h-3 w-24 bg-gradient-to-r from-neutral-800 via-neutral-700 to-neutral-800 rounded mt-2 animate-shimmer bg-[length:200%_100%]" style={{ animationDelay: '0.1s' }} />
                    </div>
                </div>
            </div>

            {/* Content Skeleton */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {/* Analyzing message */}
                <div className="text-center py-8">
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10">
                        <div className="w-2 h-2 rounded-full bg-white/60 animate-pulse" />
                        <span className="text-sm text-white/80">Analyzing your request...</span>
                    </div>
                </div>

                {/* Shimmer lines (overview section) */}
                <div className="space-y-3">
                    <div className="h-3 w-full bg-gradient-to-r from-neutral-800 via-neutral-700 to-neutral-800 rounded animate-shimmer bg-[length:200%_100%]" />
                    <div className="h-3 w-5/6 bg-gradient-to-r from-neutral-800 via-neutral-700 to-neutral-800 rounded animate-shimmer bg-[length:200%_100%]" style={{ animationDelay: '0.2s' }} />
                    <div className="h-3 w-4/6 bg-gradient-to-r from-neutral-800 via-neutral-700 to-neutral-800 rounded animate-shimmer bg-[length:200%_100%]" style={{ animationDelay: '0.3s' }} />
                </div>

                {/* Feature blocks skeleton */}
                <div className="space-y-2 mt-6">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="p-3 rounded-lg bg-white/5 border border-white/5">
                            <div className="h-3 w-3/4 bg-gradient-to-r from-neutral-800 via-neutral-700 to-neutral-800 rounded animate-shimmer bg-[length:200%_100%]" style={{ animationDelay: `${i * 0.1}s` }} />
                            <div className="h-2 w-full bg-gradient-to-r from-neutral-800 via-neutral-700 to-neutral-800 rounded mt-2 animate-shimmer bg-[length:200%_100%]" style={{ animationDelay: `${i * 0.1 + 0.05}s` }} />
                        </div>
                    ))}
                </div>
            </div>

            {/* Footer Skeleton */}
            <div className="flex-shrink-0 p-3 border-t border-white/10">
                <div className="flex items-center justify-between">
                    <div className="h-3 w-24 bg-gradient-to-r from-neutral-800 via-neutral-700 to-neutral-800 rounded animate-shimmer bg-[length:200%_100%]" />
                    <div className="h-3 w-16 bg-gradient-to-r from-neutral-800 via-neutral-700 to-neutral-800 rounded animate-shimmer bg-[length:200%_100%]" style={{ animationDelay: '0.1s' }} />
                </div>
            </div>
        </div>
    );
});
