"use client";

import { useState } from "react";
import { Bell } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/contexts/LanguageContext";

export default function NotificationsPage() {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<"mentions" | "all">("mentions");

  return (
    <div className="min-h-full bg-white p-6 md:p-8">
      <div className="mx-auto max-w-2xl">
        <h1 className="font-heading text-2xl font-bold text-foreground">{t("notifications.title")}</h1>

        {/* Tabs: Mentions | All activity */}
        <div className="mt-6 flex gap-6 border-b border-border/50">
          <button
            type="button"
            onClick={() => setActiveTab("mentions")}
            className={cn(
              "pb-3 text-sm font-medium transition-colors border-b-2 -mb-px",
              activeTab === "mentions"
                ? "border-foreground text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground"
            )}
          >
            {t("notifications.mentions")}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("all")}
            className={cn(
              "pb-3 text-sm font-medium transition-colors border-b-2 -mb-px",
              activeTab === "all"
                ? "border-foreground text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground"
            )}
          >
            {t("notifications.allActivity")}
          </button>
        </div>

        {/* Zoznam notifikácií – zatiaľ prázdny */}
        <div className="mt-6">
          <div className="flex flex-col items-center justify-center rounded-2xl border border-border/50 bg-white py-16 px-6 text-center shadow-sm">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-gray-100 text-muted-foreground">
              <Bell className="h-7 w-7" strokeWidth={1.5} />
            </div>
            <h2 className="font-heading text-lg font-semibold text-foreground">{t("notifications.noNotifications")}</h2>
            <p className="mt-2 max-w-sm text-sm text-muted-foreground">
              {t("notifications.noNotificationsDesc")}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
