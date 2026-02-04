"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { api, setAuthToken, removeAuthToken, getAuthToken } from "@/lib/api";

/**
 * User interface matching backend UserModel
 */
export interface User {
    user_id: string;
    email: string;
    display_name: string | null;
    github_username: string | null;
    credits: number;
    tier: "free" | "paid";
    created_at: string;
    last_login: string | null;
}

/**
 * Auth state interface
 */
interface AuthState {
    user: User | null;
    token: string | null;
    isLoading: boolean;
    isAuthenticated: boolean;
    error: string | null;

    // Actions
    login: (email: string, password: string) => Promise<void>;
    register: (email: string, password: string, displayName?: string) => Promise<void>;
    loginWithGithub: () => void;
    logout: () => void;
    refreshUser: () => Promise<void>;
    setToken: (token: string) => void;
    clearError: () => void;
}

/**
 * Zustand auth store with persistence
 */
export const useAuthStore = create<AuthState>()(
    persist(
        (set, get) => ({
            user: null,
            token: null,
            isLoading: false,
            isAuthenticated: false,
            error: null,

            login: async (email: string, password: string) => {
                set({ isLoading: true, error: null });
                try {
                    const response = await api.auth.login({ email, password }) as { access_token: string; user: User };
                    setAuthToken(response.access_token);
                    set({
                        user: response.user,
                        token: response.access_token,
                        isAuthenticated: true,
                        isLoading: false,
                    });
                } catch (err) {
                    set({
                        error: err instanceof Error ? err.message : "Login failed",
                        isLoading: false,
                    });
                    throw err;
                }
            },

            register: async (email: string, password: string, displayName?: string) => {
                set({ isLoading: true, error: null });
                try {
                    const response = await api.auth.register({
                        email,
                        password,
                        display_name: displayName,
                    }) as { access_token: string; user: User };
                    setAuthToken(response.access_token);
                    set({
                        user: response.user,
                        token: response.access_token,
                        isAuthenticated: true,
                        isLoading: false,
                    });
                } catch (err) {
                    set({
                        error: err instanceof Error ? err.message : "Registration failed",
                        isLoading: false,
                    });
                    throw err;
                }
            },

            loginWithGithub: () => {
                api.auth.githubLogin();
            },

            logout: () => {
                removeAuthToken();
                set({
                    user: null,
                    token: null,
                    isAuthenticated: false,
                    error: null,
                });
            },

            refreshUser: async () => {
                const token = getAuthToken();
                if (!token) {
                    set({ isAuthenticated: false, user: null, token: null });
                    return;
                }

                set({ isLoading: true });
                try {
                    const user = await api.user.me() as User;
                    set({
                        user,
                        token,
                        isAuthenticated: true,
                        isLoading: false,
                    });
                } catch {
                    removeAuthToken();
                    set({
                        user: null,
                        token: null,
                        isAuthenticated: false,
                        isLoading: false,
                    });
                }
            },

            setToken: (token: string) => {
                setAuthToken(token);
                set({ token, isAuthenticated: true });
            },

            clearError: () => {
                set({ error: null });
            },
        }),
        {
            name: "qbit-auth-storage",
            partialize: (state) => ({ token: state.token }),
        }
    )
);
