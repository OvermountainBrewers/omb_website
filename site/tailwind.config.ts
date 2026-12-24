import typography from "@tailwindcss/typography";
import type { Config } from "tailwindcss";
import animate from "tailwindcss-animate";
const black = "20 14.3% 4.1%";

const config = {
  darkMode: "class",
  content: [
    "./pages/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
  ],
  prefix: "",
  theme: {
    container: {
      center: true,
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        paleYellow: {
          DEFAULT: "hsl(50, 100%, 70%)",
          foreground: `hsl(${black})`,
          background: `hsl(${black})`,
        },
        paleGreen: {
          DEFAULT: "hsl(120, 100%, 70%)",
          foreground: `hsl(${black})`,
          background: `hsl(${black})`,
        },
        paleBlue: {
          DEFAULT: "hsl(200, 100%, 70%)",
          foreground: `hsl(${black})`,
          background: `hsl(${black})`,
        },
        beer: {
          pale: "var(--beer-pale)",
          gold: "var(--beer-gold)",
          amber: "var(--beer-amber)",
          copper: "var(--beer-copper)",
          brown: "var(--beer-brown)",
          black: "var(--beer-black)",
        },
        "club-green": {
          DEFAULT: "hsl(var(--club-green))",
          light: "hsl(var(--club-green-light))",
        },
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: {
          DEFAULT: "hsl(var(--foreground) / 0.9)",
          muted: "hsl(var(--foreground) / 0.6)",
        },
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
      },
      // Rich text from the CMS: posts, meeting minutes, the about page. Every
      // page renders it through StyledArticle (`prose prose-lg prose-invert`),
      // so this is the one place its type and colour live. Colours go in
      // DEFAULT and are repeated for `invert`; sizes go in `lg`, which is the
      // size StyledArticle always uses and which would override DEFAULT's.
      typography: {
        DEFAULT: {
          css: {
            "--tw-prose-body": "hsl(var(--foreground) / 0.88)",
            "--tw-prose-headings": "hsl(var(--foreground))",
            "--tw-prose-lead": "hsl(var(--foreground) / 0.88)",
            "--tw-prose-links": "hsl(var(--foreground))",
            "--tw-prose-bold": "hsl(var(--foreground))",
            "--tw-prose-counters": "hsl(var(--primary))",
            "--tw-prose-bullets": "hsl(var(--primary))",
            "--tw-prose-hr": "hsl(var(--border))",
            "--tw-prose-quotes": "hsl(var(--foreground))",
            "--tw-prose-quote-borders": "hsl(var(--primary))",
            "--tw-prose-captions": "hsl(var(--muted-foreground))",
            "--tw-prose-code": "hsl(var(--foreground))",
            "--tw-prose-pre-code": "hsl(var(--foreground))",
            "--tw-prose-pre-bg": "hsl(var(--card))",
            "--tw-prose-th-borders": "hsl(var(--border))",
            "--tw-prose-td-borders": "hsl(var(--border))",
            "h1, h2, h3, h4": {
              fontFamily: "var(--font-display), ui-sans-serif, system-ui, sans-serif",
              fontWeight: "700",
              textWrap: "balance",
              scrollMarginTop: "5rem", // scroll-m-20
            },
            "p, li": { textWrap: "pretty" },
            strong: { fontWeight: "600" },
            // Links: in the text colour, underlined in orange, so a paragraph
            // full of them still reads as one paragraph.
            a: {
              fontWeight: "500",
              textDecorationLine: "underline",
              textDecorationColor: "hsl(var(--primary) / 0.7)",
              textDecorationThickness: "1px",
              textUnderlineOffset: "0.2em",
              overflowWrap: "anywhere",
              transitionProperty: "text-decoration-color, color",
              transitionDuration: "150ms",
              "&:hover": {
                color: "hsl(var(--primary))",
                textDecorationColor: "hsl(var(--primary))",
              },
            },
            // A pull quote: larger, upright, no added quotation marks (the
            // writer's own are kept), behind an orange rule.
            blockquote: {
              fontStyle: "normal",
              fontWeight: "400",
              borderInlineStartWidth: "2px",
            },
            "blockquote p:first-of-type::before": { content: "none" },
            "blockquote p:last-of-type::after": { content: "none" },
            figcaption: { textAlign: "left" },
            img: { borderRadius: "calc(var(--radius) - 4px)" },
            code: {
              fontWeight: "500",
              backgroundColor: "hsl(var(--secondary))",
              borderRadius: "calc(var(--radius) - 2px)",
              padding: "0.15em 0.35em",
            },
            "code::before": { content: "none" },
            "code::after": { content: "none" },
            pre: { border: "1px solid hsl(var(--border))" },
            "pre code": { backgroundColor: "transparent", padding: "0" },
          },
        },
        lg: {
          css: {
            // About 68 characters of Inter at 18px.
            maxWidth: "68ch",
            lineHeight: "1.75",
            h1: { fontSize: "3rem", lineHeight: "1", marginBottom: "0.6em" },
            h2: {
              fontSize: "2.25rem",
              lineHeight: "1.05",
              marginTop: "1.9em",
              marginBottom: "0.55em",
            },
            h3: {
              fontSize: "1.625rem",
              lineHeight: "1.15",
              marginTop: "1.7em",
              marginBottom: "0.45em",
            },
            h4: { fontSize: "1.25rem", lineHeight: "1.2" },
            blockquote: {
              fontSize: "1.375rem",
              lineHeight: "1.5",
              marginTop: "1.8em",
              marginBottom: "1.8em",
              paddingInlineStart: "1.25em",
            },
            "li::marker": { fontWeight: "600" },
            figure: { marginTop: "2.25em", marginBottom: "2.25em" },
            figcaption: { fontSize: "0.875rem", marginTop: "0.85em" },
          },
        },
        invert: {
          css: {
            "--tw-prose-invert-body": "hsl(var(--foreground) / 0.88)",
            "--tw-prose-invert-headings": "hsl(var(--foreground))",
            "--tw-prose-invert-lead": "hsl(var(--foreground) / 0.88)",
            "--tw-prose-invert-links": "hsl(var(--foreground))",
            "--tw-prose-invert-bold": "hsl(var(--foreground))",
            "--tw-prose-invert-counters": "hsl(var(--primary))",
            "--tw-prose-invert-bullets": "hsl(var(--primary))",
            "--tw-prose-invert-hr": "hsl(var(--border))",
            "--tw-prose-invert-quotes": "hsl(var(--foreground))",
            "--tw-prose-invert-quote-borders": "hsl(var(--primary))",
            "--tw-prose-invert-captions": "hsl(var(--muted-foreground))",
            "--tw-prose-invert-code": "hsl(var(--foreground))",
            "--tw-prose-invert-pre-code": "hsl(var(--foreground))",
            "--tw-prose-invert-pre-bg": "hsl(var(--card))",
            "--tw-prose-invert-th-borders": "hsl(var(--border))",
            "--tw-prose-invert-td-borders": "hsl(var(--border))",
          },
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      fontFamily: {
        // Headings: see the font loading in app/layout.tsx and site/DESIGN.md.
        display: ["var(--font-display)", "ui-sans-serif", "system-ui", "sans-serif"],
        sans: [
          "var(--font-sans)",
          // Tailwind 3's default sans stack, inlined because v4 removed the
          // tailwindcss/defaultTheme export this used to spread from.
          "ui-sans-serif",
          "system-ui",
          "sans-serif",
          '"Apple Color Emoji"',
          '"Segoe UI Emoji"',
          '"Segoe UI Symbol"',
          '"Noto Color Emoji"',
        ],
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [animate, typography],
} satisfies Config;

export default config;
