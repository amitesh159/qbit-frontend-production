"use client";

import { useEffect, useState } from "react";

/**
 * Hook to track scroll position for navbar transformation
 * Returns isScrolled state based on threshold
 */
export function useScrollPosition(threshold: number = 50) {
    const [isScrolled, setIsScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            const scrollTop = window.scrollY || document.documentElement.scrollTop;
            setIsScrolled(scrollTop > threshold);
        };

        // Add debounced scroll listener
        let ticking = false;
        const scrollListener = () => {
            if (!ticking) {
                window.requestAnimationFrame(() => {
                    handleScroll();
                    ticking = false;
                });
                ticking = true;
            }
        };

        window.addEventListener("scroll", scrollListener);
        handleScroll(); // Check initial scroll position

        return () => {
            window.removeEventListener("scroll", scrollListener);
        };
    }, [threshold]);

    return isScrolled;
}
