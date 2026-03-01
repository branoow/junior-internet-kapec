"use client";

import { Smile } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

export default function ResolutionCenterPage() {
  const { t } = useLanguage();
  return (
    <div className="max-w-5xl mx-auto font-sans">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-heading font-bold">{t("settings.resolution.title")}</h1>
      </div>

      <div className="bg-white border border-border/40 rounded-xl overflow-hidden shadow-sm">
        {/* Table Header */}
        <div className="grid grid-cols-7 gap-4 px-6 py-4 bg-gray-50/50 border-b border-border/40 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          <div>{t("settings.resolution.table.reason")}</div>
          <div>{t("settings.resolution.table.status")}</div>
          <div>{t("settings.resolution.table.product")}</div>
          <div>{t("settings.resolution.table.amount")}</div>
          <div>{t("settings.resolution.table.openedOn")}</div>
          <div>{t("settings.resolution.table.dueDate")}</div>
          <div>{t("settings.resolution.table.closedOn")}</div>
        </div>

        {/* Empty State */}
        <div className="flex flex-col items-center justify-center py-32 text-center px-4">
          <div className="w-20 h-20 bg-gray-50 rounded-2xl flex items-center justify-center mb-6">
            <Smile className="w-10 h-10 text-muted-foreground/40" />
          </div>
          <h3 className="text-xl font-heading font-bold mb-2 text-foreground">{t("settings.resolution.noCases")}</h3>
          <p className="text-muted-foreground max-w-md text-base">
            {t("settings.resolution.noCasesDesc")}
          </p>
        </div>
      </div>
    </div>
  );
}
