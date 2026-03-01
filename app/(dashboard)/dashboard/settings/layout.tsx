"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  User,
  Shield,
  Receipt,
  Bell,
  CreditCard,
  Wallet,
  AlertCircle,
  LogOut
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";

export default function SettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { t } = useLanguage();
  const pathname = usePathname();

  const sidebarItems = [
    { href: "/dashboard/settings/profile", label: t("settings.sidebar.editProfile"), icon: User },
    { href: "/dashboard/settings/security", label: t("settings.sidebar.security"), icon: Shield },
    { href: "/dashboard/settings/orders", label: t("settings.sidebar.orders"), icon: Receipt },
    { href: "/dashboard/settings/notifications", label: t("settings.sidebar.notifications"), icon: Bell },
    { href: "/dashboard/settings/payment-methods", label: t("settings.sidebar.paymentMethods"), icon: CreditCard },
    { href: "/dashboard/settings/balance", label: t("settings.sidebar.balance"), icon: Wallet },
    { href: "/dashboard/settings/resolution", label: t("settings.sidebar.resolutionCenter"), icon: AlertCircle },
  ];

  return (
    <div className="flex flex-col md:flex-row min-h-full">
      {/* Secondary Sidebar - Account Settings - changed to bg-white */}
      <aside className="w-full md:w-64 border-r border-border/50 bg-white md:min-h-[calc(100vh-64px)] p-6 flex flex-col">
        <h2 className="text-sm font-bold text-muted-foreground uppercase tracking-wider mb-4 px-3">
          {t("settings.sidebar.accountSettings")}
        </h2>

        <nav className="space-y-1 flex-1">
          {sidebarItems.map((item) => {
            const isActive = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                  isActive
                    ? "bg-[#1a1a1a] text-white shadow-sm"
                    : "text-muted-foreground hover:bg-black/5 hover:text-foreground"
                )}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto pt-6 px-3">
          <Button variant="outline" className="w-full justify-start gap-2 bg-transparent border-border/60 hover:bg-black/5 text-muted-foreground hover:text-foreground">
            <LogOut className="h-4 w-4" />
            {t("settings.sidebar.logOut")}
          </Button>
        </div>
      </aside>

      {/* Main Settings Content */}
      <main className="flex-1 p-6 md:p-12 bg-white">
        {children}
      </main>
    </div>
  );
}
