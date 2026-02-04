"use client";

import { memo, useState } from "react";
import {
    Code2,
    ChevronRight,
    Sparkles,
    Layers,
    Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface SCPPanelProps {
    scp: any | null;
    className?: string;
}

/**
 * Premium SCP Document Viewer - Unified Glass Design
 * 
 * Handles both flat and nested SCP structures:
 * - Flat: { project_name, summary, features, complexity }
 * - Nested: { project: { name, overview }, features: [...] }
 */
export const SCPPanel = memo(function SCPPanel({
    scp,
    className
}: SCPPanelProps) {
    const [expandedSections, setExpandedSections] = useState<Set<string>>(
        new Set(["overview", "features"])
    );

    const toggleSection = (section: string) => {
        const newSet = new Set(expandedSections);
        if (newSet.has(section)) {
            newSet.delete(section);
        } else {
            newSet.add(section);
        }
        setExpandedSections(newSet);
    };

    // Handle null or undefined SCP
    if (!scp) {
        return (
            <div className={cn("flex flex-col items-center justify-center h-full p-8", className)}>
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-white/5 to-white/10 backdrop-blur-xl border border-white/10 flex items-center justify-center mb-4">
                    <Code2 className="w-8 h-8 text-white/40" />
                </div>
                <p className="text-sm text-white/60 text-center">
                    Your project specification will appear here
                </p>
            </div>
        );
    }

    // Normalize SCP structure - handle both flat and nested formats
    const projectName = scp.project?.name || scp.project_name || scp.name || "Project";
    const overview = scp.project?.overview || scp.overview || scp.summary || scp.description || "Building your application...";
    const features = scp.features || [];
    const complexity = scp.complexity || "moderate";
    const creditsRequired = scp.credits_required || scp.credits || 10;
    const techStack = scp.constraints?.stack || scp.tech_stack || scp.stack || [];

    console.log("[SCPPanel] Rendering with:", { projectName, overview, features: features.length, complexity });

    return (
        <div className={cn("flex flex-col h-full overflow-hidden rounded-2xl bg-gradient-to-br from-white/5 to-white/10 backdrop-blur-2xl border border-white/10", className)}>
            {/* Header */}
            <div className="flex-shrink-0 p-4 border-b border-white/10">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500/20 to-purple-500/20 backdrop-blur-xl border border-white/10 flex items-center justify-center">
                        <Sparkles className="w-5 h-5 text-white" />
                    </div>
                    <div>
                        <h2 className="text-sm font-semibold text-white">
                            {projectName}
                        </h2>
                        <p className="text-xs text-white/60">SCP Document</p>
                    </div>
                </div>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-4">
                {/* Overview Section */}
                <CollapsibleSection
                    title="Overview"
                    icon={<Layers className="w-4 h-4" />}
                    isExpanded={expandedSections.has("overview")}
                    onToggle={() => toggleSection("overview")}
                >
                    <p className="text-sm text-white/80 leading-relaxed">
                        {overview}
                    </p>
                </CollapsibleSection>

                {/* Features Section */}
                {features.length > 0 && (
                    <CollapsibleSection
                        title="Features"
                        icon={<Zap className="w-4 h-4" />}
                        isExpanded={expandedSections.has("features")}
                        onToggle={() => toggleSection("features")}
                        badge={features.length}
                    >
                        <div className="space-y-2">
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
                        icon={<Code2 className="w-4 h-4" />}
                        isExpanded={expandedSections.has("stack")}
                        onToggle={() => toggleSection("stack")}
                    >
                        <div className="flex flex-wrap gap-2">
                            {techStack.map((tech: string, i: number) => (
                                <span key={i} className="px-3 py-1 text-xs font-medium rounded-full bg-white/10 text-white/80 border border-white/10">
                                    {tech}
                                </span>
                            ))}
                        </div>
                    </CollapsibleSection>
                )}
            </div>

            {/* Footer Stats */}
            <div className="flex-shrink-0 p-3 border-t border-white/10">
                <div className="flex items-center justify-between text-xs text-white/60">
                    <span>Complexity: <strong className="text-white/80 capitalize">{complexity}</strong></span>
                    <span>Credits: <strong className="text-white/80">{creditsRequired}</strong></span>
                </div>
            </div>
        </div>
    );
});

// Collapsible Section Component
function CollapsibleSection({
    title,
    icon,
    children,
    isExpanded,
    onToggle,
    badge
}: {
    title: string;
    icon: React.ReactNode;
    children: React.ReactNode;
    isExpanded: boolean;
    onToggle: () => void;
    badge?: number;
}) {
    return (
        <div className="rounded-xl bg-white/5 border border-white/5 overflow-hidden">
            <button
                onClick={onToggle}
                className="w-full flex items-center justify-between p-3 hover:bg-white/5 transition-colors"
            >
                <div className="flex items-center gap-2">
                    <div className="text-white/80">{icon}</div>
                    <h3 className="text-sm font-medium text-white/90">{title}</h3>
                    {badge !== undefined && (
                        <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-white/10 text-white/80">
                            {badge}
                        </span>
                    )}
                </div>
                <ChevronRight className={cn(
                    "w-4 h-4 text-white/60 transition-transform duration-200",
                    isExpanded && "rotate-90"
                )} />
            </button>

            {isExpanded && (
                <div className="p-3 pt-0">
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
        <div className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors">
            <h4 className="text-sm font-medium text-white/90">{name}</h4>
            {description && (
                <p className="text-xs text-white/60 mt-1 line-clamp-2">{description}</p>
            )}
        </div>
    );
}
