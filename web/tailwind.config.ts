import type { Config } from "tailwindcss";

// The Naru template's Tailwind config, unchanged except that the three font families point at
// the self-hosted next/font variables (same faces: Open Sans, Lora, Poppins).
export default {
  content: [
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts}",
  ],
  theme: {
    extend: {
      fontFamily: {
        "opensans": ["var(--font-opensans)", "Open Sans", "sans-serif"],
        "lora": ["var(--font-lora)", "Lora", "serif"],
        "poppins": ["var(--font-poppins)", "Poppins", "sans-serif"],
      },
      colors: {
        'themecolor': '#EBE5DC',
      },
      transitionTimingFunction: {
        'custom': 'cubic-bezier(0.165, 0.84, 0.44, 1)',
      },
      keyframes: {
        lineout: {
          '0%': { transform: 'scaleX(1)', transformOrigin: '100% 50%' },
          '100%': { transform: 'scaleX(0)', transformOrigin: '100% 50%' },
        },
        linein: {
          '0%': { transform: 'scaleX(0)', transformOrigin: '0% 50%' },
          '100%': { transform: 'scaleX(1)', transformOrigin: '0% 50%' },
        },
      },
      animation: {
        lineOut: 'lineout 0.3s cubic-bezier(0.165, 0.84, 0.44, 1) both',
        lineIn: 'linein 0.3s cubic-bezier(0.165, 0.84, 0.44, 1) both',
      }
    },
  },
  plugins: [],
} satisfies Config;
