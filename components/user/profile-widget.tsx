"use client";

import { useAuthStore } from "@/stores/auth-store";
import { User, Zap, Settings, TrendingUp } from "lucide-react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

/**
 * User Profile Widget
 * Displays user avatar, name, email, and real-time credits
 * Shown only for authenticated users on main page
 */
export function UserProfileWidget() {
    const { user } = useAuthStore();

    // Fetch real-time user credits
    const { data: credits, isLoading: creditsLoading } = useQuery({
        queryKey: ['user-credits', user?.user_id],
        queryFn: async () => {
            const response = await api.user.credits() as { credits: number };
            return response.credits;
        },
        enabled: !!user,
        staleTime: 1000 * 30, // 30 seconds - credits need fresher data
        refetchInterval: 1000 * 60, // Refetch every minute
    });

    if (!user) return null;

    // Display credits from query or fallback to user object
    const displayCredits = credits ?? user.credits ?? 0;

    return (
        <div className="max-w-7xl mx-auto px-6 py-8">
            <div className="liquid-glass rounded-3xl p-6 flex items-center justify-between hover:scale-[1.01] transition-transform">
                {/* User Info - Clickable to Profile */}
                <Link href="/profile" className="flex items-center gap-4 hover:opacity-80 transition-opacity group">
                    {/* Avatar with gradient border */}
                    <div className="relative">
                        <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-white/5 rounded-2xl blur-sm group-hover:blur-md transition-all"></div>
                        <div className="relative w-16 h-16 rounded-2xl bg-gradient-to-br from-white/10 to-white/5 flex items-center justify-center text-white text-2xl font-bold border border-white/10">
                            {user.display_name?.[0]?.toUpperCase() || user.email?.[0]?.toUpperCase() || "U"}
                        </div>
                    </div>

                    {/* Name & Email */}
                    <div>
                        <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                            {user.display_name || "User"}
                        </h3>
                        <p className="text-sm text-white/60">{user.email}</p>
                    </div>
                </Link>

                {/* Credits & Settings */}
                <div className="flex items-center gap-4">
                    {/* Credits Display */}
                    <div className="flex items-center gap-3 px-5 py-3 rounded-2xl bg-gradient-to-br from-white/10 to-white/5 border border-white/10 hover:border-white/20 transition-colors">
                        <div className="relative">
                            <Zap className="w-5 h-5 text-yellow-400" fill="currentColor" />
                            {creditsLoading && (
                                <div className="absolute inset-0 animate-pulse">
                                    <Zap className="w-5 h-5 text-yellow-400/50" />
                                </div>
                            )}
                        </div>
                        <div>
                            <p className="text-xs text-white/60 uppercase tracking-wide">Credits</p>
                            <p className="text-xl font-bold text-white tabular-nums">
                                {creditsLoading ? "..." : displayCredits.toLocaleString()}
                            </p>
                        </div>
                        {!creditsLoading && displayCredits < 100 && (
                            <div className="ml-1 text-orange-400" title="Low credits">
                                <TrendingUp className="w-4 h-4" />
                            </div>
                        )}
                    </div>

                    {/* Profile Button */}
                    <Link
                        href="/profile"
                        className="p-3 rounded-2xl bg-white/5 hover:bg-white/10 transition-colors border border-white/10 hover:border-white/20"
                        title="View Profile"
                    >
                        <User className="w-5 h-5 text-white/80" />
                    </Link>
                </div>
            </div>
        </div>
    );
}

