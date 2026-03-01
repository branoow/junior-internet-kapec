"use client";

import { useState, useEffect } from "react";
import { useTheme } from "@/components/theme-provider";
import { useLanguage } from "@/contexts/LanguageContext";
import { cn } from "@/lib/utils";
import { ClippingNavHeader } from "@/components/dashboard/clipping-nav-header";
import { Search } from "lucide-react";
import type { Id } from "@/convex/_generated/dataModel";

function getInitials(name: string | null | undefined): string {
  if (!name?.trim()) return "?";
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .substring(0, 2);
}

export default function UsersPage() {
  const { t } = useLanguage();
  const { effectiveTheme } = useTheme();
  const isDark = effectiveTheme === "dark";
  const [userId, setUserId] = useState<Id<"users"> | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem("flodly_user");
      if (raw) {
        const u = JSON.parse(raw) as { id?: string };
        if (u?.id) setUserId(u.id as Id<"users">);
      }
    } catch {
      setUserId(null);
    }
  }, []);

  const initials = "?";

  return (
    <div
      className={cn(
        "min-h-full font-sans pb-24 md:pb-0",
        isDark ? "bg-[#0d0d0d] text-white" : "bg-background text-foreground"
      )}
    >
      <ClippingNavHeader activeNav="users" initials={initials} />

      <div className="p-4 sm:p-6 md:p-8 max-w-6xl mx-auto space-y-5 md:space-y-6">
        {/* Nadpis, popis a vyhľadávanie */}
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div>
            <h1 className={cn("text-2xl font-heading font-bold", isDark ? "text-white" : "text-foreground")}>
              {t("users.title")}
            </h1>
            <p className={cn("mt-1 text-sm", isDark ? "text-gray-400" : "text-muted-foreground")}>
              {t("users.description")}
            </p>
          </div>
          <div className="relative w-full sm:w-64 shrink-0">
            <Search className={cn("absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4", isDark ? "text-gray-500" : "text-muted-foreground")} />
            <input
              type="search"
              placeholder={t("users.searchPlaceholder")}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={cn(
                "w-full h-10 pl-9 pr-4 rounded-lg border text-sm",
                isDark
                  ? "bg-[#1a1a1a] border-gray-700 text-white placeholder:text-gray-500"
                  : "bg-white border-border text-foreground placeholder:text-muted-foreground"
              )}
            />
          </div>
        </div>

        {/* Štyri karty štatistík */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
          <div className={cn("rounded-xl border p-4", isDark ? "bg-[#1a1a1a] border-gray-800" : "bg-white border-border")}>
            <span className={cn("text-sm font-medium", isDark ? "text-gray-400" : "text-muted-foreground")}>
              {t("users.totalUsers")}
            </span>
            <p className={cn("mt-2 text-2xl font-bold font-heading", isDark ? "text-white" : "text-foreground")}>0</p>
          </div>
          <div className={cn("rounded-xl border p-4", isDark ? "bg-[#1a1a1a] border-gray-800" : "bg-white border-border")}>
            <span className={cn("text-sm font-medium", isDark ? "text-gray-400" : "text-muted-foreground")}>
              {t("users.totalPayments")}
            </span>
            <p className={cn("mt-2 text-2xl font-bold font-heading", isDark ? "text-white" : "text-foreground")}>$0</p>
          </div>
          <div className={cn("rounded-xl border p-4", isDark ? "bg-[#1a1a1a] border-gray-800" : "bg-white border-border")}>
            <span className={cn("text-sm font-medium", isDark ? "text-gray-400" : "text-muted-foreground")}>
              {t("users.usersPaid")}
            </span>
            <p className={cn("mt-2 text-2xl font-bold font-heading", isDark ? "text-white" : "text-foreground")}>0</p>
          </div>
          <div className={cn("rounded-xl border p-4", isDark ? "bg-[#1a1a1a] border-gray-800" : "bg-white border-border")}>
            <span className={cn("text-sm font-medium", isDark ? "text-gray-400" : "text-muted-foreground")}>
              {t("users.needsAttention")}
            </span>
            <p className={cn("mt-2 text-2xl font-bold font-heading", isDark ? "text-white" : "text-foreground")}>0</p>
          </div>
        </div>

        {/* Tabuľka používateľov */}
        <section className={cn("rounded-xl border overflow-hidden", isDark ? "bg-[#1a1a1a] border-gray-800" : "bg-white border-border")}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className={cn("border-b", isDark ? "border-gray-800" : "border-border")}>
                  <th className={cn("text-left font-medium py-3 px-4", isDark ? "text-gray-400" : "text-muted-foreground")}>
                    {t("users.tableUser")}
                  </th>
                  <th className={cn("text-left font-medium py-3 px-4", isDark ? "text-gray-400" : "text-muted-foreground")}>
                    <span className="inline-flex items-center gap-1">
                      {t("users.tableJoined")}
                      <span className="opacity-60" aria-hidden>◆</span>
                    </span>
                  </th>
                  <th className={cn("text-left font-medium py-3 px-4", isDark ? "text-gray-400" : "text-muted-foreground")}>
                    <span className="inline-flex items-center gap-1">
                      {t("users.tableTrustScore")}
                      <span className="opacity-60" aria-hidden>◆</span>
                    </span>
                  </th>
                  <th className={cn("text-left font-medium py-3 px-4", isDark ? "text-gray-400" : "text-muted-foreground")}>
                    <span className="inline-flex items-center gap-1">
                      {t("users.tableType")}
                      <span className="opacity-60" aria-hidden>◆</span>
                    </span>
                  </th>
                  <th className={cn("text-left font-medium py-3 px-4", isDark ? "text-gray-400" : "text-muted-foreground")}>
                    <span className="inline-flex items-center gap-1">
                      {t("users.tableAccess")}
                      <span className="opacity-60" aria-hidden>◆</span>
                    </span>
                  </th>
                  <th className={cn("text-left font-medium py-3 px-4", isDark ? "text-gray-400" : "text-muted-foreground")}>
                    <span className="inline-flex items-center gap-1">
                      {t("users.tablePaidOut")}
                      <span className="opacity-60" aria-hidden>▼</span>
                    </span>
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td colSpan={6} className={cn("py-12 px-4 text-center", isDark ? "text-gray-400" : "text-muted-foreground")}>
                    {t("users.noUsersFound")}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
