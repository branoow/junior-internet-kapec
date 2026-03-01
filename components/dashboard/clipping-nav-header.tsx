"use client";

import Link from "next/link";
import { useTheme } from "@/components/theme-provider";
import { useLanguage } from "@/contexts/LanguageContext";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Home,
  BarChart2,
  Users,
  DollarSign,
  HelpCircle,
  Sparkles,
} from "lucide-react";

const navItems = [
  { key: "home" as const, href: "/dashboard/clipping", icon: Home, labelKey: "clipping.navHome" },
  { key: "analytics" as const, href: "/dashboard/analytics", icon: BarChart2, labelKey: "clipping.navAnalytics" },
  { key: "users" as const, href: "/dashboard/users", icon: Users, labelKey: "clipping.navUsers" },
  { key: "payouts" as const, href: "/dashboard/payouts", icon: DollarSign, labelKey: "clipping.navPayouts" },
] as const;

export type ClippingNavKey = (typeof navItems)[number]["key"];

type Props = {
  activeNav: ClippingNavKey;
  /** Iniciály používateľa pre avatar (napr. "BK"). Ak prázdne, zobrazí sa "?". */
  initials?: string;
};

export function ClippingNavHeader({ activeNav, initials = "?" }: Props) {
  const { t } = useLanguage();
  const { effectiveTheme } = useTheme();
  const isDark = effectiveTheme === "dark";

  return (
    <>
      {/* Horný panel: na mobile BETA + ikona vľavo, help + avatar vpravo; na desktop celá navigácia */}
      <header
        className={cn(
          "sticky top-0 z-10 flex items-center justify-between px-4 md:px-6 py-3 border-b",
          isDark ? "bg-[#0d0d0d] border-gray-800" : "bg-background border-border"
        )}
      >
        {/* Mobile: BETA + ikona. Desktop: položky navigácie */}
        <nav className="flex items-center gap-1 md:gap-2">
          <div className="flex items-center gap-1.5 md:hidden">
            <span className="text-xs font-semibold text-amber-400">BETA</span>
            <Sparkles className="h-4 w-4 text-amber-400 shrink-0" aria-hidden />
          </div>
          <div className="hidden md:flex items-center gap-1 md:gap-2">
            {navItems.map(({ key, href, icon: Icon, labelKey }) => (
              <Link
                key={key}
                href={href}
                className={cn(
                  "flex flex-col items-center gap-0.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors min-w-[56px]",
                  activeNav === key
                    ? isDark
                      ? "text-amber-400 bg-amber-500/10"
                      : "text-amber-600 bg-amber-500/10"
                    : isDark
                      ? "text-gray-400 hover:bg-gray-800 hover:text-white"
                      : "text-muted-foreground hover:bg-gray-100 hover:text-foreground"
                )}
                aria-label={t(labelKey)}
              >
                <Icon className="h-5 w-5 shrink-0" />
                <span>{t(labelKey)}</span>
              </Link>
            ))}
          </div>
        </nav>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className={cn(
              "flex h-9 w-9 items-center justify-center rounded-full transition-colors",
              isDark ? "text-gray-400 hover:bg-gray-800 hover:text-white" : "text-muted-foreground hover:bg-gray-100 hover:text-foreground"
            )}
            aria-label={t("sidebar.helpSupport")}
          >
            <HelpCircle className="h-5 w-5" />
          </button>
          <Link
            href="/dashboard/profile"
            className={cn(
              "flex h-9 w-9 items-center justify-center rounded-full overflow-hidden transition-colors",
              isDark ? "hover:bg-gray-800" : "hover:bg-gray-100"
            )}
            aria-label={t("sidebar.profile")}
          >
            <Avatar className="h-9 w-9 border-2 border-transparent">
              <AvatarFallback className={cn("text-xs font-heading", isDark ? "bg-gray-700 text-white" : "bg-muted text-foreground")}>
                {initials}
              </AvatarFallback>
            </Avatar>
          </Link>
        </div>
      </header>

      {/* Spodná navigácia len na mobile */}
      <nav
        className={cn(
          "fixed bottom-0 left-0 right-0 z-10 flex items-center justify-around py-2 border-t md:hidden",
          "pb-[env(safe-area-inset-bottom)]",
          isDark ? "bg-[#0d0d0d] border-gray-800" : "bg-background border-border"
        )}
        aria-label="Main navigation"
      >
        {navItems.map(({ key, href, icon: Icon, labelKey }) => (
          <Link
            key={key}
            href={href}
            className={cn(
              "flex flex-col items-center justify-center gap-0.5 rounded-xl min-w-[64px] py-2 px-3 transition-colors",
              activeNav === key
                ? "text-amber-400 bg-amber-500/15"
                : isDark
                  ? "text-gray-400 hover:bg-gray-800 hover:text-white"
                  : "text-muted-foreground hover:bg-gray-100 hover:text-foreground"
            )}
            aria-label={t(labelKey)}
            aria-current={activeNav === key ? "page" : undefined}
          >
            <Icon className="h-6 w-6 shrink-0" />
            <span className="text-[10px] font-medium">{t(labelKey)}</span>
          </Link>
        ))}
      </nav>
    </>
  );
}
