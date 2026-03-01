"use client";

import { useState } from "react";
import { useTheme } from "@/components/theme-provider";
import { useLanguage } from "@/contexts/LanguageContext";
import { cn } from "@/lib/utils";
import { ClippingNavHeader } from "@/components/dashboard/clipping-nav-header";
import { Flag, ShieldAlert } from "lucide-react";

type StatusTab = "processing" | "inReview" | "suspicious";

export default function PayoutsPage() {
  const { t } = useLanguage();
  const { effectiveTheme } = useTheme();
  const isDark = effectiveTheme === "dark";
  const [statusTab, setStatusTab] = useState<StatusTab>("processing");

  const statusTabs: { key: StatusTab; labelKey: string; dot?: boolean; icon?: typeof Flag; count: number }[] = [
    { key: "processing", labelKey: "payouts.processing", dot: true, count: 0 },
    { key: "inReview", labelKey: "payouts.inReview", icon: Flag, count: 0 },
    { key: "suspicious", labelKey: "payouts.suspicious", icon: ShieldAlert, count: 0 },
  ];

  return (
    <div
      className={cn(
        "min-h-full font-sans pb-24 md:pb-0",
        isDark ? "bg-[#0d0d0d] text-white" : "bg-background text-foreground"
      )}
    >
      <ClippingNavHeader activeNav="payouts" initials="?" />

      <div className="p-4 sm:p-6 md:p-8 max-w-6xl mx-auto space-y-5 md:space-y-6">
        {/* Nadpis a popis */}
        <div>
          <h1 className={cn("text-2xl font-heading font-bold", isDark ? "text-white" : "text-foreground")}>
            {t("payouts.title")}
          </h1>
          <p className={cn("mt-1 text-sm", isDark ? "text-gray-400" : "text-muted-foreground")}>
            {t("payouts.description")}
          </p>
        </div>

        {/* Štyri karty štatistík – na mobile 2x2 */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
          <div className={cn("rounded-xl border p-4", isDark ? "bg-[#1a1a1a] border-gray-800" : "bg-white border-border")}>
            <span className={cn("text-sm font-medium", isDark ? "text-gray-400" : "text-muted-foreground")}>
              {t("payouts.needsAttention")}
            </span>
            <p className={cn("mt-2 text-2xl font-bold font-heading", isDark ? "text-white" : "text-foreground")}>0</p>
          </div>
          <div className={cn("rounded-xl border p-4", isDark ? "bg-[#1a1a1a] border-gray-800" : "bg-white border-border")}>
            <span className={cn("text-sm font-medium", isDark ? "text-gray-400" : "text-muted-foreground")}>
              {t("payouts.totalUsers")}
            </span>
            <p className={cn("mt-2 text-2xl font-bold font-heading", isDark ? "text-white" : "text-foreground")}>1</p>
          </div>
          <div className={cn("rounded-xl border p-4", isDark ? "bg-[#1a1a1a] border-gray-800" : "bg-white border-border")}>
            <span className={cn("text-sm font-medium", isDark ? "text-gray-400" : "text-muted-foreground")}>
              {t("payouts.pendingApplications")}
            </span>
            <p className={cn("mt-2 text-2xl font-bold font-heading", isDark ? "text-white" : "text-foreground")}>0</p>
          </div>
          <div className={cn("rounded-xl border p-4", isDark ? "bg-[#1a1a1a] border-gray-800" : "bg-white border-border")}>
            <span className={cn("text-sm font-medium", isDark ? "text-gray-400" : "text-muted-foreground")}>
              {t("payouts.usersPaid")}
            </span>
            <p className={cn("mt-2 text-2xl font-bold font-heading", isDark ? "text-white" : "text-foreground")}>0</p>
          </div>
        </div>

        {/* Status taby + filtre */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 md:gap-4">
          <div className="flex items-center gap-0.5 overflow-x-auto border-b border-transparent min-w-0">
            {statusTabs.map(({ key, labelKey, dot, icon: Icon, count }) => (
              <button
                key={key}
                type="button"
                onClick={() => setStatusTab(key)}
                className={cn(
                  "flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2.5 text-xs sm:text-sm font-medium transition-colors border-b-2 -mb-px shrink-0",
                  statusTab === key
                    ? key === "processing"
                      ? "text-amber-400 border-amber-400"
                      : key === "inReview"
                        ? "text-orange-400 border-orange-400"
                        : "text-red-400 border-red-400"
                    : isDark
                      ? "text-gray-400 border-transparent hover:text-white hover:border-gray-600"
                      : "text-muted-foreground border-transparent hover:text-foreground hover:border-border"
                )}
              >
                {dot ? (
                  <span
                    className={cn(
                      "rounded-full w-2 h-2 shrink-0",
                      statusTab === key ? "bg-amber-400" : isDark ? "bg-gray-500" : "bg-muted-foreground"
                    )}
                  />
                ) : (
                  Icon && (
                    <Icon
                      className={cn(
                        "h-4 w-4 shrink-0",
                        statusTab === key &&
                          (key === "inReview" ? "text-orange-400" : "text-red-400")
                      )}
                    />
                  )
                )}
                <span>{t(labelKey)}</span>
                <span className={cn("text-xs opacity-80", statusTab === key && "opacity-100")}>{count}</span>
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center justify-center sm:justify-end gap-2">
            <select
              className={cn(
                "h-9 rounded-lg border text-sm px-3",
                isDark ? "bg-[#1a1a1a] border-gray-700 text-white" : "bg-white border-border text-foreground"
              )}
            >
              <option>{t("payouts.allCampaigns")}</option>
            </select>
            <select
              className={cn(
                "h-9 rounded-lg border text-sm px-3",
                isDark ? "bg-[#1a1a1a] border-gray-700 text-white" : "bg-white border-border text-foreground"
              )}
            >
              <option>{t("payouts.sortHighestPaidOut")}</option>
            </select>
          </div>
        </div>

        {/* Obsah – prázdny stav */}
        <section
          className={cn(
            "rounded-xl border py-16 px-4 text-center",
            isDark ? "bg-[#1a1a1a] border-gray-800" : "bg-white border-border"
          )}
        >
          <p className={cn("font-medium", isDark ? "text-gray-300" : "text-foreground")}>
            {t("payouts.nothingToSee")}
          </p>
        </section>
      </div>
    </div>
  );
}
