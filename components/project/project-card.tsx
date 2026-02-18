"use client";

import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Eye, Calendar, Zap, Code2, Trash2, ExternalLink } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { api } from "@/lib/api";

interface ProjectCardProps {
    id: string;
    name: string;
    description?: string;
    imageUrl?: string;
    uses?: number;
    author?: string;
    className?: string;
    // New metadata fields
    createdAt?: string;
    complexity?: "simple" | "moderate" | "complex";
    creditsUsed?: number;
    isOwner?: boolean; // Show delete button only for owned projects
    onDelete?: (id: string) => void; // Callback after successful delete
    onOpen?: (id: string) => void; // Callback to open project in workspace
}

/**
 * Project card component for community and dashboard projects
 * Features liquid glass styling, hover effects, and action buttons
 */
export function ProjectCard({
    id,
    name,
    description,
    imageUrl,
    uses,
    author,
    className,
    createdAt,
    complexity,
    creditsUsed,
    isOwner = false,
    onDelete,
    onOpen,
}: ProjectCardProps) {
    const router = useRouter();
    const [isDeleting, setIsDeleting] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

    // Format date for display
    const formatDate = (dateStr?: string) => {
        if (!dateStr) return null;
        const date = new Date(dateStr);
        return new Intl.DateTimeFormat("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
        }).format(date);
    };

    // Get complexity badge color
    const getComplexityColor = (level?: string) => {
        switch (level) {
            case "simple":
                return "bg-green-500/20 text-green-400 border-green-500/30";
            case "moderate":
                return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30";
            case "complex":
                return "bg-red-500/20 text-red-400 border-red-500/30";
            default:
                return "bg-gray-500/20 text-gray-400 border-gray-500/30";
        }
    };

    const handleOpen = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (onOpen) {
            onOpen(id);
        } else {
            // Fallback: navigate to project page
            router.push(`/projects/${id}`);
        }
    };

    const handleDelete = async (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();

        if (!showDeleteConfirm) {
            setShowDeleteConfirm(true);
            return;
        }

        setIsDeleting(true);
        try {
            await api.projects.delete(id);
            toast.success("Project deleted successfully");
            onDelete?.(id);
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Failed to delete project");
        } finally {
            setIsDeleting(false);
            setShowDeleteConfirm(false);
        }
    };

    return (
        <article
            className={cn(
                "group relative overflow-hidden rounded-2xl transition-all duration-300",
                "liquid-glass",
                "hover:scale-[1.02]",
                className
            )}
        >
            {/* Preview Image */}
            <div className="relative aspect-video w-full overflow-hidden bg-gray-900">
                {imageUrl ? (
                    <Image
                        src={imageUrl}
                        alt={name}
                        fill
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center text-white/20">
                        <Code2 className="w-12 h-12" />
                    </div>
                )}

                {/* Gradient overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />

                {/* Complexity Badge */}
                {complexity && (
                    <div className="absolute top-3 right-3">
                        <span
                            className={cn(
                                "px-3 py-1 rounded-full text-xs font-medium border backdrop-blur-sm",
                                getComplexityColor(complexity)
                            )}
                        >
                            {complexity}
                        </span>
                    </div>
                )}

                {/* Action Buttons Overlay - Show on hover */}
                <div className="absolute inset-0 flex items-center justify-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-black/40 backdrop-blur-sm">
                    <button
                        onClick={handleOpen}
                        className="px-6 py-3 bg-white text-black rounded-lg font-medium hover:bg-white/90 transition-colors flex items-center gap-2"
                    >
                        <ExternalLink className="w-4 h-4" />
                        Open
                    </button>
                    {isOwner && (
                        <button
                            onClick={handleDelete}
                            disabled={isDeleting}
                            className={cn(
                                "px-6 py-3 rounded-lg font-medium transition-colors flex items-center gap-2",
                                showDeleteConfirm
                                    ? "bg-red-500 text-white hover:bg-red-600"
                                    : "bg-white/10 text-white hover:bg-red-500/20 hover:text-red-400"
                            )}
                        >
                            <Trash2 className="w-4 h-4" />
                            {isDeleting ? "Deleting..." : showDeleteConfirm ? "Confirm?" : "Delete"}
                        </button>
                    )}
                </div>
            </div>

            {/* Content */}
            <div className="p-4">
                <h3 className="font-semibold text-white truncate text-lg">{name}</h3>
                {description && (
                    <p className="text-sm text-white/60 mt-1 line-clamp-2">{description}</p>
                )}

                {/* Meta info */}
                <div className="flex items-center flex-wrap gap-3 mt-4 text-xs text-white/50">
                    {createdAt && (
                        <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {formatDate(createdAt)}
                        </span>
                    )}
                    {creditsUsed !== undefined && (
                        <span className="flex items-center gap-1">
                            <Zap className="w-3 h-3" />
                            {creditsUsed} credits
                        </span>
                    )}
                    {author && <span className="flex items-center gap-1">by {author}</span>}
                    {uses !== undefined && (
                        <span className="flex items-center gap-1">
                            <Eye className="w-3 h-3" />
                            {uses.toLocaleString()} uses
                        </span>
                    )}
                </div>
            </div>

            {/* Click outside to cancel delete confirmation */}
            {showDeleteConfirm && (
                <div
                    className="absolute inset-0 z-10"
                    onClick={(e) => {
                        e.stopPropagation();
                        setShowDeleteConfirm(false);
                    }}
                />
            )}
        </article>
    );
}

interface ProjectGridProps {
    children: React.ReactNode;
    className?: string;
}

/**
 * Grid container for project cards
 */
export function ProjectGrid({ children, className }: ProjectGridProps) {
    return (
        <div
            className={cn(
                "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4",
                className
            )}
        >
            {children}
        </div>
    );
}
