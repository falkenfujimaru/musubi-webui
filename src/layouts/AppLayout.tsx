"use client";

import "@/utils/translationGuard";
import "../app/globals.css";
import "../app/landing.css";
import { DisableDarkReader } from "@components/DisableDarkReader";
import { TooltipProvider } from "@components/Tooltip";
import { cn } from "@utils/helpers";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import { Viewport } from "next";
import localFont from "next/font/local";
import React, { Suspense } from "react";
import { Toaster } from "sonner";
import OIDCProvider from "@/auth/OIDCProvider";
import { useAWSMarketplace } from "@/cloud/aws/useAWSMarketplace";
import FullScreenLoading from "@/components/ui/FullScreenLoading";
import AnalyticsProvider, {
  GoogleTagManagerHeadScript,
} from "@/contexts/AnalyticsProvider";
import DialogProvider from "@/contexts/DialogProvider";
import ErrorBoundaryProvider from "@/contexts/ErrorBoundary";
import InstanceSetupProvider from "@/contexts/InstanceSetupProvider";
import { NavigationEvents } from "@/contexts/NavigationEvents";
import { ThemeProvider } from "@/contexts/ThemeProvider";
import { useSignupSource } from "@/hooks/useSignupSource";

const spaceGrotesk = localFont({
  src: "../assets/fonts/SpaceGrotesk-Variable.ttf",
  variable: "--font-space-grotesk",
  weight: "300 700",
  display: "swap",
});

const jetbrainsMono = localFont({
  src: "../assets/fonts/JetBrainsMono-Variable.ttf",
  variable: "--font-jetbrains-mono",
  weight: "400 700",
  display: "swap",
});

// Extend dayjs with relativeTime plugin
dayjs.extend(relativeTime);

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function AppLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  useAWSMarketplace();
  useSignupSource();

  return (
    // suppressHydrationWarning: the pre-paint script below rewrites this
    // element's class and color-scheme before React hydrates it.
    <html
      lang="en"
      style={{ colorScheme: "light" }}
      suppressHydrationWarning
      className={cn(spaceGrotesk.variable, jetbrainsMono.variable)}
    >
      <head>
        {/* Set the theme class and color-scheme before first paint to avoid
            a flash. Mirrors ThemeProvider (default Shinobi Light, with Obsidian
            Dark and system options). */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){var r=document.documentElement;try{var t=localStorage.getItem('musubi-theme')||localStorage.getItem('netbird-theme')||'light';var d=t==='dark'||(t==='system'&&window.matchMedia('(prefers-color-scheme: dark)').matches);r.classList[d?'add':'remove']('dark');r.style.colorScheme=d?'dark':'light';}catch(e){r.classList.remove('dark');r.style.colorScheme='light';}})();`,
          }}
        />
        <meta name="theme-color" media="(prefers-color-scheme: light)" content="#ffffff" />
        <meta name="theme-color" media="(prefers-color-scheme: dark)" content="#0b0c12" />
        <GoogleTagManagerHeadScript />
      </head>
      <body className={cn(spaceGrotesk.className, "font-sans antialiased")} data-matomo-mask>
        <Suspense fallback={<FullScreenLoading />}>
          <AnalyticsProvider>
            <DialogProvider>
              <ThemeProvider>
                <ErrorBoundaryProvider>
                  <InstanceSetupProvider>
                    <OIDCProvider>
                      <TooltipProvider delayDuration={0}>
                        {children}
                      </TooltipProvider>
                    </OIDCProvider>
                  </InstanceSetupProvider>
                </ErrorBoundaryProvider>
              </ThemeProvider>
            </DialogProvider>
            <Toaster
              position="top-center"
              duration={3000}
              toastOptions={{ unstyled: true }}
              style={{ "--width": "28rem" } as React.CSSProperties}
              gap={0}
              visibleToasts={5}
              offset="12px"
            />
            <NavigationEvents />
            <DisableDarkReader />
          </AnalyticsProvider>
        </Suspense>
      </body>
    </html>
  );
}
