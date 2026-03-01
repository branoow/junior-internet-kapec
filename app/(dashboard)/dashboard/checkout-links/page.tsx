"use client";

import { useLanguage } from "@/contexts/LanguageContext";

export default function CheckoutLinksPage() {
  const { t } = useLanguage();
  return (
    <div className="min-h-full bg-background p-6">
      <h1 className="font-heading text-xl font-semibold text-foreground">{t("checkoutLinks.title")}</h1>
      <p className="mt-2 text-sm text-muted-foreground">{t("common.comingSoon")}</p>
    </div>
  );
}
