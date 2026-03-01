"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useParams } from "next/navigation";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { ArrowLeft, ArrowRight, ChevronDown, ChevronUp, Plus } from "lucide-react";
import { useTheme } from "@/components/theme-provider";
import { cn } from "@/lib/utils";

type OptionId = "ageRestricted" | "sponsored" | "excludeNewsletter";

const OPTION_ITEMS: {
  id: OptionId;
  label: string;
  description: string;
  checkboxLabel: string;
}[] = [
  {
    id: "ageRestricted",
    label: "Age-restricted content",
    description:
      "This post may be inappropriate for underage users as it could harm their physical, psychological, or moral development.",
    checkboxLabel: "Yes, restrict post for underage users",
  },
  {
    id: "sponsored",
    label: "Sponsored content",
    description:
      "This post contains paid promotion like a product placement, sponsorship, or endorsement.",
    checkboxLabel: "Yes, this post is sponsored",
  },
  {
    id: "excludeNewsletter",
    label: "Exclude from newsletter",
    description:
      "Subscribers will still be notified via web and push notifications, but won't receive an email notification.",
    checkboxLabel: "Yes, exclude from newsletter",
  },
];

export default function PostOptionsPage() {
  const router = useRouter();
  const params = useParams();
  const storeId = params?.storeId as string;
  const { effectiveTheme } = useTheme();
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

  const product = useQuery(
    api.products.get,
    storeId ? { id: storeId as Id<"products"> } : "skip"
  );
  const updateWithUserId = useMutation(api.products.updateWithUserId);

  const [category, setCategory] = useState("");
  const [openIds, setOpenIds] = useState<OptionId[]>([]);
  const [ageRestricted, setAgeRestricted] = useState(false);
  const [sponsored, setSponsored] = useState(false);
  const [excludeNewsletter, setExcludeNewsletter] = useState(false);

  useEffect(() => {
    if (product === null && storeId) router.replace("/dashboard");
    if (product && userId && product.userId !== userId) router.replace("/dashboard");
  }, [product, userId, storeId, router]);

  const handleAddCategory = async () => {
    const value = category.trim();
    if (!value || !storeId || !userId || !product || product.userId !== userId) return;
    await updateWithUserId({
      id: product._id,
      userId,
      category: value,
    });
    setCategory("");
  };

  const handleNext = async () => {
    if (!storeId || !userId || !product || product.userId !== userId) return;
    await updateWithUserId({
      id: product._id,
      userId,
      category: category.trim() || product?.category || undefined,
    });
    router.push(`/dashboard/store/${storeId}/preview`);
  };

  const toggleOpen = (id: OptionId) => {
    setOpenIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  if (product === undefined) return null;

  return (
    <div className={cn("min-h-screen", isDark ? "bg-[#0d0d0d] text-white" : "bg-background text-foreground")}>
      <header
        className={cn(
          "sticky top-0 z-10 flex items-center justify-between pt-3 pb-[12px] px-4 md:px-6",
          "relative border-b-0",
          "after:absolute after:bottom-[-1px] after:left-0 after:right-0 after:h-0 after:content-[''] after:border-b",
          isDark ? "bg-[#0d0d0d] after:border-gray-600" : "bg-background after:border-gray-200"
        )}
      >
        <Link
          href={storeId ? `/dashboard/store/${storeId}` : "/dashboard"}
          className={cn(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors",
            isDark ? "text-white hover:bg-white/10" : "text-foreground hover:bg-gray-100"
          )}
          aria-label="Späť"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <h1 className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-lg font-semibold">
          Post options
        </h1>
        <button
          type="button"
          onClick={handleNext}
          className={cn(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg transition-colors",
            isDark ? "bg-gray-600 text-white hover:bg-gray-500" : "bg-muted text-foreground hover:bg-muted/80"
          )}
          aria-label="Krok ďalej"
        >
          <ArrowRight className="h-5 w-5" />
        </button>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-6 md:px-6">
        <div
          className={cn(
            "flex items-center gap-2 rounded-xl border px-4 py-1.5 focus-within:ring-2 focus-within:ring-gray-500/50 focus-within:ring-offset-2 md:py-2",
            isDark
              ? "border-gray-600 bg-gray-800/80 focus-within:ring-offset-[#0d0d0d]"
              : "border-border bg-muted/30 focus-within:ring-offset-background"
          )}
        >
          <input
            type="text"
            placeholder="Add category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className={cn(
              "min-w-0 flex-1 bg-transparent text-base outline-none placeholder:opacity-60",
              isDark
                ? "text-white placeholder:text-gray-400"
                : "text-foreground placeholder:text-muted-foreground"
            )}
          />
          {category.trim().length >= 1 && (
            <button
              type="button"
              onClick={handleAddCategory}
              className={cn(
                "flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors",
                isDark ? "bg-gray-600 text-white hover:bg-gray-500" : "bg-muted text-foreground hover:bg-muted/80"
              )}
              aria-label="Pridať kategóriu"
            >
              <Plus className="h-4 w-4" />
            </button>
          )}
        </div>
        <div
          className={cn(
            "mt-4 border-t",
            isDark ? "border-gray-700" : "border-border"
          )}
        />
        <ul className="flex flex-col gap-0">
          {OPTION_ITEMS.map((item) => {
            const isOpen = openIds.includes(item.id);
            const checked =
              item.id === "ageRestricted"
                ? ageRestricted
                : item.id === "sponsored"
                  ? sponsored
                  : excludeNewsletter;
            const setChecked =
              item.id === "ageRestricted"
                ? setAgeRestricted
                : item.id === "sponsored"
                  ? setSponsored
                  : setExcludeNewsletter;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => toggleOpen(item.id)}
                  className={cn(
                    "flex w-full items-center justify-between rounded-lg px-4 py-3.5 text-left text-base font-medium transition-colors",
                    isDark
                      ? "text-white hover:bg-white/5"
                      : "text-foreground hover:bg-muted/50"
                  )}
                >
                  <span>{item.label}</span>
                  {isOpen ? (
                    <ChevronUp className={cn("h-5 w-5 shrink-0 opacity-60", isDark ? "text-gray-400" : "text-muted-foreground")} />
                  ) : (
                    <ChevronDown className={cn("h-5 w-5 shrink-0 opacity-60", isDark ? "text-gray-400" : "text-muted-foreground")} />
                  )}
                </button>
                {isOpen && (
                  <div className={cn("px-4 pb-4 pt-0", isDark ? "text-gray-300" : "text-muted-foreground")}>
                    <p className="text-sm leading-relaxed">{item.description}</p>
                    <label className="mt-3 flex cursor-pointer items-center gap-3">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) => setChecked(e.target.checked)}
                        className={cn(
                          "h-4 w-4 rounded border shrink-0",
                          isDark
                            ? "border-gray-500 bg-gray-800 text-white accent-white"
                            : "border-border bg-background"
                        )}
                      />
                      <span className="text-sm">{item.checkboxLabel}</span>
                    </label>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </main>
    </div>
  );
}
