/** @type {import('tailwindcss').Config} */
module.exports = {
    content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
    presets: [require("nativewind/preset")],
    darkMode: "class",
    theme: {
        extend: {
            colors: {
                // Semantic colors with light/dark variants
                background: {
                    DEFAULT: "#FFFFFF",
                    dark: "#0F172A",
                },
                surface: {
                    DEFAULT: "#F8FAFC",
                    dark: "#1E293B",
                },
                card: {
                    DEFAULT: "#FFFFFF",
                    dark: "#1E293B",
                },
                "card-elevated": {
                    DEFAULT: "#F1F5F9",
                    dark: "#334155",
                },

                // Text colors
                foreground: {
                    DEFAULT: "#0F172A",
                    dark: "#F8FAFC",
                },
                "foreground-muted": {
                    DEFAULT: "#64748B",
                    dark: "#94A3B8",
                },
                "foreground-subtle": {
                    DEFAULT: "#94A3B8",
                    dark: "#64748B",
                },

                // Accent/Brand colors (Ramazan theme - Gold)
                accent: {
                    DEFAULT: "#B8860B",
                    dark: "#D4AF37",
                },
                "accent-light": {
                    DEFAULT: "#DAA520",
                    dark: "#F4D03F",
                },
                "accent-muted": {
                    DEFAULT: "#D4AF37",
                    dark: "#B8860B",
                },

                // Primary action colors
                primary: {
                    DEFAULT: "#1E40AF",
                    dark: "#3B82F6",
                },
                "primary-foreground": {
                    DEFAULT: "#FFFFFF",
                    dark: "#FFFFFF",
                },

                // Secondary colors
                secondary: {
                    DEFAULT: "#F1F5F9",
                    dark: "#334155",
                },
                "secondary-foreground": {
                    DEFAULT: "#475569",
                    dark: "#E2E8F0",
                },

                // Border colors
                border: {
                    DEFAULT: "#E2E8F0",
                    dark: "#334155",
                },
                "border-muted": {
                    DEFAULT: "#F1F5F9",
                    dark: "#1E293B",
                },

                // Status colors
                success: {
                    DEFAULT: "#16A34A",
                    dark: "#22C55E",
                },
                warning: {
                    DEFAULT: "#D97706",
                    dark: "#F59E0B",
                },
                error: {
                    DEFAULT: "#DC2626",
                    dark: "#EF4444",
                },
                info: {
                    DEFAULT: "#0284C7",
                    dark: "#38BDF8",
                },

                // Islamic/Ramazan specific colors
                islamic: {
                    green: {
                        DEFAULT: "#166534",
                        dark: "#22C55E",
                    },
                    gold: {
                        DEFAULT: "#B8860B",
                        dark: "#D4AF37",
                    },
                    midnight: {
                        DEFAULT: "#1E3A5F",
                        dark: "#0F172A",
                    },
                },

                // Tab bar specific
                tabbar: {
                    DEFAULT: "#FFFFFF",
                    dark: "#1E293B",
                    active: {
                        DEFAULT: "#B8860B",
                        dark: "#D4AF37",
                    },
                    inactive: {
                        DEFAULT: "#64748B",
                        dark: "#94A3B8",
                    },
                },

                // Legacy compatibility (will be deprecated)
                "card-dark": "#1E293B",
                "antique-gold": "#FFD700",
                midnight: "#020617",
                muted: "#94A3B8",
            },
            fontFamily: {
                sans: ["System", "sans-serif"],
                serif: ["System", "serif"],
            },
            borderRadius: {
                'card': '16px',
                'button': '12px',
            },
            boxShadow: {
                'card': '0 2px 8px rgba(0, 0, 0, 0.08)',
                'card-dark': '0 2px 8px rgba(0, 0, 0, 0.3)',
            },
        },
    },
    plugins: [],
}
