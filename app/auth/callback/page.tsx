"use client";

import { useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuthStore } from "@/stores/auth-store";

/**
 * GitHub callback handler inner component (uses useSearchParams)
 */
function GitHubCallbackHandler() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { setToken, refreshUser } = useAuthStore();

    useEffect(() => {
        const handleCallback = async () => {
            // Get token from URL (sent by backend after OAuth)
            const token = searchParams.get("token");
            const error = searchParams.get("error");

            if (error) {
                console.error("GitHub OAuth error:", error);
                router.push(`/auth/sign-in?error=${encodeURIComponent(error)}`);
                return;
            }

            if (token) {
                // Save token and refresh user data
                setToken(token);
                await refreshUser();

                // Check for redirect URL
                const redirect = searchParams.get("redirect") || "/projects";
                router.push(redirect);
            } else {
                // No token received
                router.push("/auth/sign-in?error=no_token");
            }
        };

        handleCallback();
    }, [searchParams, router, setToken, refreshUser]);

    return (
        <div className="min-h-screen bg-black flex items-center justify-center">
            <div className="text-center">
                <div className="w-16 h-16 mx-auto mb-4 border-4 border-white/20 border-t-white rounded-full animate-spin" />
                <p className="text-white/60">Completing sign in...</p>
            </div>
        </div>
    );
}

/**
 * GitHub OAuth callback page
 * Handles the redirect from GitHub after authentication
 */
export default function GitHubCallbackPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen bg-black flex items-center justify-center">
                <div className="text-center">
                    <div className="w-16 h-16 mx-auto mb-4 border-4 border-white/20 border-t-white rounded-full animate-spin" />
                    <p className="text-white/60">Loading...</p>
                </div>
            </div>
        }>
            <GitHubCallbackHandler />
        </Suspense>
    );
}
