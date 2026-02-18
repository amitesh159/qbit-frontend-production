"use client";

import { memo } from "react";
import { Monitor } from "lucide-react";
import { cn } from "@/lib/utils";

interface PreviewSkeletonProps {
    stage?: string;
    progress?: number;
    className?: string;
}

/**
 * Preview Skeleton - Shows during deployment before live preview
 * 
 * Purpose: Keep user engaged during dependency installation & server startup
 * Design: Realistic website skeleton with progress indicator
 */
export const PreviewSkeleton = memo(function PreviewSkeleton({
    stage = "Installing dependencies...",
    progress = 0,
    className
}: PreviewSkeletonProps) {
    return (
        <div className={cn(
            "h-full flex flex-col items-center justify-center",
            "bg-gradient-to-br from-neutral-950 to-black",
            "animate-in fade-in duration-500",
            className
        )}>
            {/* Website skeleton mockup */}
            <div className="w-full max-w-4xl mx-auto p-8 space-y-4">
                {/* Navbar skeleton */}
                <div className="h-16 w-full rounded-lg bg-gradient-to-r from-neutral-900 via-neutral-800 to-neutral-900 animate-shimmer bg-[length:200%_100%] border border-white/5" />

                {/* Main content area */}
                <div className="flex gap-4">
                    {/* Sidebar skeleton */}
                    <div className="w-48 space-y-3">
                        <div className="h-10 rounded-lg bg-gradient-to-r from-neutral-900 via-neutral-800 to-neutral-900 animate-shimmer bg-[length:200%_100%]" style={{ animationDelay: '0.1s' }} />
                        <div className="h-10 rounded-lg bg-gradient-to-r from-neutral-900 via-neutral-800 to-neutral-900 animate-shimmer bg-[length:200%_100%]" style={{ animationDelay: '0.2s' }} />
                        <div className="h-10 rounded-lg bg-gradient-to-r from-neutral-900 via-neutral-800 to-neutral-900 animate-shimmer bg-[length:200%_100%]" style={{ animationDelay: '0.3s' }} />
                    </div>

                    {/* Main content skeleton */}
                    <div className="flex-1 space-y-4">
                        <div className="h-32 rounded-lg bg-gradient-to-r from-neutral-900 via-neutral-800 to-neutral-900 animate-shimmer bg-[length:200%_100%]" style={{ animationDelay: '0.15s' }} />
                        <div className="grid grid-cols-3 gap-4">
                            {[1, 2, 3].map((i) => (
                                <div key={i} className="h-24 rounded-lg bg-gradient-to-r from-neutral-900 via-neutral-800 to-neutral-900 animate-shimmer bg-[length:200%_100%]" style={{ animationDelay: `${i * 0.1}s` }} />
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Status indicator */}
            <div className="mt-8 text-center max-w-md">
                <div className="w-16 h-16 rounded-2xl bg-white/5 mx-auto mb-4 flex items-center justify-center border border-white/10">
                    <Monitor className="w-8 h-8 text-white/40 animate-pulse" />
                </div>

                <h3 className="text-lg font-medium text-white mb-2">
                    {stage}
                </h3>

                {/* Progress bar */}
                <div className="w-full h-2 bg-neutral-900 rounded-full overflow-hidden border border-white/10">
                    <div
                        className="h-full bg-gradient-to-r from-neutral-600 to-neutral-500 transition-all duration-500 ease-out"
                        style={{ width: `${progress}%` }}
                    />
                </div>

                <p className="text-sm text-white/60 mt-3">
                    {progress < 30 && "Setting up environment..."}
                    {progress >= 30 && progress < 70 && "Installing packages..."}
                    {progress >= 70 && progress < 90 && "Starting servers..."}
                    {progress >= 90 && "Almost ready..."}
                </p>
            </div>
        </div>
    );
});
