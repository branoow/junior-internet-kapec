"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { ArrowLeft, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

const TOTAL_STEPS = 4;
const CURRENT_STEP = 4;
const PROGRESS_KEY = "create_flow_progress";

function CreateStep4Content() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const createWithUserId = useMutation(api.products.createWithUserId);
  const industry = searchParams.get("industry") ?? "";
  const flowType = searchParams.get("type");
  const step3Href = `/create/step/3${industry ? `?industry=${encodeURIComponent(industry)}` : ""}${flowType ? (industry ? "&" : "?") + "type=" + encodeURIComponent(flowType) : ""}`;
  const [businessName, setBusinessName] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState("");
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

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-border/50 bg-white py-3 px-4 md:px-6">
        <div className="mx-auto flex max-w-3xl items-center gap-3">
          <Link
            href={step3Href}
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

      {/* Rovnaká výška nadpisu ako na step 1, 2, 3 */}
      <main className="flex flex-1 flex-col items-center px-4 pt-8 pb-10 md:pt-12 md:pb-16">
        <div className="w-full max-w-md">
          <h1 className="text-center font-heading text-3xl font-bold leading-tight text-foreground md:text-4xl">
            Name your business
          </h1>
          <p className="mt-3 text-center text-sm text-muted-foreground">
            This can be changed later
          </p>

          <div className="mt-8">
            <input
              type="text"
              placeholder="Enter business name"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              className="w-full rounded-xl border border-border/60 bg-white py-3 px-4 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/40"
              aria-label="Názov podniku"
            />
          </div>

          {error && (
            <p className="mt-2 text-sm text-red-600">{error}</p>
          )}
          <Button
            className="mt-6 w-full rounded-xl bg-[#1a1a1a] py-3 text-base font-medium text-white hover:bg-[#1a1a1a]/90 disabled:opacity-50 disabled:pointer-events-none"
            disabled={!businessName.trim() || isCreating}
            onClick={async () => {
              if (!businessName.trim()) return;
              let userId: Id<"users"> | null = null;
              try {
                const raw = localStorage.getItem("flodly_user");
                if (raw) {
                  const u = JSON.parse(raw) as { id?: string };
                  if (u?.id) userId = u.id as Id<"users">;
                }
              } catch {}
              if (!userId) {
                setError("Musíte byť prihlásený.");
                return;
              }
              setError("");
              setIsCreating(true);
              try {
                const productId = await createWithUserId({
                  userId,
                  title: businessName.trim(),
                  type: "COURSE",
                  category: industry || "",
                  description: "",
                });
                router.push(`/dashboard/store/${productId}`);
              } catch (err: unknown) {
                setError(err instanceof Error ? err.message : "Vytvorenie zlyhalo.");
              } finally {
                setIsCreating(false);
              }
            }}
          >
            {isCreating ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Vytváram…
              </>
            ) : (
              "Create a business"
            )}
          </Button>
        </div>
      </main>
    </div>
  );
}

export default function CreateStep4Page() {
  return (
    <Suspense fallback={null}>
      <CreateStep4Content />
    </Suspense>
  );
}
