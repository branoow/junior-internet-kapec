"use client";

import { useState, useMemo, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Search,
  Dumbbell,
  Home,
  Briefcase,
  Leaf,
  Heart,
  PenTool,
  User,
  ShoppingBag,
  Share2,
  DollarSign,
  Cpu,
  ShoppingCart,
  Mic,
  TrendingUp,
  Package,
  RefreshCw,
  Wind,
  GraduationCap,
  Wrench,
  Plane,
  Monitor,
  BookOpen,
  Gamepad2,
  Scissors,
  Trophy,
  Phone,
  Grid3X3,
  Palette,
  Code,
  Headphones,
  Award,
  Users,
  Calendar,
  Timer,
  ThumbsUp,
  Music,
  PartyPopper,
  Shirt,
  Sparkles,
  Camera,
  Apple,
  Box,
  Coffee,
  UtensilsCrossed,
} from "lucide-react";
import { cn } from "@/lib/utils";

/** Odvetvia pre Coaching and courses */
const INDUSTRIES = [
  { id: "fitness", label: "Fitness", icon: Dumbbell, color: "text-fuchsia-500" },
  { id: "real-estate", label: "Real estate", icon: Home, color: "text-amber-500" },
  { id: "business", label: "Business", icon: Briefcase, color: "text-slate-500" },
  { id: "health-wellness", label: "Health & wellness", icon: Leaf, color: "text-emerald-500" },
  { id: "dating", label: "Dating", icon: Heart, color: "text-pink-500" },
  { id: "agencies", label: "Agencies", icon: PenTool, color: "text-blue-500" },
  { id: "personal-development", label: "Personal development", icon: User, color: "text-slate-500" },
  { id: "sales", label: "Sales", icon: ShoppingBag, color: "text-emerald-500" },
  { id: "social-media", label: "Social media", icon: Share2, color: "text-amber-500" },
  { id: "personal-finance", label: "Personal finance", icon: DollarSign, color: "text-emerald-500" },
  { id: "ai", label: "AI", icon: Cpu, color: "text-blue-500" },
  { id: "ecommerce", label: "Ecommerce", icon: ShoppingCart, color: "text-pink-500" },
  { id: "public-speaking", label: "Public speaking", icon: Mic, color: "text-slate-500" },
  { id: "trading", label: "Trading", icon: TrendingUp, color: "text-emerald-500" },
  { id: "amazon-fba", label: "Amazon FBA", icon: Package, color: "text-slate-500" },
  { id: "reselling", label: "Reselling", icon: RefreshCw, color: "text-blue-500" },
  { id: "spirituality", label: "Spirituality", icon: Wind, color: "text-slate-500" },
  { id: "careers", label: "Careers", icon: GraduationCap, color: "text-amber-500" },
  { id: "home-services", label: "Home services", icon: Wrench, color: "text-amber-500" },
  { id: "travel", label: "Travel", icon: Plane, color: "text-pink-500" },
  { id: "software", label: "Software", icon: Monitor, color: "text-slate-500" },
  { id: "kindle", label: "Kindle book publishing", icon: BookOpen, color: "text-emerald-500" },
  { id: "video-games", label: "Video games", icon: Gamepad2, color: "text-blue-500" },
  { id: "clipping", label: "Clipping", icon: Scissors, color: "text-blue-500" },
  { id: "sports-betting", label: "Sports betting", icon: Trophy, color: "text-fuchsia-500" },
  { id: "vas", label: "VAs", icon: Phone, color: "text-emerald-500" },
  { id: "other", label: "Other", icon: Grid3X3, color: "text-slate-500" },
];

/** Odvetvia pre Paid group – rovnaké položky ako Coaching, ale poradie podľa príkladu: začína Trading */
const PAID_GROUP_ORDER = [
  "trading", "sports-betting", "fitness", "health-wellness", "ecommerce", "reselling",
  "social-media", "ai", "business", "personal-development", "sales", "real-estate",
  "agencies", "amazon-fba", "personal-finance", "video-games", "dating", "spirituality",
  "travel", "careers", "software", "home-services", "public-speaking", "clipping",
  "vas", "kindle", "other",
];
const INDUSTRIES_BY_ID = Object.fromEntries(INDUSTRIES.map((i) => [i.id, i]));
const PAID_GROUP_INDUSTRIES = PAID_GROUP_ORDER.map((id) => INDUSTRIES_BY_ID[id]).filter(Boolean);

/** Odvetvia pre Software – rovnaké položky ako Coaching, poradie podľa príkladu: začína AI, pod Health & wellness správne riadky */
const SOFTWARE_ORDER = [
  "ai", "trading", "ecommerce", "business", "agencies", "social-media",
  "amazon-fba", "reselling", "video-games", "health-wellness", "personal-finance", "fitness",
  "sales", "sports-betting", "real-estate", "software", "careers", "travel",
  "home-services", "public-speaking", "dating", "personal-development", "spirituality", "vas",
  "clipping", "kindle", "other",
];
const SOFTWARE_INDUSTRIES = SOFTWARE_ORDER.map((id) => INDUSTRIES_BY_ID[id]).filter(Boolean);

/** Odvetvia pre Newsletter – začína AI, končí Other, rozloženie ako v príkladoch */
const NEWSLETTER_ORDER = [
  "ai", "trading", "business", "personal-finance", "ecommerce", "health-wellness",
  "social-media", "fitness", "real-estate", "agencies", "sales", "amazon-fba",
  "sports-betting", "reselling", "personal-development", "spirituality", "video-games", "dating",
  "careers", "travel", "public-speaking", "software", "home-services", "kindle", "clipping", "vas", "other",
];
const NEWSLETTER_INDUSTRIES = NEWSLETTER_ORDER.map((id) => INDUSTRIES_BY_ID[id]).filter(Boolean);

/** Kategórie pre Physical products – začína Clothing, končí Other (ako na príkladovej fotke) */
const PHYSICAL_PRODUCTS_OPTIONS = [
  { id: "clothing", label: "Clothing", icon: Shirt, color: "text-amber-500" },
  { id: "beauty-personal-care", label: "Beauty & personal care", icon: Sparkles, color: "text-blue-500" },
  { id: "accessories", label: "Accessories", icon: Camera, color: "text-amber-500" },
  { id: "fitness-gear", label: "Fitness gear", icon: Timer, color: "text-fuchsia-500" },
  { id: "food-beverages", label: "Food & beverages", icon: Apple, color: "text-pink-500" },
  { id: "home-goods", label: "Home goods", icon: Box, color: "text-blue-500" },
  { id: "electronics-gadgets", label: "Electronics & gadgets", icon: Gamepad2, color: "text-emerald-500" },
  { id: "other-physical", label: "Other", icon: Grid3X3, color: "text-slate-500" },
];

/** Kategórie pre Brick and mortar – začína Gym, končí Other (ako na príkladovej fotke) */
const BRICK_MORTAR_OPTIONS = [
  { id: "gym", label: "Gym", icon: Dumbbell, color: "text-amber-500" },
  { id: "coffee-shop", label: "Coffee shop", icon: Coffee, color: "text-fuchsia-500" },
  { id: "restaurant", label: "Restaurant", icon: UtensilsCrossed, color: "text-emerald-500" },
  { id: "salon-spa", label: "Salon / Spa", icon: Camera, color: "text-orange-500" },
  { id: "retail-store", label: "Retail store", icon: ShoppingCart, color: "text-blue-500" },
  { id: "medical-dental", label: "Medical / Dental Office", icon: Heart, color: "text-blue-500" },
  { id: "auto-repair", label: "Auto repair shop", icon: Wrench, color: "text-fuchsia-500" },
  { id: "hotel-lodging", label: "Hotel / Lodging", icon: Home, color: "text-emerald-500" },
  { id: "other-brick-mortar", label: "Other", icon: Grid3X3, color: "text-slate-500" },
];

/** Kategórie pre Events – rozloženie ako na príkladovej fotke (Webinars, Masterminds, …) */
const EVENTS_OPTIONS = [
  { id: "webinars", label: "Webinars", icon: Calendar, color: "text-emerald-500" },
  { id: "masterminds", label: "Masterminds", icon: Award, color: "text-amber-500" },
  { id: "bootcamps", label: "Bootcamps", icon: Timer, color: "text-blue-500" },
  { id: "convention", label: "Convention", icon: ThumbsUp, color: "text-fuchsia-500" },
  { id: "meetups", label: "Meetups", icon: Users, color: "text-amber-500" },
  { id: "concerts", label: "Concerts", icon: Music, color: "text-blue-500" },
  { id: "parties", label: "Parties", icon: PartyPopper, color: "text-emerald-500" },
  { id: "other-events", label: "Other", icon: Grid3X3, color: "text-slate-500" },
];

/** Odvetvia pre Agency services – rovnaké veľkosti buniek ako Coaching */
const AGENCY_INDUSTRIES = [
  { id: "ai-agency", label: "AI agency", icon: Cpu, color: "text-blue-500" },
  { id: "marketing-agency", label: "Marketing agency", icon: Trophy, color: "text-amber-500" },
  { id: "clipping-agency", label: "Clipping agency", icon: Scissors, color: "text-blue-500" },
  { id: "development-agency", label: "Development agency", icon: Code, color: "text-blue-500" },
  { id: "sales-agency", label: "Sales agency", icon: DollarSign, color: "text-emerald-500" },
  { id: "design-agency", label: "Design agency", icon: Palette, color: "text-pink-500" },
  { id: "recruiting-agency", label: "Recruiting agency", icon: Users, color: "text-emerald-500" },
  { id: "coaching-agency", label: "Coaching agency", icon: Award, color: "text-amber-500" },
  { id: "customer-support-agency", label: "Customer support agency", icon: Headphones, color: "text-fuchsia-500" },
  { id: "other-agency", label: "Other", icon: Grid3X3, color: "text-slate-500" },
];

const TOTAL_STEPS = 4;
const CURRENT_STEP = 2;
const PROGRESS_KEY = "create_flow_progress";

function CreateStep2Content() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const flowType = searchParams.get("type");
  const typeAgency = flowType === "agency";
  const typePaidGroup = flowType === "paid-group";
  const typeSoftware = flowType === "software";
  const typeEvents = flowType === "events";
  const typeNewsletter = flowType === "newsletter";
  const typePhysicalProducts = flowType === "physical-products";
  const typeBrickMortar = flowType === "brick-mortar";
  const list = typeAgency
    ? AGENCY_INDUSTRIES
    : typePaidGroup
      ? PAID_GROUP_INDUSTRIES
      : typeSoftware
        ? SOFTWARE_INDUSTRIES
        : typeEvents
          ? EVENTS_OPTIONS
          : typeNewsletter
            ? NEWSLETTER_INDUSTRIES
            : typePhysicalProducts
              ? PHYSICAL_PRODUCTS_OPTIONS
              : typeBrickMortar
                ? BRICK_MORTAR_OPTIONS
                : INDUSTRIES;
  const [search, setSearch] = useState("");
  const progressPercent = (CURRENT_STEP / TOTAL_STEPS) * 100;
  const [barWidth, setBarWidth] = useState(0);
  useEffect(() => {
    const stored = parseInt(typeof window !== "undefined" ? sessionStorage.getItem(PROGRESS_KEY) ?? "0" : "0", 10);
    setBarWidth(stored);
    const id = requestAnimationFrame(() => {
      requestAnimationFrame(() => setBarWidth(progressPercent));
    });
    if (typeof window !== "undefined") sessionStorage.setItem(PROGRESS_KEY, String(progressPercent));
    return () => cancelAnimationFrame(id);
  }, [progressPercent]);

  const filtered = useMemo(() => {
    if (!search.trim()) return list;
    const q = search.toLowerCase().trim();
    return list.filter(
      (i) => i.label.toLowerCase().includes(q) || i.id.toLowerCase().includes(q)
    );
  }, [search, list]);

  const backHref = "/create/step/1";
  const nextStepUrl = (industryId: string) =>
    flowType
      ? `/create/step/3?industry=${encodeURIComponent(industryId)}&type=${encodeURIComponent(flowType)}`
      : `/create/step/3?industry=${encodeURIComponent(industryId)}`;

  return (
    <div className="flex min-h-screen flex-col">
      {/* Horný pruh – rovnaký ako step 1 */}
      <header className="border-b border-border/50 bg-white py-3 px-4 md:px-6">
        <div className="mx-auto flex max-w-3xl items-center gap-3">
          <Link
            href={backHref}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-foreground hover:bg-gray-100 transition-colors"
            aria-label="Späť"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div className="flex flex-1 min-w-0">
            <div className="h-2 w-full overflow-hidden rounded-full bg-gray-200">
              <div
                className="h-full rounded-full bg-black transition-all duration-500 ease-out"
                style={{ width: `${barWidth}%` }}
                role="progressbar"
                aria-valuenow={CURRENT_STEP}
                aria-valuemin={0}
                aria-valuemax={TOTAL_STEPS}
              />
            </div>
          </div>
        </div>
      </header>

      <main className="flex flex-1 flex-col items-center px-4 pt-8 pb-10 md:pt-12 md:pb-16">
        <div className="w-full max-w-3xl">
          <h1 className="text-center font-heading text-3xl font-bold leading-tight text-foreground md:text-4xl">
            Which industry best describes your offer?
          </h1>

          {/* Search bar */}
          <div className="relative mt-8">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-border/60 bg-white py-2.5 pl-10 pr-4 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/40"
              aria-label="Vyhľadať odvetvie"
            />
          </div>

          {/* Mriežka odvetví – bez vnútornej scrollovacej paličky */}
          <div className="mt-6">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4">
              {filtered.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => router.push(nextStepUrl(opt.id))}
                  className={cn(
                    "flex min-h-[120px] flex-col items-center justify-center gap-3 rounded-xl border border-border/60 bg-white p-4 text-center shadow-sm transition-all md:min-h-[130px]",
                    "hover:border-primary/40 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-primary/20 focus:ring-offset-2"
                  )}
                >
                  <span className={cn("flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100 md:h-11 md:w-11", opt.color)}>
                    <opt.icon className="h-5 w-5 md:h-6 md:w-6" strokeWidth={2} />
                  </span>
                  <span className="text-sm font-medium text-foreground leading-tight">{opt.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function CreateStep2Page() {
  return (
    <Suspense fallback={null}>
      <CreateStep2Content />
    </Suspense>
  );
}
