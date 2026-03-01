"use client";

import { useState, useEffect } from "react";
import { useTheme } from "@/components/theme-provider";
import { useLanguage } from "@/contexts/LanguageContext";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ClippingNavHeader } from "@/components/dashboard/clipping-nav-header";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import {
  Plus,
  Play,
  Clock,
  Hourglass,
  Folder,
  Trash2,
} from "lucide-react";
import { NewCampaignModal } from "@/components/dashboard/new-campaign-modal";
import type { Doc } from "@/convex/_generated/dataModel";

type TimeRange = "24h" | "7d";
type CampaignTab = "all" | "active" | "pendingBudget" | "ended";

function getInitials(name: string | null | undefined): string {
  if (!name?.trim()) return "?";
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .substring(0, 2);
}

function CampaignCard({
  campaign,
  isDark,
  userId,
  onDelete,
}: {
  campaign: Doc<"campaigns">;
  isDark: boolean;
  userId: Id<"users"> | null;
  onDelete: (campaignId: Id<"campaigns">) => void;
}) {
  const thumbnailUrl = useQuery(
    api.files.getImageUrl,
    campaign.thumbnailStorageId ? { storageId: campaign.thumbnailStorageId } : "skip"
  );
  const canDelete = userId && campaign.userId === userId;
  return (
    <div
      className={cn(
        "rounded-xl border overflow-hidden transition-shadow",
        isDark ? "bg-[#1a1a1a] border-gray-800" : "bg-white border-border hover:shadow-md"
      )}
    >
      <div className="flex gap-3 p-4">
        <div
          className={cn(
            "w-14 h-14 rounded-lg shrink-0 flex items-center justify-center overflow-hidden",
            isDark ? "bg-gray-800" : "bg-muted"
          )}
        >
          {thumbnailUrl ? (
            <img src={thumbnailUrl} alt="" className="w-full h-full object-cover" />
          ) : (
            <div className={cn("w-full h-full", isDark ? "bg-amber-500/20" : "bg-amber-500/10")} />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className={cn("font-semibold truncate", isDark ? "text-white" : "text-foreground")}>
            {campaign.name}
          </p>
          <p className={cn("text-xs mt-0.5", isDark ? "text-gray-400" : "text-muted-foreground")}>
            {campaign.type} · {campaign.category}
          </p>
          <p className={cn("text-xs mt-1", isDark ? "text-gray-500" : "text-muted-foreground")}>
            ${campaign.budget} · {campaign.status}
          </p>
        </div>
        {canDelete && (
          <button
            type="button"
            onClick={() => onDelete(campaign._id)}
            className={cn(
              "shrink-0 p-2 rounded-lg transition-colors",
              isDark ? "text-gray-400 hover:bg-gray-800 hover:text-red-400" : "text-muted-foreground hover:bg-gray-100 hover:text-red-600"
            )}
            aria-label="Vymazať kampaň"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
}

export default function ClippingPage() {
  const { t } = useLanguage();
  const { effectiveTheme } = useTheme();
  const isDark = effectiveTheme === "dark";
  const [userId, setUserId] = useState<Id<"users"> | null>(null);
  const [timeRange, setTimeRange] = useState<TimeRange>("7d");
  const [campaignTab, setCampaignTab] = useState<CampaignTab>("all");
  const [campaignModalOpen, setCampaignModalOpen] = useState(false);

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

  const campaigns = useQuery(api.campaigns.listByUser, userId ? { userId } : "skip") ?? [];
  const removeCampaign = useMutation(api.campaigns.remove);
  const countByTab = {
    all: campaigns.length,
    active: campaigns.filter((c) => c.status === "ACTIVE").length,
    pendingBudget: campaigns.filter((c) => c.status === "PENDING_BUDGET").length,
    ended: campaigns.filter((c) => c.status === "ENDED").length,
  };
  const filteredCampaigns =
    campaignTab === "all"
      ? campaigns
      : campaignTab === "active"
        ? campaigns.filter((c) => c.status === "ACTIVE")
        : campaignTab === "pendingBudget"
          ? campaigns.filter((c) => c.status === "PENDING_BUDGET")
          : campaigns.filter((c) => c.status === "ENDED");

  const stats: { key: string; label: string; value: string }[] = [
    { key: "pending", label: t("clipping.pendingSubmissions"), value: "0" },
    {
      key: "views",
      label: timeRange === "24h" ? t("clipping.totalViews24h") : t("clipping.totalViews7d"),
      value: "0",
    },
    {
      key: "paid",
      label: timeRange === "24h" ? t("clipping.paidOut24h") : t("clipping.paidOut7d"),
      value: "$0",
    },
    { key: "approval", label: t("clipping.approvalRate"), value: "0%" },
  ];

  const tabs: { key: CampaignTab; label: string; icon: React.ReactNode; count: number }[] = [
    { key: "all", label: t("clipping.allCampaigns"), icon: null, count: countByTab.all },
    { key: "active", label: t("clipping.active"), icon: <Play className="h-3.5 w-3.5 fill-current" />, count: countByTab.active },
    { key: "pendingBudget", label: t("clipping.pendingBudget"), icon: <Clock className="h-3.5 w-3.5" />, count: countByTab.pendingBudget },
    { key: "ended", label: t("clipping.ended"), icon: <Hourglass className="h-3.5 w-3.5" />, count: countByTab.ended },
  ];

  return (
    <div
      className={cn(
        "min-h-full font-sans pb-24 md:pb-0",
        isDark ? "bg-[#0d0d0d] text-white" : "bg-background text-foreground"
      )}
    >
      <ClippingNavHeader activeNav="home" initials={initials} />

      <div className="p-6 md:p-8 max-w-6xl mx-auto space-y-8">
        {/* Výber obdobia 24H / 7D */}
        <div className="flex justify-end gap-1">
          <button
            type="button"
            onClick={() => setTimeRange("24h")}
            className={cn(
              "rounded-lg px-3 py-1.5 text-sm font-medium transition-colors",
              timeRange === "24h"
                ? isDark
                  ? "bg-gray-700 text-white"
                  : "bg-gray-200 text-foreground"
                : isDark
                  ? "text-gray-400 hover:bg-gray-800 hover:text-white"
                  : "text-muted-foreground hover:bg-gray-100 hover:text-foreground"
            )}
          >
            {t("clipping.time24h")}
          </button>
          <button
            type="button"
            onClick={() => setTimeRange("7d")}
            className={cn(
              "rounded-lg px-3 py-1.5 text-sm font-medium transition-colors",
              timeRange === "7d"
                ? isDark
                  ? "bg-gray-700 text-white"
                  : "bg-gray-200 text-foreground"
                : isDark
                  ? "text-gray-400 hover:bg-gray-800 hover:text-white"
                  : "text-muted-foreground hover:bg-gray-100 hover:text-foreground"
            )}
          >
            {t("clipping.time7d")}
          </button>
        </div>

        {/* Štatistiky – štyri karty */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map(({ key, label, value }) => (
            <div
              key={key}
              className={cn(
                "rounded-xl border p-4 transition-shadow",
                isDark ? "bg-[#1a1a1a] border-gray-800" : "bg-white border-border shadow-sm hover:shadow-md"
              )}
            >
              <p className={cn("text-sm font-medium", isDark ? "text-gray-400" : "text-muted-foreground")}>
                {label}
              </p>
              <p className={cn("mt-1 text-2xl font-bold font-heading", isDark ? "text-white" : "text-foreground")}>
                {value}
              </p>
            </div>
          ))}
        </div>

        {/* Sekcia Moje kampane */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <h2 className={cn("text-xl font-heading font-bold", isDark ? "text-white" : "text-foreground")}>
              {t("clipping.myCampaigns")}
            </h2>
            <Button
              className="rounded-lg bg-black text-white hover:bg-black/90 shrink-0"
              onClick={() => setCampaignModalOpen(true)}
            >
              <Plus className="h-4 w-4 mr-2" />
              {t("clipping.newCampaign")}
            </Button>
          </div>

          {/* Taby: Všetky kampane, Aktívne, Čaká na rozpočet, Ukončené */}
          <div className="flex flex-wrap items-center gap-2 border-b pb-2">
            {tabs.map(({ key, label, icon, count }) => (
              <button
                key={key}
                type="button"
                onClick={() => setCampaignTab(key)}
                className={cn(
                  "flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  campaignTab === key
                    ? isDark
                      ? "bg-gray-700 text-white"
                      : "bg-gray-100 text-foreground"
                    : isDark
                      ? "text-gray-400 hover:bg-gray-800 hover:text-white"
                      : "text-muted-foreground hover:bg-gray-100 hover:text-foreground"
                )}
              >
                {icon}
                <span>{label}</span>
                <span className={cn("ml-0.5", isDark ? "text-gray-500" : "text-muted-foreground")}>
                  ({count})
                </span>
              </button>
            ))}
            <button
              type="button"
              className={cn(
                "ml-auto p-2 rounded-lg transition-colors",
                isDark ? "text-gray-400 hover:bg-gray-800 hover:text-white" : "text-muted-foreground hover:bg-gray-100 hover:text-foreground"
              )}
              aria-label="Folder"
            >
              <Folder className="h-4 w-4" />
            </button>
          </div>

          {/* Zoznam kampání alebo prázdny stav */}
          {filteredCampaigns.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredCampaigns.map((campaign) => (
                <CampaignCard
                key={campaign._id}
                campaign={campaign}
                isDark={isDark}
                userId={userId}
                onDelete={(campaignId) => userId && removeCampaign({ campaignId, userId })}
              />
              ))}
            </div>
          ) : (
            <div
              className={cn(
                "rounded-xl border py-16 text-center",
                isDark ? "bg-[#1a1a1a] border-gray-800" : "bg-white border-border"
              )}
            >
              <p className={cn("text-base", isDark ? "text-gray-400" : "text-muted-foreground")}>
                {t("clipping.noCampaignsFound")}
              </p>
            </div>
          )}
        </section>
      </div>

      <NewCampaignModal
        open={campaignModalOpen}
        onOpenChange={setCampaignModalOpen}
        creatorName={typeof name === "string" ? name : undefined}
        userId={userId}
      />
    </div>
  );
}
