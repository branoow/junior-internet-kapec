"use client";

import { useRef, useEffect, useState } from "react";
import { Search, Rocket } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

const CATEGORIES = [
  "trading",
  "sports",
  "socialMedia",
  "clipping",
  "reselling",
  "realEstate",
];

/** Trending searches – neskôr načítať z databázy (Convex query). */
const PLACEHOLDER_TRENDING: string[] = [];

export default function DiscoverPage() {
  const { t } = useLanguage();
  const [searchFocused, setSearchFocused] = useState(false);
  const [trendingSearches, setTrendingSearches] = useState<string[]>(PLACEHOLDER_TRENDING);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="min-h-full bg-white p-6 md:p-10">
      <div className="mx-auto max-w-4xl">
        {/* Hlavný search bar + popup Trending searches */}
        <div className="relative mt-8 md:mt-16" ref={searchContainerRef}>
          <div className="relative">
            <Search className="absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 shrink-0 text-muted-foreground pointer-events-none" />
            <input
              type="search"
              placeholder={t("discover.search")}
              className="w-full min-w-0 rounded-full border border-border/60 bg-white py-3.5 pl-14 pr-5 text-foreground placeholder:text-muted-foreground shadow-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/40"
              aria-label={t("common.search")}
              aria-expanded={searchFocused}
              aria-haspopup="listbox"
              onFocus={() => setSearchFocused(true)}
            />
          </div>

          {/* Popup Trending searches – zobrazí sa pri focus/kliknutí do search bar */}
          {searchFocused && (
            <div
              className="absolute left-0 right-0 top-full z-50 mt-1 rounded-2xl border border-border/60 bg-white p-4 shadow-lg"
              role="listbox"
              aria-label={t("discover.trendingSearches")}
            >
              <p className="mb-3 text-sm font-medium text-muted-foreground">{t("discover.trendingSearches")}</p>
              {trendingSearches.length === 0 ? (
                <p className="py-4 text-center text-sm text-muted-foreground">{t("discover.noTrending")}</p>
              ) : (
                <ul className="space-y-0.5">
                  {trendingSearches.map((label, i) => (
                    <li key={i}>
                      <button
                        type="button"
                        className="flex w-full items-center gap-3 rounded-lg px-2 py-2.5 text-left text-sm text-foreground hover:bg-gray-100 focus:bg-gray-100 focus:outline-none"
                        onClick={() => {
                          /* neskôr: vyhľadať a zatvoriť */
                          setSearchFocused(false);
                        }}
                      >
                        <Rocket className="h-4 w-4 shrink-0 text-muted-foreground" />
                        <span>{label}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        {/* Mriežka kategórií – 2x3, prázdne panely s názvom, pohiblivé pri hover */}
        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {CATEGORIES.map((name) => (
            <button
              key={name}
              type="button"
              className="group relative flex min-h-[140px] items-end rounded-2xl border border-border/50 bg-white/80 p-4 text-left shadow-sm transition-all duration-200 hover:scale-[1.02] hover:shadow-md hover:border-border focus:outline-none focus:ring-2 focus:ring-primary/20 focus:ring-offset-2"
            >
              <span className="font-heading font-semibold text-foreground">
                {t(`discover.categories.${name}`)}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
