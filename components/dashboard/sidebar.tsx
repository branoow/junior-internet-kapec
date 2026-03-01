"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import {
  LayoutDashboard,
  Compass,
  MessageSquare,
  Bell,
  PlusCircle,
  Clapperboard,
  Users,
  User,
  Store,
  Settings,
  Receipt,
  CircleDollarSign,
  HelpCircle,
  Languages,
  Moon,
  FileText,
  LogOut,
  Monitor,
  Sun,
  Check,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useTheme } from "@/components/theme-provider";
import { useLanguage } from "@/contexts/LanguageContext";

export function DashboardSidebar() {
  const pathname = usePathname();
  const { theme, setTheme, effectiveTheme } = useTheme();
  const { language, setLanguage, t } = useLanguage();
  const isDark = effectiveTheme === "dark";
  const [userId, setUserId] = useState<Id<"users"> | null>(null);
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
  const myProducts = useQuery(api.products.list, userId ? { userId } : "skip");
  const isProductsContext =
    pathname?.startsWith("/dashboard/checkout-links") ||
    pathname?.startsWith("/dashboard/invoices") ||
    false;

  const navItemsBase = [
    { href: "/dashboard", label: t("sidebar.home"), icon: LayoutDashboard },
    { href: "/dashboard/discover", label: t("sidebar.discover"), icon: Compass },
    { href: "/dashboard/messages", label: t("sidebar.messages"), icon: MessageSquare },
    { href: "/dashboard/notifications", label: t("sidebar.notifications"), icon: Bell },
    { href: "/dashboard/create", label: t("sidebar.create"), icon: PlusCircle },
    { href: "/dashboard/clipping", label: t("sidebar.clipping"), icon: Clapperboard },
    { href: "/dashboard/affiliates", label: t("sidebar.affiliates"), icon: Users },
    { href: "/dashboard/profile", label: t("sidebar.profile"), icon: User },
  ];
  const navItems = navItemsBase;

  return (
    <aside
      className={cn(
        "flex h-screen shrink-0 flex-col border-r sticky top-0 overflow-y-auto transition-[width] duration-200",
        isDark ? "border-gray-800 bg-[#1a1a1a]" : "border-border/50 bg-white",
        isProductsContext ? "w-16" : "w-16 md:w-64"
      )}
    >
      {/* Logo – collapsed: F; rozbalený: FLODLY */}
      <div className={cn("flex items-center border-b p-4", isDark ? "border-gray-800" : "border-border/50", isProductsContext ? "justify-center" : "justify-center md:justify-start")}>
        <Link href="/dashboard" className={cn("flex items-center gap-2", isDark ? "text-white" : "text-destructive")} title="FLODLY">
          {isProductsContext ? (
            <span className="text-2xl font-heading font-bold tracking-tight">F</span>
          ) : (
            <>
              <span className="text-2xl font-heading font-bold tracking-tight md:hidden">F</span>
              <span className="hidden text-2xl font-heading font-bold tracking-tight md:inline">FLODLY</span>
            </>
          )}
        </Link>
      </div>

      {/* Main Nav */}
      <nav className={cn("flex-1 space-y-0.5 p-2", !isProductsContext && "md:p-4 md:space-y-1")}>
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              title={item.label}
              className={cn(
                "flex items-center rounded-lg py-2.5 text-base font-medium transition-colors",
                isProductsContext
                  ? "justify-center"
                  : "justify-center gap-3 md:justify-start md:px-3",
                isActive
                  ? isDark
                    ? "bg-gray-700 text-white"
                    : "bg-gray-100 text-foreground"
                  : isDark
                    ? "text-gray-300 hover:bg-gray-800 hover:text-white"
                    : "text-muted-foreground hover:bg-gray-100 hover:text-foreground"
              )}
            >
              <item.icon className={cn("h-5 w-5 shrink-0", !isProductsContext && "md:h-5 md:w-5")} />
              {!isProductsContext && <span className="hidden md:inline">{item.label}</span>}
            </Link>
          );
        })}

        {/* Your stores – obchody vytvorené cez Create */}
        {!isProductsContext && (
          <>
            <div className="hidden pt-6 pb-2 px-3 md:block">
              <h3 className={cn("mb-2 text-xs font-bold uppercase tracking-wider", isDark ? "text-gray-400" : "text-muted-foreground")}>
                {t("sidebar.yourStores")}
              </h3>
            </div>
            <div className={cn("space-y-0.5", isDark ? "border-t border-gray-800 pt-2 mt-2" : "border-t border-border/50 pt-2 mt-2")}>
              {(myProducts ?? []).map((p) => (
                <Link
                  key={p._id}
                  href={`/dashboard/store/${p._id}`}
                  title={p.title}
                  className={cn(
                    "flex rounded-lg py-2.5 transition-colors",
                    isDark ? "text-gray-300 hover:bg-gray-800 hover:text-white" : "text-muted-foreground hover:bg-gray-100 hover:text-foreground",
                    "items-center justify-center gap-3 md:justify-start md:px-3 md:py-2",
                    pathname === `/dashboard/store/${p._id}` && (isDark ? "bg-gray-800 text-white" : "bg-gray-100 text-foreground")
                  )}
                >
                  <Store className="h-5 w-5 shrink-0 md:h-5 md:w-5" />
                  <span className="hidden truncate md:inline">{p.title}</span>
                </Link>
              ))}
            </div>
          </>
        )}
      </nav>

      <div className={cn("border-t p-2", isDark ? "border-gray-800" : "border-border/50", !isProductsContext && "md:p-4")}>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              title="Menu"
              className={cn(
                "flex w-full items-center rounded-lg py-2.5 text-base font-medium transition-colors",
                isDark ? "text-gray-300 hover:bg-gray-800 hover:text-white" : "text-muted-foreground hover:bg-gray-100 hover:text-foreground",
                isProductsContext ? "justify-center" : "justify-center gap-3 md:justify-start md:px-3"
              )}
            >
              <Settings className={cn("h-5 w-5 shrink-0", !isProductsContext && "md:h-5 md:w-5")} />
              {!isProductsContext && <span className="hidden md:inline">{t("sidebar.menu")}</span>}
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align={isProductsContext ? "center" : "start"}
            side="top"
            sideOffset={8}
            className={cn(
              "w-56 rounded-xl border p-1 shadow-lg",
              isDark ? "border-gray-700 bg-[#1a1a1a]" : "border-border bg-white"
            )}
          >
            <DropdownMenuItem className={cn(
              "flex cursor-pointer items-center gap-3 rounded-lg py-2.5 px-3 text-sm font-medium",
              isDark ? "text-gray-300 focus:bg-gray-800 focus:text-white" : "focus:bg-gray-100"
            )}>
              <Receipt className="h-4 w-4 shrink-0 text-muted-foreground" />
              {t("sidebar.orders")}
            </DropdownMenuItem>
            <DropdownMenuItem className="flex cursor-pointer items-center gap-3 rounded-lg py-2.5 px-3 text-sm font-medium focus:bg-gray-100">
              <CircleDollarSign className="h-4 w-4 shrink-0 text-muted-foreground" />
              {t("sidebar.balance")}
            </DropdownMenuItem>
            <DropdownMenuItem asChild className={cn(
              "cursor-pointer rounded-lg",
              isDark ? "focus:bg-gray-800" : "focus:bg-gray-100"
            )}>
              <Link href="/dashboard/settings/profile" className="flex items-center gap-3 py-2.5 px-3 text-sm font-medium">
                <Settings className="h-4 w-4 shrink-0 text-muted-foreground" />
                {t("sidebar.accountSettings")}
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator className={cn("my-1", isDark ? "bg-gray-700" : "")} />
            <DropdownMenuItem className={cn(
              "flex cursor-pointer items-center gap-3 rounded-lg py-2.5 px-3 text-sm font-medium",
              isDark ? "text-gray-300 focus:bg-gray-800 focus:text-white" : "focus:bg-gray-100"
            )}>
              <HelpCircle className="h-4 w-4 shrink-0 text-muted-foreground" />
              {t("sidebar.helpSupport")}
            </DropdownMenuItem>
            <DropdownMenuSub>
              <DropdownMenuSubTrigger className={cn(
                "flex cursor-pointer items-center gap-3 rounded-lg py-2.5 px-3 text-sm font-medium",
                isDark ? "text-gray-300 focus:bg-gray-800 data-[state=open]:bg-gray-800" : "focus:bg-gray-100 data-[state=open]:bg-gray-100"
              )}>
                <Languages className="h-4 w-4 shrink-0 text-muted-foreground" />
                <span className="flex-1">{t("sidebar.language")}</span>
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent className={cn(
                "w-48 rounded-xl border p-1 shadow-lg",
                isDark ? "border-gray-700 bg-[#1a1a1a]" : "border-border bg-white"
              )} sideOffset={4}>
                <DropdownMenuItem
                  className={cn(
                    "flex cursor-pointer items-center gap-3 rounded-lg py-2.5 px-3 text-sm font-medium",
                    isDark ? "text-gray-300 focus:bg-gray-800 focus:text-white" : "focus:bg-gray-100"
                  )}
                  onSelect={() => setLanguage("en")}
                >
                  {language === "en" ? <Check className="h-4 w-4 shrink-0 text-foreground" /> : <span className="inline-block h-4 w-4 shrink-0" />}
                  <span className="inline-block h-4 w-4 shrink-0">🇺🇸</span>
                  {t("sidebar.english")}
                </DropdownMenuItem>
                <DropdownMenuItem
                  className={cn(
                    "flex cursor-pointer items-center gap-3 rounded-lg py-2.5 px-3 text-sm font-medium",
                    isDark ? "text-gray-300 focus:bg-gray-800 focus:text-white" : "focus:bg-gray-100"
                  )}
                  onSelect={() => setLanguage("sk")}
                >
                  {language === "sk" ? <Check className="h-4 w-4 shrink-0 text-foreground" /> : <span className="inline-block h-4 w-4 shrink-0" />}
                  <span className="inline-block h-4 w-4 shrink-0">🇸🇰</span>
                  {t("sidebar.slovakian")}
                </DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            <DropdownMenuSub>
              <DropdownMenuSubTrigger className={cn(
                "flex cursor-pointer items-center gap-3 rounded-lg py-2.5 px-3 text-sm font-medium",
                isDark ? "text-gray-300 focus:bg-gray-800 data-[state=open]:bg-gray-800" : "focus:bg-gray-100 data-[state=open]:bg-gray-100"
              )}>
                <Moon className="h-4 w-4 shrink-0 text-muted-foreground" />
                <span className="flex-1">{t("sidebar.theme")}</span>
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent className={cn(
                "w-48 rounded-xl border p-1 shadow-lg",
                isDark ? "border-gray-700 bg-[#1a1a1a]" : "border-border bg-white"
              )} sideOffset={4}>
                <DropdownMenuItem
                  className={cn(
                    "flex cursor-pointer items-center gap-3 rounded-lg py-2.5 px-3 text-sm font-medium",
                    isDark ? "text-gray-300 focus:bg-gray-800 focus:text-white" : "focus:bg-gray-100"
                  )}
                  onSelect={() => setTheme("system")}
                >
                  {theme === "system" ? <Check className="h-4 w-4 shrink-0 text-foreground" /> : <span className="inline-block h-4 w-4 shrink-0" aria-hidden />}
                  <Monitor className="h-4 w-4 shrink-0 text-muted-foreground" />
                  {t("sidebar.system")}
                </DropdownMenuItem>
                <DropdownMenuItem
                  className={cn(
                    "flex cursor-pointer items-center gap-3 rounded-lg py-2.5 px-3 text-sm font-medium",
                    isDark ? "text-gray-300 focus:bg-gray-800 focus:text-white" : "focus:bg-gray-100"
                  )}
                  onSelect={() => setTheme("light")}
                >
                  {theme === "light" ? <Check className="h-4 w-4 shrink-0 text-foreground" /> : <span className="inline-block h-4 w-4 shrink-0" />}
                  <Sun className="h-4 w-4 shrink-0 text-muted-foreground" />
                  {t("sidebar.lightMode")}
                </DropdownMenuItem>
                <DropdownMenuItem
                  className={cn(
                    "flex cursor-pointer items-center gap-3 rounded-lg py-2.5 px-3 text-sm font-medium",
                    isDark ? "text-gray-300 focus:bg-gray-800 focus:text-white" : "focus:bg-gray-100"
                  )}
                  onSelect={() => setTheme("dark")}
                >
                  {theme === "dark" ? <Check className="h-4 w-4 shrink-0 text-foreground" /> : <span className="inline-block h-4 w-4 shrink-0" />}
                  <Moon className="h-4 w-4 shrink-0 text-muted-foreground" />
                  {t("sidebar.darkMode")}
                </DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            <DropdownMenuSub>
              <DropdownMenuSubTrigger className={cn(
                "flex cursor-pointer items-center gap-3 rounded-lg py-2.5 px-3 text-sm font-medium",
                isDark ? "text-gray-300 focus:bg-gray-800 data-[state=open]:bg-gray-800" : "focus:bg-gray-100 data-[state=open]:bg-gray-100"
              )}>
                <FileText className="h-4 w-4 shrink-0 text-muted-foreground" />
                <span className="flex-1">{t("sidebar.legal")}</span>
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent className={cn(
                "w-48 rounded-xl border p-1 shadow-lg",
                isDark ? "border-gray-700 bg-[#1a1a1a]" : "border-border bg-white"
              )} sideOffset={4} alignOffset={-45}>
                <DropdownMenuItem className={cn(
                  "flex cursor-pointer items-center gap-3 rounded-lg py-2.5 px-3 text-sm font-medium",
                  isDark ? "text-gray-300 focus:bg-gray-800 focus:text-white" : "focus:bg-gray-100"
                )}>
                  {t("sidebar.about")}
                </DropdownMenuItem>
                <DropdownMenuItem className={cn(
                  "flex cursor-pointer items-center gap-3 rounded-lg py-2.5 px-3 text-sm font-medium",
                  isDark ? "text-gray-300 focus:bg-gray-800 focus:text-white" : "focus:bg-gray-100"
                )}>
                  {t("sidebar.privacy")}
                </DropdownMenuItem>
                <DropdownMenuItem className={cn(
                  "flex cursor-pointer items-center gap-3 rounded-lg py-2.5 px-3 text-sm font-medium",
                  isDark ? "text-gray-300 focus:bg-gray-800 focus:text-white" : "focus:bg-gray-100"
                )}>
                  {t("sidebar.terms")}
                </DropdownMenuItem>
                <DropdownMenuItem className={cn(
                  "flex cursor-pointer items-center gap-3 rounded-lg py-2.5 px-3 text-sm font-medium",
                  isDark ? "text-gray-300 focus:bg-gray-800 focus:text-white" : "focus:bg-gray-100"
                )}>
                  {t("sidebar.docs")}
                </DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            <div className={cn("mt-2 border-t pt-2", isDark ? "border-gray-700" : "border-border/50")}>
              <DropdownMenuItem
                className={cn(
                  "flex cursor-pointer items-center gap-3 rounded-lg py-2.5 px-3 text-sm font-medium",
                  isDark ? "text-gray-300 focus:bg-gray-800 focus:text-white" : "focus:bg-gray-100"
                )}
                onSelect={() => {
                  localStorage.removeItem("flodly_user");
                  window.location.href = "/login";
                }}
              >
                <LogOut className="h-4 w-4 shrink-0 text-muted-foreground" />
                {t("sidebar.logOut")}
              </DropdownMenuItem>
            </div>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </aside>
  );
}
