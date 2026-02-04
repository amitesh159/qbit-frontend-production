"use client";

import Link from "next/link";
import Image from "next/image";
import { useAuthStore } from "@/stores/auth-store";
import { Button } from "@/components/ui/button";
import { LogOut, User, Zap } from "lucide-react";
import { useScrollPosition } from "./scrolling-navbar";
import { cn } from "@/lib/utils";

/**
 * Global navigation bar component
 * Features:
 * - Centered layout with Elixirlabs logo
 * - Transparent initially, transforms to pill-shaped with scroll
 * - Liquid glass theming when scrolled
 * - Adaptive content for auth/unauth users
 */
export function Navbar() {
    const { isAuthenticated, user, logout } = useAuthStore();
    const isScrolled = useScrollPosition(50);

    return (
        <header className="fixed top-0 left-0 right-0 z-50 px-4 py-3 transition-all duration-300">
            <nav className="max-w-5xl mx-auto">
                <div
                    className={cn(
                        "flex items-center justify-center gap-1 px-1 py-1 transition-all duration-300",
                        isScrolled
                            ? "rounded-full bg-white/5 ring-1 ring-white/10 backdrop-blur-md shadow-lg liquid-glass"
                            : "rounded-lg bg-transparent"
                    )}
                >
                    {/* Logo */}
                    <Link
                        href="/"
                        className="flex items-center gap-2 px-3 py-2 text-xl font-bold text-white"
                    >
                        <Image
                            src="/Elixirlabs_transparent-logo.png"
                            alt="Elixirlabs"
                            width={32}
                            height={32}
                            className="object-contain"
                        />
                        <span className="hidden sm:inline">Elixirlabs</span>
                    </Link>

                    {/* Navigation Links - Desktop */}
                    <div className="hidden md:flex items-center gap-1">
                        <Link
                            href="/"
                            className="px-4 py-2 text-sm font-medium text-white/90 hover:text-white transition-colors rounded-full"
                        >
                            Home
                        </Link>
                        <Link
                            href="/community"
                            className="px-4 py-2 text-sm font-medium text-white/80 hover:text-white transition-colors rounded-full"
                        >
                            Community
                        </Link>
                        <Link
                            href="/pricing"
                            className="px-4 py-2 text-sm font-medium text-white/80 hover:text-white transition-colors rounded-full"
                        >
                            Pricing
                        </Link>

                        {isAuthenticated ? (
                            <>
                                <div className="flex items-center gap-2 ml-2 pl-2 border-l border-white/10">
                                    {/* Credits Display */}
                                    <div className="flex items-center gap-1 px-3 py-1.5 text-sm text-white/80">
                                        <Zap className="w-4 h-4 text-yellow-400" />
                                        <span>{user?.credits ?? 0}</span>
                                    </div>
                                    {/* User Avatar/Button */}
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        className="gap-2"
                                        onClick={logout}
                                    >
                                        <User className="w-4 h-4" />
                                        <span className="hidden lg:inline">{user?.display_name || user?.email}</span>
                                        <LogOut className="w-4 h-4" />
                                    </Button>
                                </div>
                            </>
                        ) : (
                            <>
                                <Link
                                    href="/auth/sign-in"
                                    className="px-4 py-2 text-sm font-medium text-white/80 hover:text-white transition-colors rounded-full"
                                >
                                    Log in
                                </Link>
                                <Link href="/auth/sign-up">
                                    <Button
                                        variant="default"
                                        size="sm"
                                        className="ml-1 rounded-full bg-white text-neutral-900 hover:bg-white/90"
                                    >
                                        Get started
                                    </Button>
                                </Link>
                            </>
                        )}
                    </div>

                    {/* Mobile Menu Button */}
                    <button
                        className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/10 ring-1 ring-white/15 backdrop-blur"
                        aria-label="Toggle menu"
                    >
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="24"
                            height="24"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="h-5 w-5 text-white/90"
                        >
                            <path d="M4 5h16" />
                            <path d="M4 12h16" />
                            <path d="M4 19h16" />
                        </svg>
                    </button>
                </div>
            </nav>
        </header>
    );
}
