import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import { headers } from "next/headers";
import { PwaInstallPrompt } from "@/components/pwa-install-prompt";
import "../../design/tokens.css";
import "./styles/00-base-shell.css";
import "./styles/app.css";

// Display face for screen titles and plan names only. The width axis gives the condensed cut.
const display = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-display", display: "swap" });

export const metadata: Metadata = {
  title: "FitSplit",
  description: "Free workout plans and an exercise library. Pick a split, build your session, no account needed.",
  manifest: "/manifest.json?v=12",
  appleWebApp: { capable: true, title: "FitSplit", statusBarStyle: "black-translucent" },
  icons: {
    icon: [
      { url: "/favicon-32x32.png?v=11", sizes: "32x32", type: "image/png" },
      { url: "/favicon-16x16.png?v=11", sizes: "16x16", type: "image/png" }
    ],
    apple: "/apple-touch-icon.png?v=11"
  }
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0B0B0D",
  colorScheme: "dark"
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  // Reading headers keeps every page dynamic: the CSP nonce set in proxy.ts is per request.
  await headers();

  return (
    <html lang="en" className={display.variable}>
      <body>
        <PwaInstallPrompt />
        {children}
      </body>
    </html>
  );
}
