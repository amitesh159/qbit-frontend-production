"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { useAuthStore } from "@/stores/auth-store";
import { LiquidButton } from "@/components/ui/liquid-glass-button";
import { cn } from "@/lib/utils";

/**
 * GitHub Icon component
 */
const GitHubIcon = () => (
    <svg
        xmlns="http://www.w3.org/2000/svg"
        className="h-5 w-5"
        viewBox="0 0 24 24"
        fill="currentColor"
    >
        <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
    </svg>
);

/**
 * Glass input wrapper component
 */
function GlassInputWrapper({ children }: { children: React.ReactNode }) {
    return (
        <div className="rounded-2xl border border-border bg-foreground/5 backdrop-blur-sm transition-colors focus-within:border-white/30 focus-within:bg-white/10">
            {children}
        </div>
    );
}

/**
 * Sign In page component
 */
export default function SignInPage() {
    const router = useRouter();
    const { login, loginWithGithub, isLoading, error, clearError } = useAuthStore();
    const [showPassword, setShowPassword] = useState(false);
    const [formData, setFormData] = useState({
        email: "",
        password: "",
        rememberMe: false,
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        clearError();

        try {
            await login(formData.email, formData.password);
            router.push("/");
        } catch {
            // Error is handled in the store
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value, type, checked } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value,
        }));
    };

    return (
        <div className="min-h-screen flex flex-col md:flex-row bg-black">
            {/* Left column: Sign-in form */}
            <section className="flex-1 flex items-center justify-center p-8">
                <div className="w-full max-w-md">
                    <div className="flex flex-col gap-6">
                        {/* Logo */}
                        <Link
                            href="/"
                            className="inline-flex items-center gap-2 mb-4 animate-fade-in"
                        >
                            <Image
                                src="/Elixirlabs_transparent-logo.png"
                                alt="Elixirlabs"
                                width={140}
                                height={46}
                                className="object-contain"
                            />
                        </Link>

                        {/* Title */}
                        <h1 className="text-4xl md:text-5xl font-semibold text-white font-light tracking-tighter animate-fade-in delay-100">
                            Welcome Back
                        </h1>
                        <p className="text-white/60 animate-fade-in delay-200">
                            Access your account and continue your journey with Qbit
                        </p>

                        {/* Error message */}
                        {error && (
                            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                                {error}
                            </div>
                        )}

                        {/* Form */}
                        <form className="space-y-5" onSubmit={handleSubmit}>
                            <div className="animate-fade-in delay-300">
                                <label className="block text-sm font-medium text-white/60 mb-2">
                                    Email Address
                                </label>
                                <GlassInputWrapper>
                                    <input
                                        name="email"
                                        type="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        placeholder="Enter your email address"
                                        className="w-full bg-transparent text-white text-sm p-4 rounded-2xl focus:outline-none"
                                        required
                                    />
                                </GlassInputWrapper>
                            </div>

                            <div className="animate-fade-in delay-400">
                                <label className="block text-sm font-medium text-white/60 mb-2">
                                    Password
                                </label>
                                <GlassInputWrapper>
                                    <div className="relative">
                                        <input
                                            name="password"
                                            type={showPassword ? "text" : "password"}
                                            value={formData.password}
                                            onChange={handleChange}
                                            placeholder="Enter your password"
                                            className="w-full bg-transparent text-white text-sm p-4 pr-12 rounded-2xl focus:outline-none"
                                            required
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute inset-y-0 right-3 flex items-center"
                                        >
                                            {showPassword ? (
                                                <EyeOff className="w-5 h-5 text-white/40 hover:text-white transition-colors" />
                                            ) : (
                                                <Eye className="w-5 h-5 text-white/40 hover:text-white transition-colors" />
                                            )}
                                        </button>
                                    </div>
                                </GlassInputWrapper>
                            </div>

                            <div className="flex items-center justify-between text-sm animate-fade-in delay-500">
                                <label className="flex items-center gap-3 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        name="rememberMe"
                                        checked={formData.rememberMe}
                                        onChange={handleChange}
                                        className="w-4 h-4 rounded border-white/20 bg-white/5 text-white focus:ring-white/20"
                                    />
                                    <span className="text-white/80">Keep me signed in</span>
                                </label>
                                <Link
                                    href="/auth/forgot-password"
                                    className="text-white/80 hover:text-white hover:underline transition-colors"
                                >
                                    Reset password
                                </Link>
                            </div>

                            <LiquidButton
                                type="submit"
                                disabled={isLoading}
                                className="w-full py-4 animate-fade-in delay-600 text-white"
                            >
                                {isLoading ? "Signing in..." : "Sign In"}
                            </LiquidButton>
                        </form>

                        {/* Divider */}
                        <div className="relative flex items-center justify-center animate-fade-in delay-700">
                            <span className="w-full border-t border-white/10" />
                            <span className="px-4 text-sm text-white/40 bg-black absolute">
                                Or continue with
                            </span>
                        </div>

                        {/* GitHub OAuth */}
                        <button
                            type="button"
                            onClick={loginWithGithub}
                            className="w-full flex items-center justify-center gap-3 border border-border rounded-2xl py-4 hover:bg-secondary transition-colors animate-fade-in delay-800"
                        >
                            <GitHubIcon />
                            <span className="text-white">Continue with GitHub</span>
                        </button>

                        {/* Sign up link */}
                        <p className="text-center text-sm text-white/60 animate-fade-in delay-900">
                            New to Qbit?{" "}
                            <Link
                                href="/auth/sign-up"
                                className="text-white/80 hover:text-white hover:underline transition-colors"
                            >
                                Create Account
                            </Link>
                        </p>
                    </div>
                </div>
            </section>

            {/* Right column: Decorative */}
            <section className="hidden lg:block flex-1 relative p-4">
                <div className="absolute inset-4 rounded-3xl bg-gradient-to-br from-gray-900 via-black to-gray-800 overflow-hidden animate-fade-in delay-300">
                    {/* Decorative elements */}
                    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(255,255,255,0.1)_0%,_transparent_50%)]" />
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                        <div className="text-9xl font-bold text-white/5">Q</div>
                    </div>

                    {/* Feature highlights */}
                    <div className="absolute bottom-8 left-8 right-8">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="liquid-glass p-4 rounded-xl">
                                <h3 className="text-sm font-medium text-white mb-1">
                                    AI-Powered
                                </h3>
                                <p className="text-xs text-white/60">
                                    Build full-stack apps with natural language
                                </p>
                            </div>
                            <div className="liquid-glass p-4 rounded-xl">
                                <h3 className="text-sm font-medium text-white mb-1">
                                    Real-time Preview
                                </h3>
                                <p className="text-xs text-white/60">
                                    See your app come to life instantly
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}
