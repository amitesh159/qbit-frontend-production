"use client";

import { useAuthStore } from "@/stores/auth-store";
import { User, Zap, Settings } from "lucide-react";
import Link from "next/link";

/**
 * User Profile Widget
 * Displays user avatar, name, email, and credits
 * Shown only for authenticated users on main page
 */
export function UserProfileWidget() {
    const { user } = useAuthStore();

    if (!user) return null;

    return (
        <div className="max-w-7xl mx-auto px-6 py-8">
            <div className="liquid-glass rounded-3xl p-6 flex items-center justify-between">
                {/* User Info - Clickable to Profile */}
                <Link href="/profile" className="flex items-center gap-4 hover:opacity-80 transition-opacity">
                    {/* Avatar */}
                    <div className="w-16 h-16 rounded-2xl bg-white/10 flex items-center justify-center text-white text-2xl font-bold">
                        {user.display_name?.[0]?.toUpperCase() || user.email?.[0]?.toUpperCase() || "U"}
                    </div>

                    {/* Name & Email */}
                    <div>
                        <h3 className="text-lg font-semibold text-white">
                            {user.display_name || "User"}
                        </h3>
                        <p className="text-sm text-white/60">{user.email}</p>
                    </div>
                </Link>

                {/* Credits & Settings */}
                <div className="flex items-center gap-4">
                    {/* Credits */}
                    <div className="flex items-center gap-3 px-5 py-3 rounded-2xl bg-white/5 border border-white/10">
                        <Zap className="w-5 h-5 text-white/60" />
                        <div>
                            <p className="text-xs text-white/60">Credits</p>
                            <p className="text-lg font-semibold text-white">{user.credits ?? 0}</p>
                        </div>
                    </div>

                    {/* Profile Button */}
                    <Link
                        href="/profile"
                        className="p-3 rounded-2xl bg-white/5 hover:bg-white/10 transition-colors border border-white/10"
                    >
                        <User className="w-5 h-5 text-white/80" />
                    </Link>
                </div>
            </div>
        </div>
    );
}

