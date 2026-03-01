"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  GraduationCap,
  Briefcase,
  CheckCircle,
  Monitor,
  Calendar,
  Mail,
  ShoppingBag,
  Paintbrush,
} from "lucide-react";
import { cn } from "@/lib/utils";

const OPTIONS = [
  { id: "coaching", label: "Coaching and courses", icon: GraduationCap, color: "text-amber-600" },
  { id: "agency", label: "Agency services", icon: Briefcase, color: "text-fuchsia-600" },
  { id: "paid-group", label: "Paid group", icon: CheckCircle, color: "text-emerald-600" },
  { id: "software", label: "Software", icon: Monitor, color: "text-slate-600" },
  { id: "events", label: "Events", icon: Calendar, color: "text-amber-600" },
  { id: "newsletter", label: "Newsletter", icon: Mail, color: "text-pink-600" },
  { id: "physical", label: "Physical products", icon: ShoppingBag, color: "text-emerald-600" },
  { id: "brick-mortar", label: "Brick and mortar", icon: Paintbrush, color: "text-blue-600" },
];

const TOTAL_STEPS = 4;
const CURRENT_STEP = 1;
const PROGRESS_KEY = "create_flow_progress";

export default function CreateStep1Page() {
  const router = useRouter();
  const progressPercent = (CURRENT_STEP / TOTAL_STEPS) * 100;
  const [barWidth, setBarWidth] = useState(0);
  useEffect(() => {
    const stored = parseInt(typeof window !== "undefined" ? sessionStorage.getItem(PROGRESS_KEY) ?? "0" : "0", 10);
    setBarWidth(stored);
    const id = requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setBarWidth(progressPercent);
      });
    });
    if (typeof window !== "undefined") sessionStorage.setItem(PROGRESS_KEY, String(progressPercent));
    return () => cancelAnimationFrame(id);
  }, [progressPercent]);

  return (
    <div className="flex min-h-screen flex-col">
      {/* Horný pruh: šípka + progress v rovnakej šírke ako mriežka kariet (max-w-3xl) */}
      <header className="border-b border-border/50 bg-white py-3 px-4 md:px-6">
        <div className="mx-auto flex max-w-3xl items-center gap-3">
          <Link
            href="/dashboard/create"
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

      {/* Hlavný obsah – hore, nie v strede */}
      <main className="flex flex-1 flex-col items-center px-4 pt-8 pb-10 md:pt-12 md:pb-16">
        <div className="w-full max-w-3xl">
          <h1 className="text-center font-heading text-3xl font-bold leading-tight text-foreground md:text-4xl">
            Which model best describes your offer?
          </h1>

          <div className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4">
            {OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  if (opt.id === "coaching") {
                    router.push("/create/step/2");
                  } else if (opt.id === "agency") {
                    router.push("/create/step/2?type=agency");
                  } else if (opt.id === "paid-group") {
                    router.push("/create/step/2?type=paid-group");
                  } else if (opt.id === "software") {
                    router.push("/create/step/2?type=software");
                  } else if (opt.id === "events") {
                    router.push("/create/step/2?type=events");
                  } else if (opt.id === "newsletter") {
                    router.push("/create/step/2?type=newsletter");
                  } else if (opt.id === "physical") {
                    router.push("/create/step/2?type=physical-products");
                  } else if (opt.id === "brick-mortar") {
                    router.push("/create/step/2?type=brick-mortar");
                  } else {
                    router.push("/products/new");
                  }
                }}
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
      </main>
    </div>
  );
}
