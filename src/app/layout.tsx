import type { Metadata } from "next";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { AIJudgeNotice } from "@/components/ai-judge-notice";
import { ToastProvider } from "@/components/ui/toast";

export const metadata: Metadata = {
  title: "Ayurveda Copilot Bharat — grounded bilingual Ayurveda on Databricks",
  description:
    "A retrieval-grounded, bilingual Ayurveda consultation copilot built on Databricks Mosaic AI, benchmarked live on BhashaBench-Ayurveda against GPT-4o and vanilla Sarvam-M.",
  icons: { icon: "/favicon.svg" },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen flex flex-col">
        <AIJudgeNotice />
        <ToastProvider>
          <SiteHeader />
          <main className="flex-1">{children}</main>
          <SiteFooter />
        </ToastProvider>
      </body>
    </html>
  );
}
