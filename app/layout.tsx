import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { SITE_URL } from "../lib/constants/thresholds";
import { DARK_QUERY, THEME_COLORS, THEME_SCRIPT } from "../lib/utils/theme";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const jetBrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  icons: {
    icon: "/icon.svg",
  },
  title: "GitScope — GitHub Developer Insights",
  description:
    "Explore public GitHub profiles through repository, language, contribution, and development activity insights.",
  keywords: [
    "GitHub",
    "Analytics",
    "Developer Profile",
    "Statistics",
    "Contribution Graph",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: "/",
    siteName: "GitScope",
    title: "GitScope — GitHub Developer Insights",
    description:
      "Explore public GitHub profiles through repository, language, contribution, and development activity insights.",
    images: [
      {
        url: "/social-image.png",
        width: 1200,
        height: 630,
        alt: "GitScope: understand any GitHub profile at a glance.",
      },
    ],
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: DARK_QUERY, color: THEME_COLORS.dark },
    { media: "(prefers-color-scheme: light)", color: THEME_COLORS.light },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    // The script below corrects `data-theme` before React takes over.
    <html
      lang="en"
      data-theme="dark"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body
        className={`${inter.variable} ${jetBrainsMono.variable}`}
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
