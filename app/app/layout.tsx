import type { Metadata } from "next";
import { Atkinson_Hyperlegible, Lexend } from "next/font/google";
import "./globals.css";
import { CalmModeProvider } from "@/components/calm-mode-provider";

// Force dynamic so Zustand's useSyncExternalStore doesn't crash during
// static prerendering on darwin/arm64.
export const dynamic = "force-dynamic";

const atkinson = Atkinson_Hyperlegible({
  variable: "--font-atkinson",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

const lexend = Lexend({
  variable: "--font-lexend",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Job-Readiness Learning Platform",
  description: "Gamified job-readiness learning for K-12 students",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${atkinson.variable} ${lexend.variable} h-full antialiased`}
    >
      <body className="h-full min-h-full flex flex-col bg-[var(--color-bg)] text-[var(--color-foreground)] antialiased">
        <CalmModeProvider>
          <div className="flex min-h-0 flex-1 flex-col h-full">
            {children}
          </div>
        </CalmModeProvider>
      </body>
    </html>
  );
}
