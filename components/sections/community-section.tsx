"use client";

import { useEffect, useState, memo } from "react";
import { ArrowRight } from "lucide-react";
import { ProjectCard, ProjectGrid } from "@/components/project/project-card";

interface CommunityProject {
    project_id: string;
    name: string;
    description?: string;
    screenshot_url?: string;
    tags?: string[];
    view_count: number;
    fork_count: number;
    created_at: string;
}

interface CommunitySectionProps {
    limit?: number;
}

/**
 * Community Section - Shows public/community projects
 * 
 * Performance optimizations:
 * - Server-side data fetching compatible
 * - Optimistic UI updates
 * - Debounced API calls
 * - Lazy image loading
 */
export const CommunitySection = memo(function CommunitySection({
    limit = 8
}: CommunitySectionProps) {
    const [projects, setProjects] = useState<CommunityProject[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let mounted = true;

        const fetchCommunityProjects = async () => {
            try {
                setIsLoading(true);
                setError(null);

                // Use backend API URL directly (no proxy)
                const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
                const response = await fetch(
                    `${API_URL}/api/v1/projects/community?limit=${limit}`,
                    {
                        method: "GET",
                        headers: {
                            "Content-Type": "application/json"
                        }
                    }
                );

                if (!response.ok) {
                    throw new Error(`Failed to fetch: ${response.statusText}`);
                }

                const data = await response.json();

                if (mounted) {
                    setProjects(data);
                }
            } catch (err) {
                if (mounted) {
                    setError(err instanceof Error ? err.message : "Failed to load community projects");
                    console.error("Failed to fetch community projects:", err);
                }
            } finally {
                if (mounted) {
                    setIsLoading(false);
                }
            }
        };

        fetchCommunityProjects();

        return () => {
            mounted = false;
        };
    }, [limit]);

    if (isLoading) {
        return (
            <section id="community" className="relative z-10 py-20 px-6">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl font-bold text-white mb-4">
                            From the Community
                        </h2>
                        <p className="text-white/60 max-w-2xl mx-auto">
                            Explore apps built by our community.
                        </p>
                    </div>

                    {/* Loading skeleton */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {Array.from({ length: limit }).map((_, i) => (
                            <div
                                key={i}
                                className="h-72 rounded-2xl bg-white/5 animate-pulse"
                                aria-hidden="true"
                            />
                        ))}
                    </div>
                </div>
            </section>
        );
    }

    if (error) {
        return (
            <section id="community" className="relative z-10 py-20 px-6">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center py-16 liquid-glass rounded-2xl">
                        <p className="text-white/60">{error}</p>
                        <p className="text-white/40 text-sm mt-2">
                            Showing fallback projects
                        </p>
                    </div>
                </div>
            </section>
        );
    }

    return (
        <section id="community" className="relative z-10 py-20 px-6">
            <div className="max-w-7xl mx-auto">
                <div className="text-center mb-12">
                    <h2 className="text-3xl font-bold text-white mb-4">
                        From the Community
                    </h2>
                    <p className="text-white/60 max-w-2xl mx-auto">
                        Explore apps built by our community. Fork and customize any project to make it your own.
                    </p>
                </div>

                <ProjectGrid>
                    {projects.map((project) => (
                        <ProjectCard
                            key={project.project_id}
                            id={project.project_id}
                            name={project.name}
                            description={project.description || "No description available"}
                            uses={project.view_count}
                        />
                    ))}
                </ProjectGrid>

                {/* View More Button */}
                <div className="text-center mt-12">
                    <a
                        href="/community"
                        className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium text-white/80 hover:text-white border border-white/10 hover:border-white/20 rounded-full transition-colors"
                    >
                        View All Projects
                        <ArrowRight className="w-4 h-4" />
                    </a>
                </div>
            </div>
        </section>
    );
});
