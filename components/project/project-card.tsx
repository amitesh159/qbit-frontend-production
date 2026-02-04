import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Eye } from "lucide-react";

interface ProjectCardProps {
    id: string;
    name: string;
    description?: string;
    imageUrl?: string;
    uses?: number;
    author?: string;
    className?: string;
}

/**
 * Project card component for community and dashboard projects
 * Features liquid glass styling and hover effects
 */
export function ProjectCard({
    id,
    name,
    description,
    imageUrl,
    uses,
    author,
    className,
}: ProjectCardProps) {
    return (
        <Link href={`/projects/${id}`}>
            <article
                className={cn(
                    "group relative overflow-hidden rounded-2xl transition-all duration-300",
                    "bg-white/[0.02] border border-white/[0.06]",
                    "hover:bg-white/[0.04] hover:border-white/[0.1] hover:scale-[1.02]",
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
                            <Eye className="w-8 h-8" />
                        </div>
                    )}

                    {/* Gradient overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                </div>

                {/* Content */}
                <div className="p-4">
                    <h3 className="font-medium text-white truncate">{name}</h3>
                    {description && (
                        <p className="text-sm text-white/60 mt-1 line-clamp-2">{description}</p>
                    )}

                    {/* Meta info */}
                    <div className="flex items-center justify-between mt-3 text-xs text-white/40">
                        {author && <span>by {author}</span>}
                        {uses !== undefined && (
                            <span className="flex items-center gap-1">
                                <Eye className="w-3 h-3" />
                                {uses.toLocaleString()} uses
                            </span>
                        )}
                    </div>
                </div>
            </article>
        </Link>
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
