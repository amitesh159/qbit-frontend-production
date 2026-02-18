/**
 * Qbit Design System - Monochrome Professional Palette
 * 
 * Philosophy: Clean, fast, minimal - inspired by Linear, Vercel, Stripe
 * Colors: Black, White, Gray shades only (NO purple, NO blue)
 */

export const colors = {
    // Pure monochrome
    black: '#000000',
    white: '#FFFFFF',

    // Neutral grays (Tailwind neutral scale)
    neutral: {
        50: '#FAFAFA',
        100: '#F5F5F5',
        200: '#E5E5E5',
        300: '#D4D4D4',
        400: '#A3A3A3',
        500: '#737373',
        600: '#525252',
        700: '#404040',
        800: '#262626',
        900: '#171717',
        950: '#0A0A0A',
    },

    // Semantic colors (grayscale only)
    success: '#525252', // Dark gray for success
    error: '#171717',   // Near black for errors
    warning: '#737373', // Mid gray for warnings
    info: '#404040',    // Charcoal for info
} as const;

export const gradients = {
    // Glass morphism backgrounds
    glass: 'from-white/5 to-white/10',
    glassHover: 'from-white/10 to-white/15',

    // Subtle depth
    card: 'from-neutral-950 to-black',
    cardHover: 'from-neutral-900 to-neutral-950',

    // Skeleton shimmer
    shimmer: 'from-neutral-800 via-neutral-700 to-neutral-800',
} as const;

export const shadows = {
    sm: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
    md: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
    lg: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
    xl: '0 20px 25px -5px rgb(0 0 0 / 0.1)',
    inner: 'inset 0 2px 4px 0 rgb(0 0 0 / 0.05)',
} as const;

export const animations = {
    // Skeleton pulse
    pulse: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',

    // Shimmer effect
    shimmer: 'shimmer 2s linear infinite',

    // Fade in
    fadeIn: 'fadeIn 0.3s ease-in-out',

    // Slide up
    slideUp: 'slideUp 0.4s ease-out',
} as const;

// Keyframes for animations (add to globals.css)
export const keyframes = `
@keyframes shimmer {
  0% {
    background-position: -200% 0;
  }
  100% {
    background-position: 200% 0;
  }
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
`;

export const spacing = {
    xs: '0.25rem',  // 4px
    sm: '0.5rem',   // 8px
    md: '1rem',     // 16px
    lg: '1.5rem',   // 24px
    xl: '2rem',     // 32px
    '2xl': '3rem',  // 48px
} as const;

export const borderRadius = {
    sm: '0.375rem',  // 6px
    md: '0.5rem',    // 8px
    lg: '0.75rem',   // 12px
    xl: '1rem',      // 16px
    '2xl': '1.5rem', // 24px
    full: '9999px',
} as const;
