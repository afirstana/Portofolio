import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/jetbrains-mono";
import "./globals.css";
import "./interactive.css";
import { siteConfig } from "@/lib/site";
import { FloatingBackToTop } from "@/components/GlobalUX";
import { InteractiveButterfly } from "@/components/InteractiveButterfly";

const CALM_BUTTERFLY_CONFIG = {
  minSpeed: 14,
  maxSpeed: 36,
  evasionSpeed: 115,
  evasionDistance: 68,
  perchDurationMin: 9.0,
  perchDurationMax: 18.0,
  flutterFrequencyIdle: 1.15,
  flutterFrequencyPerched: 0.3,
  flutterFrequencyPanic: 2.2,
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#050506" },
    { media: "(prefers-color-scheme: light)", color: "#f8fafc" },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: { default: "Abimael.Data — Applied Data Systems & Solutions", template: "%s | Abimael.Data" },
  description: siteConfig.description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: siteConfig.locale,
    url: "/",
    siteName: siteConfig.name,
    title: "Abimael.Data — Applied Data Systems & Solutions",
    description: siteConfig.description,
  },
  twitter: {
    card: "summary",
    title: "Abimael.Data — Applied Data Systems & Solutions",
    description: siteConfig.description,
  },
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/icon.png", type: "image/png" },
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
    apple: "/apple-icon.png",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem("theme");if(t==="light"||t==="dark"){document.documentElement.setAttribute("data-theme",t);document.body&&document.body.setAttribute("data-theme",t);}else{document.documentElement.setAttribute("data-theme","dark");document.body&&document.body.setAttribute("data-theme","dark");}}catch(e){}})();`,
          }}
        />
      </head>
      <body>
        {children}
        <FloatingBackToTop />
        <InteractiveButterfly className="opacity-65" config={CALM_BUTTERFLY_CONFIG} />
      </body>
    </html>
  );
}
