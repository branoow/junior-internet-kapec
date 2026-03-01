"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";
import { Calendar, Gift, DollarSign, Rocket } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

function StatsCard({ title, value, hasChart = false }: { title: string, value: string, hasChart?: boolean }) {
  return (
    <Card className="border-border/40 shadow-sm bg-white hover:shadow-md transition-shadow">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold font-heading">{value}</div>
        {hasChart && (
          <div className="h-[60px] flex items-end mt-4 justify-center">
            {/* Placeholder chart or No data */}
            <div className="w-full text-center text-xs text-muted-foreground/50 flex items-center justify-center bg-gray-50/50 rounded h-full">
              {value === "$0.00" || value === "0" ? "No data available" : ""}
            </div>
          </div>
        )}
        <div className="flex justify-between text-xs text-muted-foreground mt-2 opacity-50">
          <span>Jan 30</span>
          <span>Today</span>
        </div>
      </CardContent>
    </Card>
  )
}

export default function AffiliatesPage() {
  const { t } = useLanguage();
  return (
    <div className="p-8 max-w-[1600px] mx-auto space-y-8 font-sans">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <h1 className="text-3xl font-heading font-bold text-foreground">{t("affiliates.title")}</h1>
        <div className="flex gap-3">
          <Button variant="outline" className="gap-2 bg-white">
            <Gift className="w-4 h-4" />
            {t("affiliates.marketplace")}
          </Button>
          <Button className="gap-2">
            {t("affiliates.applyPartner")}
            <DollarSign className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <Tabs defaultValue="dashboard" className="w-full">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6 border-b border-border/40 pb-4">
          <TabsList className="bg-transparent p-0 gap-6">
            <TabsTrigger
              value="dashboard"
              className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-foreground rounded-none px-0 py-2 text-muted-foreground data-[state=active]:text-foreground font-medium"
            >
              {t("affiliates.tabs.dashboard")}
            </TabsTrigger>
            <TabsTrigger
              value="refer-buyers"
              className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-foreground rounded-none px-0 py-2 text-muted-foreground data-[state=active]:text-foreground font-medium"
            >
              {t("affiliates.tabs.referBuyers")}
            </TabsTrigger>
            <TabsTrigger
              value="refer-sellers"
              className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-foreground rounded-none px-0 py-2 text-muted-foreground data-[state=active]:text-foreground font-medium"
            >
              {t("affiliates.tabs.referSellers")}
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="dashboard" className="space-y-6">
          {/* Filters */}
          <div className="flex flex-wrap items-center gap-3">
            <Select defaultValue="all">
              <SelectTrigger className="w-[180px] bg-white">
                <SelectValue placeholder={t("affiliates.filters.allCompanies")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("affiliates.filters.allCompanies")}</SelectItem>
              </SelectContent>
            </Select>
            <span className="text-sm text-muted-foreground">{t("affiliates.filters.in")}</span>
            <Select defaultValue="7days">
              <SelectTrigger className="w-[180px] bg-white">
                <SelectValue placeholder={t("affiliates.filters.last7Days")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7days">{t("affiliates.filters.last7Days")}</SelectItem>
                <SelectItem value="30days">{t("affiliates.filters.last30Days")}</SelectItem>
                <SelectItem value="month">{t("affiliates.filters.thisMonth")}</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" className="bg-white gap-2 text-muted-foreground font-normal">
              <Calendar className="w-4 h-4" />
              Jan 30 - Feb 5, 2026
            </Button>
          </div>

          {/* Stats Grid */}
          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <StatsCard title={t("affiliates.stats.netCommission")} value="$0.00" hasChart={true} />
            <StatsCard title={t("affiliates.stats.refundsGross")} value="$0.00" hasChart={true} />
            <StatsCard title={t("affiliates.stats.refundsCounts")} value="0" hasChart={true} />
            <StatsCard title={t("affiliates.stats.usersReferred")} value="0" hasChart={true} />
            <StatsCard title={t("affiliates.stats.revenueProduced")} value="$0.00" hasChart={true} />
          </div>

          {/* Activity Table */}
          <div className="space-y-4 pt-4">
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-bold font-heading">{t("affiliates.activity.title")}</h3>
              <Button variant="outline" size="sm" className="h-7 text-xs rounded-full gap-1 bg-white">
                <div className="w-3 h-3 rounded-full border border-current flex items-center justify-center text-[8px]">+</div>
                {t("affiliates.activity.transactionType")}
              </Button>
            </div>

            <Card className="border-border/40 shadow-sm overflow-hidden bg-white">
              <div className="bg-white min-h-[300px] flex flex-col items-center justify-center text-center p-8">
                <div className="w-16 h-16 rounded-2xl bg-gray-50 flex items-center justify-center mb-4 text-muted-foreground">
                  <Rocket className="w-8 h-8 opacity-20" />
                </div>
                <p className="text-muted-foreground font-medium">{t("affiliates.activity.noActivity")}</p>
              </div>
              {/* Table Header Row (Visual Only since empty) */}
              <div className="bg-gray-50/50 border-t border-gray-100 px-6 py-3 grid grid-cols-6 gap-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                <div>{t("affiliates.activity.table.grossAmount")}</div>
                <div>{t("affiliates.activity.table.commission")}</div>
                <div>{t("affiliates.activity.table.type")}</div>
                <div>{t("affiliates.activity.table.company")}</div>
                <div>{t("affiliates.activity.table.user")}</div>
                <div>{t("affiliates.activity.table.createdAt")}</div>
              </div>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="refer-buyers">
          <div className="p-12 text-center text-muted-foreground">Refer buyers content</div>
        </TabsContent>
        <TabsContent value="refer-sellers">
          <div className="p-12 text-center text-muted-foreground">Refer sellers content</div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
