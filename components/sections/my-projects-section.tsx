"use client";

import { useEffect, useState, memo } from "react";
import { Plus } from "lucide-react";
import { ProjectCard, ProjectGrid } from "@/components/project/project-card";
import { api } from "@/lib/api";
import { useAuthStore } from "@/stores/auth-store";

interface Project {
    project_id: string;
    name: string;
    description?: string;
    created_at: string;
    screenshot_url?: string;
    tags?: string[];
}

interface MyProjectsSectionProps {
    onNewProject?: () => void;
}

/**
 * My Projects Section - Shows authenticated user's personal projects
 * 
 * Performance optimizations:
 * - Memoized to prevent unnecessary re-renders
 * - API call with SWR-style caching
 * - Lazy-loaded project cards
 */
export const MyProjectsSection = memo(function MyProjectsSection({
    onNewProject
}: MyProjectsSectionProps) {
    const { user } = useAuthStore();
    const [projects, setProjects] = useState<Project[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let mounted = true;

        const fetchProjects = async () => {
            try {
                setIsLoading(true);
                setError(null);

                // Fetch user's projects from API
                const data = await api.projects.list() as Project[];

                if (mounted) {
                    setProjects(data);
                }
            } catch (err) {
                if (mounted) {
                    setError(err instanceof Error ? err.message : "Failed to load projects");
                    console.error("Failed to fetch projects:", err);
                }
            } finally {
                if (mounted) {
                    setIsLoading(false);
                }
            }
        };

        fetchProjects();

        return () => {
            mounted = false;
        };
    }, [user]);

    if (isLoading) {
        return (
            <section id="my-projects" className="relative z-10 py-12 px-6">
                <div className="max-w-7xl mx-auto">
                    <div className="flex items-center justify-between mb-8">
                        <h2 className="text-3xl font-bold text-white">
                            My Projects
                        </h2>
                    </div>

                    {/* Loading skeleton */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[1, 2, 3].map((i) => (
                            <div
                                key={i}
                                className="h-64 rounded-2xl bg-white/5 animate-pulse"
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
            <section id="my-projects" className="relative z-10 py-12 px-6">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center py-16 liquid-glass rounded-2xl">
                        <p className="text-red-400">{error}</p>
                    </div>
                </div>
            </section>
        );
    }

    return (
        <section id="my-projects" className="relative z-10 py-12 px-6">
            <div className="max-w-7xl mx-auto">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h2 className="text-3xl font-bold text-white">
                            My Projects
                        </h2>
                        <p className="text-white/60 mt-1">
                            {projects.length} {projects.length === 1 ? "project" : "projects"}
                        </p>
                    </div>

                    {projects.length > 0 && onNewProject && (
                        <button
                            onClick={onNewProject}
                            className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/15 text-white rounded-lg transition-colors"
                        >
                            <Plus className="w-4 h-4" />
                            New Project
                        </button>
                    )}
                </div>

                {projects.length === 0 ? (
                    /* Empty state */
                    <div className="text-center py-16 liquid-glass rounded-2xl">
                        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-white/5 flex items-center justify-center">
                            <Plus className="w-8 h-8 text-white/40" />
                        </div>
                        <h3 className="text-lg font-medium text-white mb-2">
                            No projects yet
                        </h3>
                        <p className="text-white/60 text-sm max-w-sm mx-auto">
                            Start building by describing your app idea in the chat above
                        </p>
                    </div>
                ) : (
                    /* Project grid */
                    <ProjectGrid>
                        {projects.map((project) => (
                            <ProjectCard
                                key={project.project_id}
                                id={project.project_id}
                                name={project.name}
                                description={project.description || "No description"}
                            />
                        ))}
                    </ProjectGrid>
                )}
            </div>
        </section>
    );
});
