import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { Footer } from "@/components/layout/footer";
import { ReactQueryProvider } from "@/lib/react-query";
import { Toaster } from "sonner";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Qbit by Elixirlabs - AI-Powered Full-Stack Development",
    template: "%s | Qbit",
  },
  description:
    "Build complete full-stack web applications with AI. Describe what you want, and watch Qbit generate your entire project with real-time preview.",
  keywords: [
    "AI",
    "code generation",
    "full-stack",
    "web development",
    "React",
    "Next.js",
    "TypeScript",
  ],
  authors: [{ name: "Elixirlabs" }],
  openGraph: {
    title: "Qbit - AI-Powered Full-Stack Development",
    description:
      "Build complete full-stack web applications with AI. Transform your ideas into production-ready code.",
    url: "https://qbit.elixirlabs.io",
    siteName: "Qbit",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Qbit - AI-Powered Full-Stack Development",
    description: "Build full-stack web apps with AI",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`dark ${spaceGrotesk.variable} ${inter.variable}`}>
      <body className="antialiased" style={{ fontFamily: "var(--font-space-grotesk), 'Helvetica Neue', Helvetica, Arial, sans-serif" }}>
        <ReactQueryProvider>
          {children}
          <Footer />
          <Toaster position="top-right" theme="dark" richColors />
        </ReactQueryProvider>
      </body>
    </html>
  );
}
