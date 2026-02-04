"use client";

import React from "react";

interface EarthBackgroundProps {
    children: React.ReactNode;
    backgroundImage?: string;
    className?: string;
}

/**
 * Earth/Space Background Component
 * Based on the Lovable-inspired design with earth background
 * Provides full-screen background with gradient overlays
 */
export function EarthBackground({
    children,
    backgroundImage = "https://hoirqrkdgbmvpwutwuwj.supabase.co/storage/v1/object/public/assets/assets/0e2dbea0-c0a9-413f-a57b-af279633c0df_3840w.jpg",
    className = "",
}: EarthBackgroundProps) {
    return (
        <section className={`w-full isolate min-h-screen overflow-hidden relative ${className}`}>
            {/* Background Image */}
            <img
                src={backgroundImage}
                alt="Space background"
                className="w-full h-full object-cover absolute top-0 right-0 bottom-0 left-0"
            />

            {/* Gradient Overlay - Semi-transparent to show eclipse */}
            <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/60 to-black/90" />

            {/* Subtle ring overlay */}
            <div className="pointer-events-none absolute inset-0 ring-1 ring-black/30" />

            {/* Content */}
            <div className="relative z-10">
                {children}
            </div>
        </section>
    );
}
