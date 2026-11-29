import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Inter, JetBrains_Mono } from "next/font/google";
import { Suspense } from "react";
import { CursorSystem } from "@/components/layout/cursor-system";
import { Footer } from "@/components/layout/footer";
import { AmbientBackground } from "@/components/layout/ambient-background";
import { Navbar } from "@/components/layout/navbar";
import { ChatWidget } from "@/components/chat/ChatWidget";
import { Providers } from "@/components/layout/providers";
import { ScrollProgress } from "@/components/layout/scroll-progress";
import { PRELOADER_INLINE_SCRIPT } from "@/lib/intro";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

const display = Instrument_Serif({
  variable: "--font-display",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
});

const body = Inter({
  variable: "--font-body",
  subsets: ["latin"],
  display: "swap",
});

const mono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Manjeet Singh | AI Full-Stack Developer",
  description:
    "Portfolio of Manjeet Singh, an AI full-stack developer from Delhi building web and mobile apps with React, Node.js, Supabase and RAG.",
  openGraph: {
    type: "website",
    title: "Manjeet Singh | AI Full-Stack Developer",
    description:
      "AI full-stack developer from Delhi building web and mobile apps with React, Node.js, Supabase and RAG.",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0b" },
    { media: "(prefers-color-scheme: light)", color: "#f6f3ee" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      // Lets Next.js switch off CSS smooth scrolling during route changes (new page starts at the top).
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${display.variable} ${body.variable} ${mono.variable} h-full`}
    >
      <head>
        {/* Decides before first paint whether the home preloader shows (see lib/intro.ts). */}
        <script dangerouslySetInnerHTML={{ __html: PRELOADER_INLINE_SCRIPT }} />
        <noscript>
          <style>{`.preloader{display:none!important}`}</style>
        </noscript>
      </head>
      <body className="flex min-h-full flex-col">
        <Providers>
          <a
            href="#main"
            className="bg-accent text-accent-foreground sr-only fixed top-4 left-4 z-[70] rounded-full px-4 py-2 font-mono text-[13px] focus:not-sr-only"
          >
            Skip to content
          </a>
          <AmbientBackground />
          <CursorSystem />
          <ScrollProgress />
          <Navbar />
          {children}
          <Footer />
          <Suspense fallback={null}>
            <ChatWidget />
          </Suspense>
        </Providers>
      </body>
    </html>
  );
}
