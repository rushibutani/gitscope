import type { Metadata, Viewport } from "next";
import {
  Bricolage_Grotesque,
  JetBrains_Mono,
  Plus_Jakarta_Sans,
} from "next/font/google";
import "./globals.css";
import { SITE_URL } from "../lib/constants/thresholds";
import { DARK_QUERY, THEME_COLORS, THEME_SCRIPT } from "../lib/utils/theme";

const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-display",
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
  title: "GitScope — GitHub profiles, beautifully clear",
  description:
    "See any public GitHub profile clearly: languages, a year of activity, and the repositories worth opening.",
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
    title: "GitScope — GitHub profiles, beautifully clear",
    description:
      "See any public GitHub profile clearly: languages, a year of activity, and the repositories worth opening.",
    images: [
      {
        url: "/social-image.png",
        width: 1200,
        height: 630,
        alt: "GitScope: GitHub profiles, beautifully clear.",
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
        className={`${sans.variable} ${display.variable} ${jetBrainsMono.variable} font-sans`}
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
