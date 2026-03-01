"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import Link from "next/link";
import { useRouter, useParams } from "next/navigation";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { ArrowLeft, ChevronLeft, ChevronRight, Clock, Share2, X } from "lucide-react";
import { useTheme } from "@/components/theme-provider";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

// Časové sloty každých 30 min (12:00 am … 11:30 pm)
const TIME_SLOTS: string[] = (() => {
  const out: string[] = [];
  for (let h = 0; h < 24; h++) {
    for (let m = 0; m < 60; m += 30) {
      const hour12 = h % 12 || 12;
      const ampm = h < 12 ? "am" : "pm";
      out.push(
        `${String(hour12).padStart(2, "0")}:${String(m).padStart(2, "0")} ${ampm}`
      );
    }
  }
  return out;
})();

function getSuggestedTime(): string {
  const now = new Date();
  const minutes = now.getHours() * 60 + now.getMinutes();
  const nextSlot = Math.ceil((minutes + 1) / 30) * 30; // ďalší 30-min slot
  if (nextSlot >= 24 * 60) return TIME_SLOTS[0]; // zajtra 12:00 am
  const h = Math.floor(nextSlot / 60);
  const m = nextSlot % 60;
  const hour12 = h % 12 || 12;
  const ampm = h < 12 ? "am" : "pm";
  return `${String(hour12).padStart(2, "0")}:${String(m).padStart(2, "0")} ${ampm}`;
}

function formatDateDisplay(d: Date): string {
  return d.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

type CalendarDay = { date: Date; isCurrentMonth: boolean; isToday: boolean };

function getCalendarDays(viewMonth: Date): CalendarDay[] {
  const year = viewMonth.getFullYear();
  const month = viewMonth.getMonth();
  const first = new Date(year, month, 1);
  const last = new Date(year, month + 1, 0);
  // Pondelok = prvý deň týždňa (getDay() 1)
  let start = new Date(first);
  const startDay = start.getDay();
  const diff = startDay === 0 ? -6 : 1 - startDay;
  start.setDate(first.getDate() + diff);
  const days: CalendarDay[] = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  for (let i = 0; i < 42; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    const dNorm = new Date(d);
    dNorm.setHours(0, 0, 0, 0);
    days.push({
      date: d,
      isCurrentMonth: d.getMonth() === month,
      isToday: dNorm.getTime() === today.getTime(),
    });
  }
  return days;
}

const WEEKDAYS = ["MO", "TU", "WE", "TH", "FR", "SA", "SU"];

export default function PreviewPage() {
  const router = useRouter();
  const params = useParams();
  const storeId = params?.storeId as string;
  const { effectiveTheme } = useTheme();
  const isDark = effectiveTheme === "dark";

  const [userId, setUserId] = useState<Id<"users"> | null>(null);
  const [selectedPollIndex, setSelectedPollIndex] = useState<number | null>(null);
  const lastNonEmptyDescription = useRef<string>("");

  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [scheduleDate, setScheduleDate] = useState<Date>(() => new Date());
  const [scheduleTime, setScheduleTime] = useState<string>(getSuggestedTime);
  const [calendarMonth, setCalendarMonth] = useState<Date>(() => new Date());
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [timeListOpen, setTimeListOpen] = useState(false);
  const timeListRef = useRef<HTMLDivElement>(null);

  const calendarDays = useMemo(() => getCalendarDays(calendarMonth), [calendarMonth]);
  const createFromProduct = useMutation(api.posts.createFromProduct);

  const openSchedule = () => {
    const now = new Date();
    setScheduleDate(new Date(now.getFullYear(), now.getMonth(), now.getDate()));
    setScheduleTime(getSuggestedTime());
    setCalendarMonth(new Date(now.getFullYear(), now.getMonth(), 1));
    setCalendarOpen(false);
    setTimeListOpen(false);
    setScheduleOpen(true);
  };

  useEffect(() => {
    if (!timeListOpen || !timeListRef.current) return;
    const idx = TIME_SLOTS.indexOf(scheduleTime);
    if (idx >= 0) {
      const el = timeListRef.current.querySelector(`[data-time-index="${idx}"]`);
      el?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }
  }, [timeListOpen, scheduleTime]);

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

  if (product?.description?.trim()) {
    lastNonEmptyDescription.current = product.description;
  }
  const displayDescription = (product?.description?.trim() || lastNonEmptyDescription.current) || "";
  const pollOptionsRaw = (product as { poll?: string[] }).poll ?? [];
  const pollOptions = pollOptionsRaw.filter(Boolean);
  const showPoll = pollOptions.length >= 2;

  useEffect(() => {
    if (product === null && storeId) router.replace("/dashboard");
    if (product && userId && product.userId !== userId) router.replace("/dashboard");
  }, [product, userId, storeId, router]);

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
          href={storeId ? `/dashboard/store/${storeId}/options` : "/dashboard"}
          className={cn(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors",
            isDark ? "text-white hover:bg-white/10" : "text-foreground hover:bg-gray-100"
          )}
          aria-label="Späť"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <h1 className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-lg font-semibold">
          Preview
        </h1>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={openSchedule}
            className={cn(
              "flex h-10 w-10 items-center justify-center rounded-full transition-colors",
              isDark ? "text-white hover:bg-white/10" : "text-foreground hover:bg-gray-100"
            )}
            aria-label="Naplánovať príspevok"
          >
            <Clock className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={async () => {
              if (!userId || !storeId) return;
              try {
                await createFromProduct({ userId, productId: storeId as Id<"products"> });
                router.push("/dashboard/profile");
              } catch (e) {
                console.error("Share failed", e);
              }
            }}
            className="rounded-lg px-4 py-2 text-sm font-medium bg-black text-white hover:bg-black/90 transition-colors"
          >
            Share
          </button>
        </div>
      </header>

      <Dialog open={scheduleOpen} onOpenChange={setScheduleOpen}>
        <DialogContent
          className={cn(
            "max-w-lg border border-border bg-white text-foreground p-6 rounded-xl shadow-xl",
            "[&>button:last-of-type]:hidden"
          )}
        >
          <button
            type="button"
            onClick={() => setScheduleOpen(false)}
            className="absolute left-4 top-4 z-10 rounded-sm text-foreground opacity-70 hover:opacity-100 transition-opacity"
            aria-label="Zavrieť"
          >
            <X className="h-4 w-4" />
          </button>
          <DialogHeader className="text-center pt-2 sm:text-center">
            <DialogTitle className="text-lg font-bold text-foreground">Schedule post</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {/* Pole pre dátum – klik zobrazí kalendár */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setTimeListOpen(false);
                  setCalendarOpen((prev) => !prev);
                }}
                className="w-full rounded-lg bg-muted/60 hover:bg-muted border border-border px-4 py-3 text-left text-sm text-foreground"
              >
                {formatDateDisplay(scheduleDate)}
              </button>
              {calendarOpen && (
                <div className="mt-2 w-max max-w-[260px] rounded-lg border border-border bg-white p-2 shadow-lg">
                  <div className="flex items-center justify-between mb-1 px-0.5">
                    <button
                      type="button"
                      onClick={() =>
                        setCalendarMonth(
                          new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() - 1)
                        )
                      }
                      className="p-0.5 rounded hover:bg-muted text-foreground"
                      aria-label="Predchádzajúci mesiac"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                    </button>
                    <span className="text-xs font-medium text-foreground">
                      {calendarMonth.toLocaleDateString("en-US", { month: "long" })}{" "}
                      {calendarMonth.getFullYear()}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setCalendarMonth(
                          new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1)
                        )
                      }
                      className="p-0.5 rounded hover:bg-muted text-foreground"
                      aria-label="Ďalší mesiac"
                    >
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="grid grid-cols-7 gap-px text-center">
                    {WEEKDAYS.map((d) => (
                      <span key={d} className="text-[10px] text-muted-foreground py-0.5 leading-tight">
                        {d}
                      </span>
                    ))}
                    {calendarDays.map((day, i) => {
                      const isSelected =
                        scheduleDate.getDate() === day.date.getDate() &&
                        scheduleDate.getMonth() === day.date.getMonth() &&
                        scheduleDate.getFullYear() === day.date.getFullYear();
                      return (
                        <button
                          key={i}
                          type="button"
                          onClick={() =>
                            setScheduleDate(
                              new Date(
                                day.date.getFullYear(),
                                day.date.getMonth(),
                                day.date.getDate()
                              )
                            )
                          }
                          className={cn(
                            "w-7 h-7 rounded-full text-xs flex items-center justify-center min-w-0",
                            !day.isCurrentMonth && "text-muted-foreground",
                            isSelected && "bg-violet-500 text-white",
                            day.isCurrentMonth && !isSelected && "hover:bg-muted text-foreground"
                          )}
                        >
                          {day.date.getDate()}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Pole pre čas – klik zobrazí scrollovateľný zoznam */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setCalendarOpen(false);
                  setTimeListOpen((prev) => !prev);
                }}
                className="w-full rounded-lg bg-muted/60 hover:bg-muted border border-border px-4 py-3 text-left text-sm text-foreground"
              >
                {scheduleTime}
              </button>
              {timeListOpen && (
                <div
                  ref={timeListRef}
                  className="mt-2 w-full max-w-[260px] rounded-lg border border-border bg-white overflow-y-auto max-h-[180px] py-0.5 shadow-lg"
                >
                  {TIME_SLOTS.map((t, idx) => {
                    const isSelected = scheduleTime === t;
                    return (
                      <button
                        key={t}
                        type="button"
                        data-time-index={idx}
                        onClick={() => {
                          setScheduleTime(t);
                          setTimeListOpen(false);
                        }}
                        className={cn(
                          "w-full text-left px-3 py-1.5 text-xs rounded",
                          isSelected
                            ? "font-bold bg-violet-500/15 text-violet-700 dark:text-violet-300"
                            : "text-foreground hover:bg-muted"
                        )}
                      >
                        {t}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setScheduleOpen(false)}
              className="w-full rounded-lg bg-black text-white font-medium py-2.5 hover:bg-black/90 transition-colors"
            >
              Save
            </button>
          </div>
        </DialogContent>
      </Dialog>

      <main className="mx-auto max-w-3xl px-4 py-6 md:px-6">
        {product.thumbnail && (
          <div className="relative w-full overflow-hidden rounded-xl bg-muted/30 mb-6">
            <img
              src={product.thumbnail}
              alt=""
              className="w-full h-auto max-h-[70vh] object-contain"
              unoptimized
            />
          </div>
        )}
        <h2 className="text-xl font-bold md:text-2xl">
          {(product as { postTitle?: string }).postTitle?.trim() || product.title?.trim() || "(Bez názvu)"}
        </h2>
        <div
          className={cn(
            "mt-3 text-base leading-relaxed content-editable-body",
            isDark ? "text-gray-300" : "text-muted-foreground"
          )}
          dangerouslySetInnerHTML={{
            __html: displayDescription || "<p class=\"opacity-60\">Žiadny obsah.</p>",
          }}
        />
        {showPoll && (
          <div className="mt-4 space-y-2">
            {pollOptions.map((option, index) => {
              const isSelected = selectedPollIndex === index;
              const percent = selectedPollIndex === null ? 0 : isSelected ? 100 : 0;
              return (
                <button
                  key={index}
                  type="button"
                  onClick={() => setSelectedPollIndex(index)}
                  className={cn(
                    "flex w-full items-center justify-between rounded-xl border py-3 px-4 text-left transition-colors",
                    isDark
                      ? "border-gray-600 hover:border-gray-500"
                      : "border-border hover:border-gray-400",
                    isSelected
                      ? isDark
                        ? "bg-violet-500/20 border-violet-500/50"
                        : "bg-violet-500/10 border-violet-500/50"
                      : isDark
                        ? "bg-gray-800/60"
                        : "bg-muted/40"
                  )}
                >
                  <span
                    className={cn(
                      "font-medium",
                      isSelected ? "text-violet-400" : isDark ? "text-white" : "text-foreground"
                    )}
                  >
                    {option}
                  </span>
                  <span className={cn("text-sm tabular-nums", isDark ? "text-gray-400" : "text-muted-foreground")}>
                    {percent}%
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
