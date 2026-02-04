"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
    User,
    Mail,
    Calendar,
    CreditCard,
    Settings,
    LogOut,
    ArrowLeft,
    Edit3,
    Shield,
    Zap
} from "lucide-react";
import { useAuthStore } from "@/stores/auth-store";
import { api } from "@/lib/api";
import { LiquidButton } from "@/components/ui/liquid-glass-button";
import { EarthBackground } from "@/components/layout/earth-background";
import { Navbar } from "@/components/layout/navbar";

interface UserCredits {
    credits_balance: number;
    credits_used: number;
    tier: string;
}

/**
 * User Profile Page
 * 
 * Features:
 * - User info display
 * - Credits balance widget
 * - Account settings links
 * - Logout functionality
 * - Apple-inspired liquid glass design
 */
export default function ProfilePage() {
    const router = useRouter();
    const { user, isAuthenticated, logout } = useAuthStore();
    const [credits, setCredits] = useState<UserCredits | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // Redirect if not authenticated
        if (!isAuthenticated) {
            router.push("/auth/sign-in");
            return;
        }

        // Fetch credits
        const fetchCredits = async () => {
            try {
                const data = await api.user.credits() as UserCredits;
                setCredits(data);
            } catch (err) {
                console.error("Failed to fetch credits:", err);
            } finally {
                setIsLoading(false);
            }
        };

        fetchCredits();
    }, [isAuthenticated, router]);

    const handleLogout = () => {
        logout();
        router.push("/");
    };

    if (!isAuthenticated || !user) {
        return (
            <EarthBackground>
                <Navbar />
                <div className="min-h-screen flex items-center justify-center">
                    <div className="text-center">
                        <div className="w-12 h-12 rounded-full bg-white/10 animate-pulse mx-auto mb-4" />
                        <p className="text-white/60">Loading...</p>
                    </div>
                </div>
            </EarthBackground>
        );
    }

    return (
        <EarthBackground>
            <Navbar />

            <main className="min-h-screen pt-24 pb-12 px-6">
                <div className="max-w-4xl mx-auto">
                    {/* Back Button */}
                    <Link
                        href="/"
                        className="inline-flex items-center gap-2 text-white/60 hover:text-white mb-8 transition-colors"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Back to Home
                    </Link>

                    {/* Profile Header Card */}
                    <div className="liquid-glass rounded-3xl p-8 mb-6">
                        <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
                            {/* Avatar */}
                            <div className="w-24 h-24 rounded-full bg-white/10 flex items-center justify-center text-white text-4xl font-bold">
                                {user.display_name?.[0]?.toUpperCase() || user.email?.[0]?.toUpperCase() || "U"}
                            </div>

                            {/* User Info */}
                            <div className="flex-1">
                                <h1 className="text-3xl font-bold text-white mb-2">
                                    {user.display_name || "User"}
                                </h1>
                                <p className="text-white/60 flex items-center gap-2">
                                    <Mail className="w-4 h-4" />
                                    {user.email}
                                </p>
                                {user.created_at && (
                                    <p className="text-white/40 text-sm flex items-center gap-2 mt-2">
                                        <Calendar className="w-4 h-4" />
                                        Member since {new Date(user.created_at).toLocaleDateString()}
                                    </p>
                                )}
                            </div>

                            {/* Edit Profile Button */}
                            <button className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/15 text-white rounded-xl transition-colors">
                                <Edit3 className="w-4 h-4" />
                                Edit Profile
                            </button>
                        </div>
                    </div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                        {/* Credits Card */}
                        <div className="liquid-glass rounded-3xl p-6">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                                    <Zap className="w-5 h-5 text-white" />
                                </div>
                                <h2 className="text-lg font-semibold text-white">Credits</h2>
                            </div>
                            {isLoading ? (
                                <div className="h-10 bg-white/5 rounded animate-pulse" />
                            ) : (
                                <>
                                    <p className="text-4xl font-bold text-white mb-1">
                                        {credits?.credits_balance ?? 0}
                                    </p>
                                    <p className="text-white/40 text-sm">
                                        {credits?.credits_used ?? 0} credits used
                                    </p>
                                </>
                            )}
                        </div>

                        {/* Plan Card */}
                        <div className="liquid-glass rounded-3xl p-6">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                                    <CreditCard className="w-5 h-5 text-white" />
                                </div>
                                <h2 className="text-lg font-semibold text-white">Plan</h2>
                            </div>
                            <p className="text-4xl font-bold text-white mb-1 capitalize">
                                {credits?.tier || "Free"}
                            </p>
                            <button className="text-white/60 hover:text-white text-sm transition-colors">
                                Upgrade Plan →
                            </button>
                        </div>

                        {/* Security Card */}
                        <div className="liquid-glass rounded-3xl p-6">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                                    <Shield className="w-5 h-5 text-white" />
                                </div>
                                <h2 className="text-lg font-semibold text-white">Security</h2>
                            </div>
                            <p className="text-lg font-medium text-white mb-1">
                                Password Protected
                            </p>
                            <button className="text-white/60 hover:text-white text-sm transition-colors">
                                Change Password →
                            </button>
                        </div>
                    </div>

                    {/* Quick Links */}
                    <div className="liquid-glass rounded-3xl p-6">
                        <h2 className="text-lg font-semibold text-white mb-4">Account Settings</h2>
                        <div className="space-y-2">
                            <Link
                                href="/settings"
                                className="flex items-center gap-3 p-4 rounded-2xl hover:bg-white/5 transition-colors text-white/80 hover:text-white"
                            >
                                <Settings className="w-5 h-5" />
                                <span>Account Settings</span>
                            </Link>
                            <Link
                                href="/settings/billing"
                                className="flex items-center gap-3 p-4 rounded-2xl hover:bg-white/5 transition-colors text-white/80 hover:text-white"
                            >
                                <CreditCard className="w-5 h-5" />
                                <span>Billing & Payments</span>
                            </Link>
                            <button
                                onClick={handleLogout}
                                className="w-full flex items-center gap-3 p-4 rounded-2xl hover:bg-red-500/10 transition-colors text-white/80 hover:text-red-400"
                            >
                                <LogOut className="w-5 h-5" />
                                <span>Sign Out</span>
                            </button>
                        </div>
                    </div>
                </div>
            </main>
        </EarthBackground>
    );
}
