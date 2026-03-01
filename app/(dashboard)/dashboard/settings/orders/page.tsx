"use client";

import { Button } from "@/components/ui/button";
import { Search, Receipt } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

export default function OrdersPage() {
  const { t } = useLanguage();
  return (
    <div className="max-w-4xl mx-auto font-sans">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-heading font-bold">{t("settings.orders.title")}</h1>
      </div>

      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-medium font-heading">{t("settings.orders.billingHistory")}</h2>
          <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground">
            <Search className="w-5 h-5" />
          </Button>
        </div>

        {/* Orders List - Empty State */}
        <div className="flex flex-col items-center justify-center py-20 text-center border rounded-2xl border-dashed border-border/60 bg-gray-50/50">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
            <Receipt className="w-8 h-8 text-muted-foreground/50" />
          </div>
          <h3 className="text-lg font-bold font-heading mb-1">{t("settings.orders.noOrders")}</h3>
          <p className="text-muted-foreground max-w-sm mx-auto">
            {t("settings.orders.noOrdersDesc")}
          </p>
        </div>
      </div>
    </div>
  );
}
