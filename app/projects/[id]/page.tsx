"use client";

import { use, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

interface ProjectDeepLinkProps {
    params: Promise<{
        id: string;
    }>;
}

/**
 * Project Deep Link Redirect Page
 * 
 * Redirects `/projects/[id]` to `/#project=[id]` for inline workspace experience.
 * This maintains shareable URLs while keeping the single-page architecture.
 * 
 * Flow:
 * 1. User visits /projects/abc123 (from bookmark or share link)
 * 2. This page loads and extracts project ID
 * 3. Redirects to /#project=abc123
 * 4. Main page detects hash and opens workspace with that project
 */
export default function ProjectDeepLink({ params }: ProjectDeepLinkProps) {
    const { id: projectId } = use(params);
    const router = useRouter();

    useEffect(() => {
        // Redirect to main page with project hash
        // Using replace() instead of push() to avoid adding to history
        router.replace(`/#project=${projectId}`);
    }, [projectId, router]);

    // Show loading state while redirecting
    return (
        <div className="min-h-screen bg-black flex items-center justify-center">
            <div className="text-center">
                <Loader2 className="w-12 h-12 text-white/60 animate-spin mx-auto mb-4" />
                <p className="text-white/60 text-sm">
                    Opening project...
                </p>
            </div>
        </div>
    );
}
