"use client";

import { useState, useEffect } from "react";
import { useTheme } from "@/components/theme-provider";
import { useLanguage } from "@/contexts/LanguageContext";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ClippingNavHeader } from "@/components/dashboard/clipping-nav-header";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { Eye, Wallet, Search, Video, Download } from "lucide-react";

type MetricTab = "views" | "likes" | "comments" | "shares";

function getInitials(name: string | null | undefined): string {
  if (!name?.trim()) return "?";
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .substring(0, 2);
}

const GRAPH_LABELS = ["Jan 12", "Jan 15", "Jan 18", "Jan 21", "Jan 24", "Jan 27", "Jan 30", "Feb 2", "Feb 5", "Feb 8"];

export default function AnalyticsPage() {
  const { t } = useLanguage();
  const { effectiveTheme } = useTheme();
  const isDark = effectiveTheme === "dark";
  const [userId, setUserId] = useState<Id<"users"> | null>(null);
  const [metricTab, setMetricTab] = useState<MetricTab>("views");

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

  const userData = useQuery(api.simpleAuth.getUserById, userId ? { userId } : "skip");
  const name = (userData as { name?: string } | undefined)?.name;
  const initials = getInitials(name);

  const dateRangeLabel = "Jan 13 – Feb 11, 2026";

  const metricTabs: { key: MetricTab; labelKey: string }[] = [
    { key: "views", labelKey: "analytics.viewsTab" },
    { key: "likes", labelKey: "analytics.likesTab" },
    { key: "comments", labelKey: "analytics.commentsTab" },
    { key: "shares", labelKey: "analytics.sharesTab" },
  ];

  return (
    <div
      className={cn(
        "min-h-full font-sans pb-24 md:pb-0",
        isDark ? "bg-[#0d0d0d] text-white" : "bg-background text-foreground"
      )}
    >
      <ClippingNavHeader activeNav="analytics" initials={initials} />

      <div className="p-4 sm:p-6 md:p-8 max-w-6xl mx-auto space-y-5 md:space-y-6">
        {/* Nadpis a dátum */}
        <div>
          <h1 className={cn("text-2xl font-heading font-bold", isDark ? "text-white" : "text-foreground")}>
            {t("analytics.title")}
          </h1>
          <p className={cn("mt-1 text-sm", isDark ? "text-gray-400" : "text-muted-foreground")}>
            {dateRangeLabel}
          </p>
        </div>

        {/* Filter bar: ikony, Last 30 days, All Campaigns, Export CSV */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            {["YouTube", "TikTok", "Instagram", "X"].map((label) => (
              <button
                key={label}
                type="button"
                className={cn(
                  "h-9 px-3 rounded-lg text-xs font-medium transition-colors",
                  isDark ? "text-gray-400 hover:bg-gray-800 hover:text-white" : "text-muted-foreground hover:bg-gray-100 hover:text-foreground"
                )}
              >
                {label}
              </button>
            ))}
          </div>
          <select
            className={cn(
              "h-9 rounded-lg border text-sm px-3",
              isDark ? "bg-[#1a1a1a] border-gray-700 text-white" : "bg-white border-border text-foreground"
            )}
          >
            <option>{t("analytics.last30Days")}</option>
          </select>
          <select
            className={cn(
              "h-9 rounded-lg border text-sm px-3",
              isDark ? "bg-[#1a1a1a] border-gray-700 text-white" : "bg-white border-border text-foreground"
            )}
          >
            <option>{t("analytics.allCampaignsFilter")}</option>
          </select>
          <Button variant="outline" size="sm" className="rounded-lg gap-2 shrink-0">
            <Download className="h-4 w-4" />
            {t("analytics.exportCsv")}
          </Button>
        </div>

        {/* Štyri karty */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
          <div className={cn("rounded-xl border p-4", isDark ? "bg-[#1a1a1a] border-gray-800" : "bg-white border-border")}>
            <div className="flex items-center gap-2">
              <Eye className={cn("h-4 w-4", isDark ? "text-gray-400" : "text-muted-foreground")} />
              <span className={cn("text-sm font-medium", isDark ? "text-gray-400" : "text-muted-foreground")}>
                {t("analytics.views")}
              </span>
            </div>
            <p className={cn("mt-2 text-2xl font-bold font-heading", isDark ? "text-white" : "text-foreground")}>0</p>
          </div>
          <div className={cn("rounded-xl border p-4", isDark ? "bg-[#1a1a1a] border-gray-800" : "bg-white border-border")}>
            <div className="flex items-center gap-2">
              <Wallet className={cn("h-4 w-4", isDark ? "text-gray-400" : "text-muted-foreground")} />
              <span className={cn("text-sm font-medium", isDark ? "text-gray-400" : "text-muted-foreground")}>
                {t("analytics.totalPayoutsGross")}
              </span>
            </div>
            <p className={cn("mt-2 text-2xl font-bold font-heading", isDark ? "text-white" : "text-foreground")}>$0.00</p>
          </div>
          <div className={cn("rounded-xl border p-4", isDark ? "bg-[#1a1a1a] border-gray-800" : "bg-white border-border")}>
            <div className="flex items-center gap-2">
              <Search className={cn("h-4 w-4", isDark ? "text-gray-400" : "text-muted-foreground")} />
              <span className={cn("text-sm font-medium", isDark ? "text-gray-400" : "text-muted-foreground")}>
                {t("analytics.cpm")}
              </span>
            </div>
            <p className={cn("mt-2 text-sm text-emerald-500 font-medium")}>{t("analytics.runningEfficiently")}</p>
            <p className={cn("mt-1 text-sm", isDark ? "text-gray-400" : "text-muted-foreground")}>
              {t("analytics.effectiveCpm")} $0.00 · {t("analytics.originalCpm")} $0.00
            </p>
          </div>
          <div className={cn("rounded-xl border p-4", isDark ? "bg-[#1a1a1a] border-gray-800" : "bg-white border-border")}>
            <div className="flex items-center gap-2">
              <Video className={cn("h-4 w-4", isDark ? "text-gray-400" : "text-muted-foreground")} />
              <span className={cn("text-sm font-medium", isDark ? "text-gray-400" : "text-muted-foreground")}>
                {t("analytics.submissions")}
              </span>
            </div>
            <p className={cn("mt-2 text-2xl font-bold font-heading", isDark ? "text-white" : "text-foreground")}>0%</p>
            <p className={cn("mt-1 text-xs", isDark ? "text-gray-500" : "text-muted-foreground")}>
              {t("analytics.total")} 0 · {t("analytics.approved")} 0
            </p>
          </div>
        </div>

        {/* All campaigns + graf */}
        <section className={cn("rounded-xl border p-4 md:p-6", isDark ? "bg-[#1a1a1a] border-gray-800" : "bg-white border-border")}>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
            <div>
              <h2 className={cn("text-lg font-heading font-bold", isDark ? "text-white" : "text-foreground")}>
                {t("analytics.allCampaigns")}
              </h2>
              <p className={cn("text-3xl font-bold font-heading mt-0.5", isDark ? "text-white" : "text-foreground")}>0</p>
            </div>
            <div className="flex gap-1">
              {metricTabs.map(({ key, labelKey }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setMetricTab(key)}
                  className={cn(
                    "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                    metricTab === key
                      ? "bg-violet-500 text-white"
                      : isDark
                        ? "text-gray-400 hover:bg-gray-800 hover:text-white"
                        : "text-muted-foreground hover:bg-gray-100 hover:text-foreground"
                  )}
                >
                  {t(labelKey)}
                </button>
              ))}
            </div>
          </div>
          {/* Graf – plochá čiara na 0, osi Y (0–10) a X (dátumy) */}
          <div className="flex gap-2">
            <div className={cn("flex flex-col justify-between py-1 text-xs", isDark ? "text-gray-500" : "text-muted-foreground")}>
              {[10, 8, 6, 4, 2, 0].map((n) => (
                <span key={n}>{n}</span>
              ))}
            </div>
            <div className="flex-1 min-w-0">
              <div className="h-48 flex items-end">
                <svg viewBox="0 0 400 100" className="w-full h-full min-h-[100px]" preserveAspectRatio="none">
                  <line x1="0" y1="100" x2="400" y2="100" stroke={isDark ? "#374151" : "#e5e7eb"} strokeWidth="1" />
                  <line x1="0" y1="100" x2="400" y2="100" stroke="#8b5cf6" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </div>
              <div className="flex justify-between mt-1 text-xs text-muted-foreground">
                {GRAPH_LABELS.map((label) => (
                  <span key={label}>{label}</span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Top Performers */}
        <section>
          <h2 className={cn("text-lg font-heading font-bold mb-3", isDark ? "text-white" : "text-foreground")}>
            {t("analytics.topPerformers")}
          </h2>
          <div
            className={cn(
              "rounded-xl border py-12 px-4 text-center",
              isDark ? "bg-[#1a1a1a] border-gray-800" : "bg-white border-border"
            )}
          >
            <p className={cn("font-medium", isDark ? "text-gray-300" : "text-foreground")}>
              {t("analytics.noApprovedSubmissions")}
            </p>
            <p className={cn("mt-1 text-sm", isDark ? "text-gray-500" : "text-muted-foreground")}>
              {t("analytics.topPerformersHint")}
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
