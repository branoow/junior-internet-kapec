"use client";

import { Calendar } from "lucide-react";
import Link from "next/link";
import { useLanguage } from "@/contexts/LanguageContext";

export default function ScheduledPostsPage() {
  const { t } = useLanguage();
  return (
    <div className="p-6 max-w-2xl mx-auto">
      <h1 className="font-heading font-bold text-xl mb-2">{t("scheduled.title")}</h1>
      <p className="text-muted-foreground text-sm mb-6">
        {t("scheduled.description")}
      </p>
      <div className="rounded-xl border border-border/40 p-12 text-center">
        <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
        <p className="text-muted-foreground font-body">{t("scheduled.noPosts")}</p>
        <p className="text-sm text-muted-foreground mt-1">{t("scheduled.howToSchedule")}</p>
        <Link href="/dashboard" className="inline-block mt-4 text-primary hover:underline text-sm">
          {t("scheduled.backToFeed")}
        </Link>
      </div>
    </div>
  );
}
