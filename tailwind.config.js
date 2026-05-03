/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        serif: ['Playfair Display', 'serif'],
        sans: ['Manrope', 'sans-serif'],
      },
      colors: {
        border: "#E2E2D5",
        input: "#E2E2D5",
        ring: "#2F4F4F",
        background: "#FAFAF9",
        foreground: "#1A1A1A",
        primary: {
          DEFAULT: "#2F4F4F",
          foreground: "#F5F5DC",
        },
        secondary: {
          DEFAULT: "#E8E8E0",
          foreground: "#2C3E50",
        },
        destructive: {
          DEFAULT: "#991B1B",
          foreground: "#FFFFFF",
        },
        muted: {
          DEFAULT: "#F0F0E8",
          foreground: "#6B7280",
        },
        accent: {
          DEFAULT: "#D4AF37",
          foreground: "#FFFFFF",
        },
        popover: {
          DEFAULT: "#FFFFFF",
          foreground: "#1A1A1A",
        },
        card: {
          DEFAULT: "#FFFFFF",
          foreground: "#1A1A1A",
        },
      },
      borderRadius: {
        lg: "1rem",
        md: "0.75rem",
        sm: "0.5rem",
      },
      boxShadow: {
        'soft': '0 8px 30px rgb(0,0,0,0.04)',
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
}