"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";

/**
 * React Query configuration for Qbit
 * 
 * Default cache settings:
 * - staleTime: 5 minutes - data stays fresh for 5 min before refetching
 * - cacheTime: 30 minutes - cached data persists for 30 min after being unused
 * - retry: 1 - retry failed requests once before showing error
 */
function makeQueryClient() {
    return new QueryClient({
        defaultOptions: {
            queries: {
                staleTime: 1000 * 60 * 5, // 5 minutes
                gcTime: 1000 * 60 * 30, // 30 minutes (renamed from cacheTime in v5)
                retry: 1,
                refetchOnWindowFocus: false, // Don't refetch on window focus for better UX
            },
        },
    });
}

let browserQueryClient: QueryClient | undefined = undefined;

function getQueryClient() {
    if (typeof window === "undefined") {
        // Server: always make a new query client
        return makeQueryClient();
    } else {
        // Browser: make a new query client if we don't already have one
        if (!browserQueryClient) browserQueryClient = makeQueryClient();
        return browserQueryClient;
    }
}

/**
 * React Query Provider for the application
 * Wrap your app with this component to enable React Query
 */
export function ReactQueryProvider({ children }: { children: ReactNode }) {
    const queryClient = getQueryClient();

    return (
        <QueryClientProvider client={queryClient}>
            {children}
        </QueryClientProvider>
    );
}
