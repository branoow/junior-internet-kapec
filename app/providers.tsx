"use client";

import { ConvexProvider, ConvexReactClient } from "convex/react";
import { ReactNode, useMemo } from "react";

export function Providers({ children }: { children: ReactNode }) {
  const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL || "";
  
  const convex = useMemo(() => {
    if (!convexUrl) {
      console.error("NEXT_PUBLIC_CONVEX_URL is not set!");
      // Return a dummy client to prevent crash
      return new ConvexReactClient("https://placeholder.convex.cloud");
    }
    return new ConvexReactClient(convexUrl);
  }, [convexUrl]);

  if (!convexUrl) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Chyba konfigurácie</h1>
          <p className="text-muted-foreground">
            NEXT_PUBLIC_CONVEX_URL nie je nastavené v .env.local
          </p>
          <p className="text-sm text-muted-foreground mt-2">
            Skontrolujte, či beží npx convex dev a či je URL v .env.local
          </p>
        </div>
      </div>
    );
  }

  return (
    <ConvexProvider client={convex}>
      {children}
    </ConvexProvider>
  );
}
