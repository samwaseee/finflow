// src/components/providers.tsx

"use client";

import { SessionProvider } from "next-auth/react";
import { ThemeProvider } from "next-themes";
import { Toaster } from "react-hot-toast";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <ThemeProvider
        attribute="class"
        defaultTheme="system"
        enableSystem
        disableTransitionOnChange={false}
      >
        {children}
        <Toaster
          position="bottom-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: "var(--toast-bg, #ffffff)",
              color: "var(--toast-color, #111827)",
              border: "1px solid var(--toast-border, #e5e7eb)",
              borderRadius: "12px",
              fontSize: "13px",
              fontWeight: "500",
              padding: "12px 16px",
              boxShadow: "0 4px 24px rgba(0,0,0,0.08)",
            },
            success: {
              iconTheme: { primary: "#10B981", secondary: "#ffffff" },
            },
            error: {
              iconTheme: { primary: "#EF4444", secondary: "#ffffff" },
            },
          }}
        />
      </ThemeProvider>
    </SessionProvider>
  );
}