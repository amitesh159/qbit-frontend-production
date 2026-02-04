"use client";

interface HeroBannerProps {
    badgeText?: string;
    badgeLabel?: string;
    title?: string;
    titleLine2?: string;
    description?: string;
    children?: React.ReactNode;
}

/**
 * Hero Banner Component - Lovable-inspired Design
 * Clean, centered layout focusing on the main message and chat input
 * Background is handled by EarthBackground wrapper
 */
export function HeroBanner({
    badgeLabel = "Qbit",
    badgeText = "AI-Powered Full-Stack Development",
    title = "Build something",
    titleLine2 = "Lovable",
    description = "Create apps and websites by chatting with AI",
    children,
}: HeroBannerProps) {
    return (
        <div className="min-h-screen flex items-center justify-center relative">
            {/* Hero Content */}
            <div className="max-w-4xl mx-auto px-6 py-32 text-center">
                {/* Badge */}
                <div className="mb-8 inline-flex items-center gap-3 rounded-full bg-white/10 px-3 py-2 ring-1 ring-white/15 backdrop-blur-md">
                    <span className="text-xs font-medium text-white/90 px-2 py-0.5 bg-white/20 rounded-full">
                        {badgeLabel}
                    </span>
                    <span className="text-sm font-medium text-white/90">
                        {badgeText}
                    </span>
                </div>

                {/* Title */}
                <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-bold text-white mb-6 leading-tight">
                    {title}{" "}
                    <span className="text-white/90">
                        {titleLine2}
                    </span>
                </h1>

                {/* Description */}
                <p className="text-lg sm:text-xl text-white/70 max-w-2xl mx-auto mb-12">
                    {description}
                </p>

                {/* Children slot for AI Prompt Input */}
                {children && (
                    <div className="max-w-3xl mx-auto">
                        {children}
                    </div>
                )}
            </div>
        </div>
    );
}

