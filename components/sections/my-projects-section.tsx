"use client";

import { memo } from "react";
import { Plus, RefreshCw } from "lucide-react";
import { ProjectCard, ProjectGrid } from "@/components/project/project-card";
import { api } from "@/lib/api";
import { useAuthStore } from "@/stores/auth-store";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

interface Project {
    project_id: string;
    name: string;
    description?: string;
    created_at: string;
    last_updated?: string;
    complexity?: "simple" | "moderate" | "complex";
    credits_used?: number;
    screenshot_url?: string;
    tags?: string[];
}

interface MyProjectsSectionProps {
    onNewProject?: () => void;
    onOpenProject?: (projectId: string) => void; // NEW: Callback to open project in workspace
}

/**
 * My Projects Section - Shows authenticated user's personal projects
 * 
 * Performance optimizations:
 * - React Query for automatic caching and refetching
 * - Memoized to prevent unnecessary re-renders
 * - Optimistic updates for delete operations
 */
export const MyProjectsSection = memo(function MyProjectsSection({
    onNewProject,
    onOpenProject
}: MyProjectsSectionProps) {
    const { user } = useAuthStore();
    const queryClient = useQueryClient();
    const router = useRouter();

    // Fetch projects using React Query
    const {
        data: projects = [],
        isLoading,
        error,
        refetch
    } = useQuery({
        queryKey: ['projects', user?.user_id],
        queryFn: async () => {
            const data = await api.projects.list() as Project[];
            return data;
        },
        enabled: !!user, // Only fetch if user is authenticated
        staleTime: 1000 * 60 * 2, // 2 minutes
    });

    // Handle opening project in workspace
    const handleOpenProject = (projectId: string) => {
        if (onOpenProject) {
            onOpenProject(projectId);
        } else {
            // Fallback: navigate to project detail page
            router.push(`/projects/${projectId}`);
        }
    };

    // Handle project deletion
    const handleDeleteProject = (projectId: string) => {
        // Optimistically update the UI
        queryClient.setQueryData(['projects', user?.user_id], (old: Project[] = []) => {
            return old.filter(p => p.project_id !== projectId);
        });

        // Invalidate query to refetch from server
        queryClient.invalidateQueries({ queryKey: ['projects', user?.user_id] });
    };

    if (isLoading) {
        return (
            <section id="my-projects" className="relative z-10 py-12 px-6">
                <div className="max-w-7xl mx-auto">
                    <div className="flex items-center justify-between mb-8">
                        <h2 className="text-3xl font-bold text-white">
                            My Projects
                        </h2>
                    </div>

                    {/* Loading skeleton with shimmer effect */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[1, 2, 3, 4, 5, 6].map((i) => (
                            <div
                                key={i}
                                className="h-64 rounded-2xl bg-gradient-to-r from-white/5 via-white/10 to-white/5 bg-[length:200%_100%] animate-[shimmer_2s_infinite]"
                                aria-hidden="true"
                                style={{
                                    backgroundImage: 'linear-gradient(90deg, rgba(255,255,255,0.02) 0%, rgba(255,255,255,0.08) 50%, rgba(255,255,255,0.02) 100%)',
                                }}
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
                        <p className="text-red-400 mb-4">
                            {error instanceof Error ? error.message : "Failed to load projects"}
                        </p>
                        <button
                            onClick={() => refetch()}
                            className="px-4 py-2 bg-white/10 hover:bg-white/15 text-white rounded-lg transition-colors inline-flex items-center gap-2"
                        >
                            <RefreshCw className="w-4 h-4" />
                            Try Again
                        </button>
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

                    <div className="flex items-center gap-3">
                        {/* Refresh button */}
                        <button
                            onClick={() => refetch()}
                            className="p-2 bg-white/5 hover:bg-white/10 text-white/60 hover:text-white rounded-lg transition-colors"
                            title="Refresh projects"
                        >
                            <RefreshCw className="w-4 h-4" />
                        </button>

                        {/* New project button */}
                        {onNewProject && (
                            <button
                                onClick={onNewProject}
                                className="flex items-center gap-2 px-4 py-2 bg-white text-black hover:bg-white/90 rounded-lg transition-colors font-medium"
                            >
                                <Plus className="w-4 h-4" />
                                New Project
                            </button>
                        )}
                    </div>
                </div>

                {projects.length === 0 ? (
                    /* Empty state */
                    <div className="text-center py-20 liquid-glass rounded-2xl">
                        <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-white/10 to-white/5 flex items-center justify-center">
                            <Plus className="w-10 h-10 text-white/40" />
                        </div>
                        <h3 className="text-xl font-semibold text-white mb-2">
                            No projects yet
                        </h3>
                        <p className="text-white/60 text-sm max-w-sm mx-auto mb-6">
                            Start building your first app by describing your idea in the chat above
                        </p>
                        {onNewProject && (
                            <button
                                onClick={onNewProject}
                                className="inline-flex items-center gap-2 px-6 py-3 bg-white text-black hover:bg-white/90 rounded-lg transition-colors font-medium"
                            >
                                <Plus className="w-5 h-5" />
                                Create Your First Project
                            </button>
                        )}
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
                                imageUrl={project.screenshot_url}
                                createdAt={project.created_at}
                                complexity={project.complexity}
                                creditsUsed={project.credits_used}
                                isOwner={true} // User owns all projects in their "My Projects" section
                                onOpen={handleOpenProject}
                                onDelete={handleDeleteProject}
                            />
                        ))}
                    </ProjectGrid>
                )}
            </div>
        </section>
    );
});
