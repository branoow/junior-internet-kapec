"use client";

import { usePathname } from "next/navigation";
import { ThemeProvider, useTheme } from "@/components/theme-provider";
import { cn } from "@/lib/utils";
import { DashboardSidebar } from "./sidebar";
import { CoursePanel } from "./course-panel";

function DashboardLayoutInner({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { effectiveTheme } = useTheme();
  const showCoursePanel =
    pathname?.startsWith("/dashboard/checkout-links") ||
    pathname?.startsWith("/dashboard/invoices") ||
    false;
  const isProfilePage = pathname?.startsWith("/dashboard/profile") ?? false;

  return (
    <div className="flex min-h-screen bg-white">
      <div key={effectiveTheme}>
        <DashboardSidebar />
      </div>
      {showCoursePanel && <CoursePanel />}
      <main
        className={cn(
          "flex-1 overflow-y-auto max-h-screen",
          isProfilePage && effectiveTheme === "dark" && "dark bg-black",
          isProfilePage && effectiveTheme === "light" && "bg-white"
        )}
      >
        {children}
      </main>
    </div>
  );
}

import { LanguageProvider } from "@/contexts/LanguageContext";

export function DashboardLayoutClient({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <LanguageProvider>
      <ThemeProvider>
        <DashboardLayoutInner>{children}</DashboardLayoutInner>
      </ThemeProvider>
    </LanguageProvider>
  );
}
