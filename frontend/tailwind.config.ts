import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: "var(--paper)",
        surface: {
          DEFAULT: "var(--surface)",
          sunk: "var(--surface-sunk)",
        },
        border: {
          DEFAULT: "var(--border)",
          strong: "var(--border-strong)",
        },
        ink: {
          900: "var(--ink-900)",
          700: "var(--ink-700)",
          500: "var(--ink-500)",
          "on-accent": "var(--ink-on-accent)",
          inverse: "var(--ink-inverse)",
        },
        saffron: {
          100: "var(--saffron-100)",
          500: "var(--saffron-500)",
          600: "var(--saffron-600)",
        },
        navy: {
          900: "var(--navy-900)",
        },
        halo: "var(--halo)",
        status: {
          "overdue-fg": "var(--overdue-fg)",
          "overdue-bg": "var(--overdue-bg)",
          "duesoon-fg": "var(--duesoon-fg)",
          "duesoon-bg": "var(--duesoon-bg)",
          "notyet-fg": "var(--notyet-fg)",
          "notyet-bg": "var(--notyet-bg)",
          "review-fg": "var(--review-fg)",
          "review-bg": "var(--review-bg)",
          "noteligible-fg": "var(--noteligible-fg)",
          "noteligible-bg": "var(--noteligible-bg)",
        },
        feedback: {
          success: "var(--success-fg)",
          warning: "var(--warning-fg)",
          error: "var(--error-fg)",
          focus: "var(--focus-ring)",
          link: "var(--link)",
        },
      },
      fontFamily: {
        display: ["var(--font-display)"],
        ui: ["var(--font-ui)"],
        mono: ["var(--font-mono)"],
      },
      spacing: {
        1: "var(--space-1)",
        2: "var(--space-2)",
        3: "var(--space-3)",
        4: "var(--space-4)",
        5: "var(--space-5)",
        6: "var(--space-6)",
        7: "var(--space-7)",
        8: "var(--space-8)",
      },
      borderRadius: {
        sm: "var(--radius-sm)",
        md: "var(--radius-md)",
        pill: "var(--radius-pill)",
      },
      boxShadow: {
        1: "var(--shadow-1)",
        2: "var(--shadow-2)",
      },
      maxWidth: {
        content: "var(--content-max)",
      },
      transitionTimingFunction: {
        ledger: "var(--ease)",
      },
    },
  },
  plugins: [],
};

export default config;
