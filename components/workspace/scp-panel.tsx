"use client";

import { memo, useState } from "react";
import {
    ChevronRight,
    Target,
    Wrench,
    Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface SCPPanelProps {
    scp: any | null;
    className?: string;
}

/**
 * Clean SCP Document Viewer - Matching uploaded design
 * 
 * Design:
 * - NO borders or dividers
 * - Rounded corners
 * - Clean collapsible sections
 * - Same text sizes as reference
 */
export const SCPPanel = memo(function SCPPanel({
    scp,
    className
}: SCPPanelProps) {
    // Handle null or undefined SCP
    if (!scp) {
        return null;
    }

    // Normalize SCP structure - handle both flat and nested formats
    const projectName = scp.project?.name || scp.project_name || scp.name || "Project";
    const overview = scp.project?.overview || scp.overview || scp.summary || scp.description || "Building your application...";
    const features = scp.features || [];
    const complexity = scp.complexity || "moderate";
    const creditsRequired = scp.credits_required || scp.credits || 10;
    const techStack = scp.constraints?.stack || scp.tech_stack || scp.stack || [];

    return (
        <div className={cn("flex flex-col space-y-4", className)}>
            {/* Overview Section */}
            <CollapsibleSection
                title="Overview"
                icon={<Target className="w-4 h-4" />}
            >
                <p className="text-base text-white/90 leading-relaxed">
                    {overview}
                </p>
            </CollapsibleSection>

            {/* Features Section */}
            {features.length > 0 && (
                <CollapsibleSection
                    title="Features"
                    icon={<Zap className="w-4 h-4" />}
                    badge={features.length}
                >
                    <div className="space-y-3">
                        {features.map((feature: any, index: number) => (
                            <FeatureItem key={index} feature={feature} />
                        ))}
                    </div>
                </CollapsibleSection>
            )}

            {/* Tech Stack Section */}
            {techStack.length > 0 && (
                <CollapsibleSection
                    title="Tech Stack"
                    icon={<Wrench className="w-4 h-4" />}
                >
                    <div className="flex flex-wrap gap-2">
                        {techStack.map((tech: string, i: number) => (
                            <span key={i} className="px-3 py-1.5 text-sm font-medium rounded-full bg-white/10 text-white/90">
                                {tech}
                            </span>
                        ))}
                    </div>
                </CollapsibleSection>
            )}

            {/* Footer Stats - No border */}
            <div className="flex items-center justify-between text-xs text-white/60 pt-2">
                <span>Complexity: <strong className="text-white/80 capitalize">{complexity}</strong></span>
                <span>Credits: <strong className="text-white/80">{creditsRequired}</strong></span>
            </div>
        </div>
    );
});

function CollapsibleSection({
    title,
    icon,
    children,
    badge,
    defaultExpanded = true
}: {
    title: string;
    icon: React.ReactNode;
    children: React.ReactNode;
    badge?: number;
    defaultExpanded?: boolean;
}) {
    const [isExpanded, setIsExpanded] = useState(defaultExpanded);

    return (
        <div className="space-y-3">
            <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="w-full flex items-center justify-between hover:opacity-80 transition-opacity"
            >
                <div className="flex items-center gap-2">
                    <div className="text-white/80">{icon}</div>
                    <h3 className="text-base font-semibold text-white">{title}</h3>
                    {badge !== undefined && (
                        <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-white/10 text-white/80">
                            {badge}
                        </span>
                    )}
                </div>
                <ChevronRight
                    className={cn(
                        "w-4 h-4 text-white/60 transition-transform duration-200",
                        isExpanded && "rotate-90"
                    )}
                />
            </button>

            {isExpanded && (
                <div className="animate-in slide-in-from-top-2 duration-200">
                    {children}
                </div>
            )}
        </div>
    );
}

// Feature Item Component
function FeatureItem({ feature }: { feature: any }) {
    const name = typeof feature === 'string' ? feature : feature.name || feature.title || 'Feature';
    const description = typeof feature === 'string' ? '' : feature.description || feature.desc || '';

    return (
        <div className="space-y-1">
            <h4 className="text-base font-medium text-white/90">{name}</h4>
            {description && (
                <p className="text-sm text-white/60">{description}</p>
            )}
        </div>
    );
}
