"use client";

import { Provider as JotaiProvider } from "jotai";
import ErrorBoundary from "@/components/error-boundary";
import { ChartThemeProvider } from "@/components/providers/chart-theme-provider";
import { ModeThemeProvider } from "@/components/providers/mode-theme-provider";
import { AuthProvider } from "@/components/auth/auth-provider";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <JotaiProvider>
          <ModeThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
          >
            <ChartThemeProvider>{children}</ChartThemeProvider>
          </ModeThemeProvider>
        </JotaiProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
