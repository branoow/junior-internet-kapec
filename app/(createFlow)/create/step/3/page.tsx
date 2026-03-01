"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CountrySelect } from "@/components/ui/country-select";

const TOTAL_STEPS = 4;
const CURRENT_STEP = 3;
const PROGRESS_KEY = "create_flow_progress";

function CreateStep3Content() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const industry = searchParams.get("industry") ?? "";
  const flowType = searchParams.get("type");
  const step2Href = flowType ? `/create/step/2?type=${encodeURIComponent(flowType)}` : "/create/step/2";
  const [country, setCountry] = useState("United States");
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

  const step4Href = `/create/step/4${industry ? `?industry=${encodeURIComponent(industry)}` : ""}${flowType ? (industry ? "&" : "?") + "type=" + encodeURIComponent(flowType) : ""}`;

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-border/50 bg-white py-3 px-4 md:px-6">
        <div className="mx-auto flex max-w-3xl items-center gap-3">
          <Link
            href={step2Href}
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
        <div className="w-full max-w-md">
          <h1 className="text-center font-heading text-3xl font-bold leading-tight text-foreground md:text-4xl">
            What country are you in?
          </h1>
          <p className="mt-3 text-center text-sm text-muted-foreground">
            Select the country where you or your business is located
          </p>

          <div className="mt-8">
            <CountrySelect
              value={country}
              onValueChange={setCountry}
              placeholder="Select country"
              triggerClassName="rounded-xl py-3 text-base"
            />
          </div>

          <Button
            className="mt-6 w-full rounded-xl bg-[#1a1a1a] py-3 text-base font-medium text-white hover:bg-[#1a1a1a]/90"
            onClick={() => router.push(step4Href)}
          >
            Continue
          </Button>
        </div>
      </main>
    </div>
  );
}

export default function CreateStep3Page() {
  return (
    <Suspense fallback={null}>
      <CreateStep3Content />
    </Suspense>
  );
}
