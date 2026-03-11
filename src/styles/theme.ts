// Dark & Vibrant Purple Theme
export const theme = {
    colors: {
        primary: {
            50: '#f3e8ff',
            100: '#e0caff',
            200: '#c2a2ff',
            300: '#a37aff',
            400: '#8552ff',
            500: '#6b2dff', // Vibrant Purple
            600: '#5520cc',
            700: '#3f1899',
            800: '#2a1066',
            900: '#150833',
        },
        dark: {
            black: '#000000',      // Pure black
            charcoal: '#0a0a0a',    // Almost black
            darkGray: '#121212',    // Very dark gray
            mediumGray: '#1e1e1e',  // Dark gray for cards
            lightGray: '#2d2d2d',   // Border color
        },
        purple: {
            vibrant: '#6b2dff',     // Primary vibrant purple
            deep: '#4a1fb3',        // Deep purple
            soft: '#8b5cf6',        // Softer purple
            muted: '#2d1b4e',       // Muted purple for backgrounds
            glow: 'rgba(107, 45, 255, 0.4)', // Purple glow
        },
        accent: {
            success: '#10b981',
            warning: '#f59e0b',
            error: '#ef4444',
            info: '#6b2dff',
        }
    },
    gradients: {
        primary: 'bg-gradient-to-r from-[#6b2dff] to-[#8b5cf6]',
        dark: 'bg-gradient-to-br from-[#000000] to-[#121212]',
        card: 'bg-gradient-to-br from-[#1e1e1e] to-[#121212]',
        purpleGlow: 'bg-gradient-to-r from-[#6b2dff]/20 to-transparent',
    }
};