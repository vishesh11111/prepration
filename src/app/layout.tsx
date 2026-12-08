import type { Metadata } from "next";
import { Noto_Sans_Devanagari, Outfit, Plus_Jakarta_Sans } from "next/font/google";
import "./app.css"; // renamed from globals.css: forces a fresh CSS build (a stale dev cache kept serving an old copy)

const body = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-body", display: "swap" });
const heading = Outfit({ subsets: ["latin"], variable: "--font-heading", display: "swap" });
const deva = Noto_Sans_Devanagari({ subsets: ["devanagari"], weight: ["400", "500", "600", "700"], variable: "--font-deva", display: "swap" });

export const viewport = { width: "device-width", initialScale: 1, themeColor: [{ media: "(prefers-color-scheme: light)", color: "#d97706" }, { media: "(prefers-color-scheme: dark)", color: "#0c0a09" }] };

export const metadata: Metadata = {
  title: "Germany IT Career Academy",
  description: "Personal 10-month job readiness programme: technical mastery, system design, fluent English and Germany job preparation.",
};

// Applies the saved theme before paint to avoid a flash (no external scripts).
const themeScript = `try{var t=localStorage.getItem('theme');var d=t?t==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;if(d)document.documentElement.classList.add('dark')}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${body.variable} ${heading.variable} ${deva.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
