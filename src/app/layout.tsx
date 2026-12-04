import type { Metadata } from "next";
import "./app.css"; // renamed from globals.css: forces a fresh CSS build (a stale dev cache kept serving an old copy)

export const metadata: Metadata = {
  title: "Germany IT Career Academy",
  description: "Personal 10-month job readiness programme: technical mastery, system design, fluent English and Germany job preparation.",
};

// Applies the saved theme before paint to avoid a flash (no external scripts).
const themeScript = `try{var t=localStorage.getItem('theme');var d=t?t==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;if(d)document.documentElement.classList.add('dark')}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
