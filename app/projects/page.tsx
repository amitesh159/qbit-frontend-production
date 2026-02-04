"use client";

import { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, Clock, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/layout/navbar";
import { ProjectCard, ProjectGrid } from "@/components/project/project-card";
import { useAuthStore } from "@/stores/auth-store";
import { useProjectStore, type Project } from "@/stores/project-store";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";

/**
 * Projects List page (Dashboard)
 * Shows user's projects with create new option
 */
export default function ProjectsPage() {
    const router = useRouter();
    const { isAuthenticated, user, refreshUser } = useAuthStore();
    const { projects, setProjects } = useProjectStore();
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Check auth and load projects
    useEffect(() => {
        const loadData = async () => {
            try {
                // Refresh user data if not loaded
                if (!user) {
                    await refreshUser();
                }

                // Fetch projects
                const projectsList = await api.projects.list() as Project[];
                setProjects(projectsList);
            } catch (err) {
                console.error("Failed to load projects:", err);
                setError("Failed to load your projects");
            } finally {
                setIsLoading(false);
            }
        };

        if (isAuthenticated) {
            loadData();
        } else {
            // Not authenticated, redirect to sign in
            router.push("/auth/sign-in");
        }
    }, [isAuthenticated, user, refreshUser, router, setProjects]);

    const handleDeleteProject = async (projectId: string) => {
        if (!confirm("Are you sure you want to delete this project?")) return;

        try {
            await api.projects.delete(projectId);
            setProjects(projects.filter((p) => p.project_id !== projectId));
        } catch (err) {
            console.error("Failed to delete project:", err);
            setError("Failed to delete project");
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-black">
                <Navbar />
                <main className="pt-24 px-6 pb-12">
                    <div className="max-w-7xl mx-auto">
                        <div className="animate-pulse space-y-8">
                            <div className="h-8 bg-white/10 rounded w-48" />
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                                {[1, 2, 3, 4].map((i) => (
                                    <div key={i} className="aspect-video bg-white/5 rounded-xl" />
                                ))}
                            </div>
                        </div>
                    </div>
                </main>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-black">
            <Navbar />
            <main className="pt-24 px-6 pb-12">
                <div className="max-w-7xl mx-auto">
                    {/* Header */}
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h1 className="text-2xl font-bold text-white">My Projects</h1>
                            <p className="text-white/60 text-sm mt-1">
                                {projects.length} project{projects.length !== 1 ? "s" : ""}
                            </p>
                        </div>
                        <Link href="/">
                            <Button className="gap-2">
                                <Plus className="w-4 h-4" />
                                New Project
                            </Button>
                        </Link>
                    </div>

                    {/* Error message */}
                    {error && (
                        <div className="mb-6 p-4 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                            {error}
                        </div>
                    )}

                    {/* Projects grid */}
                    {projects.length === 0 ? (
                        <div className="text-center py-16">
                            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-white/5 flex items-center justify-center">
                                <Plus className="w-8 h-8 text-white/40" />
                            </div>
                            <h2 className="text-lg font-medium text-white mb-2">
                                No projects yet
                            </h2>
                            <p className="text-white/60 text-sm mb-6 max-w-sm mx-auto">
                                Create your first project and let AI build your web app
                            </p>
                            <Link href="/">
                                <Button className="gap-2">
                                    <Plus className="w-4 h-4" />
                                    Create First Project
                                </Button>
                            </Link>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                            {projects.map((project) => (
                                <div key={project.project_id} className="group relative">
                                    <Link href={`/projects/${project.project_id}`}>
                                        <article className="relative overflow-hidden rounded-xl transition-all duration-300 bg-white/[0.02] border border-white/[0.06] hover:bg-white/[0.04] hover:border-white/[0.1] hover:scale-[1.02]">
                                            {/* Preview placeholder */}
                                            <div className="aspect-video w-full bg-gray-900 flex items-center justify-center">
                                                <span className="text-4xl text-white/10">Σ</span>
                                            </div>

                                            {/* Content */}
                                            <div className="p-4">
                                                <h3 className="font-medium text-white truncate">
                                                    {project.name}
                                                </h3>
                                                <div className="flex items-center gap-2 mt-2 text-xs text-white/40">
                                                    <Clock className="w-3 h-3" />
                                                    <span>
                                                        {new Date(project.last_updated).toLocaleDateString()}
                                                    </span>
                                                </div>
                                                {project.summary?.stack && (
                                                    <div className="flex flex-wrap gap-1 mt-2">
                                                        {project.summary.stack.slice(0, 3).map((tech) => (
                                                            <span
                                                                key={tech}
                                                                className="px-1.5 py-0.5 text-xs bg-white/5 rounded text-white/60"
                                                            >
                                                                {tech}
                                                            </span>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        </article>
                                    </Link>

                                    {/* Delete button (shown on hover) */}
                                    <button
                                        onClick={() => handleDeleteProject(project.project_id)}
                                        className="absolute top-2 right-2 p-2 rounded-lg bg-black/80 text-red-400 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500/20"
                                        aria-label="Delete project"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}
