"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Loader2, Search, Sparkles, UserPlus, Newspaper, Image as ImageIcon, BarChart3, Calendar, X, Repeat2, Heart, Bookmark, Share, MoreHorizontal, Trash2, Pencil, Pin, MessageCircle, BarChart2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { useLanguage } from "@/contexts/LanguageContext";

const MAX_POST_LENGTH = 280;
const MAX_POLL_CHOICES = 4;
const POLL_CHOICE_MAX_LEN = 25;
const MAX_MEDIA = 4;

type PollChoiceState = { text: string; storageId?: string; previewUrl?: string };
const INIT_POLL_CHOICES: PollChoiceState[] = [{ text: "" }, { text: "" }];

function getInitials(name: string | null | undefined): string {
  if (!name?.trim()) return "?";
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .substring(0, 2);
}

/** Relatívny čas ako na X: "5m", "6h", "2d", "Mar 15" (ak starší než ~rok). */
/** Relatívny čas ako na X: "5m", "6h", "2d", "Mar 15" (ak starší než ~rok). */
function getRelativeTime(createdAt: number, language: string, t: (key: string, params?: any) => string): string {
  const now = Date.now();
  const diffMs = now - createdAt;
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHour = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHour / 24);
  if (diffSec < 60) return t("time.now");
  if (diffMin < 60) return `${diffMin}${t("time.m")}`;
  if (diffHour < 24) return `${diffHour}${t("time.h")}`;
  if (diffDay < 7) return `${diffDay}${t("time.d")}`;
  return new Date(createdAt).toLocaleDateString(language === "sk" ? "sk-SK" : "en-US", { month: "short", day: "numeric" });
}

interface User {
  id: string;
  email: string;
  name: string;
}

export default function DashboardPage() {
  const router = useRouter();
  const { t, language } = useLanguage();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [postContent, setPostContent] = useState("");
  const [isPosting, setIsPosting] = useState(false);
  const [, setTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 60_000);
    return () => clearInterval(id);
  }, []);
  const [mediaStorageIds, setMediaStorageIds] = useState<string[]>([]);
  const [mediaPreviewUrls, setMediaPreviewUrls] = useState<string[]>([]);
  const [showPoll, setShowPoll] = useState(false);
  const [pollChoices, setPollChoices] = useState<PollChoiceState[]>(INIT_POLL_CHOICES);
  const [pollDays, setPollDays] = useState(1);
  const [pollHours, setPollHours] = useState(0);
  const [pollMinutes, setPollMinutes] = useState(0);
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [scheduleMonth, setScheduleMonth] = useState(() => new Date().getMonth() + 1);
  const [scheduleDay, setScheduleDay] = useState(() => new Date().getDate());
  const [scheduleYear, setScheduleYear] = useState(() => new Date().getFullYear());
  const [scheduleHour, setScheduleHour] = useState(18);
  const [scheduleMinute, setScheduleMinute] = useState(0);
  const [scheduledAt, setScheduledAt] = useState<number | null>(null);
  const [uploadingForChoiceIndex, setUploadingForChoiceIndex] = useState<number | null>(null);
  const [deleteConfirmPostId, setDeleteConfirmPostId] = useState<Id<"posts"> | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const pollChoiceImageInputRef = useRef<HTMLInputElement>(null);

  const createPost = useMutation(api.posts.create);
  const removePost = useMutation(api.posts.remove);
  const generateUploadUrl = useMutation(api.files.generateUploadUrl);
  const posts = useQuery(api.posts.listForFeed);
  const currentUserProfile = useQuery(
    api.simpleAuth.getUserById,
    user?.id ? { userId: user.id as Id<"users"> } : "skip"
  );

  useEffect(() => {
    const storedUser = localStorage.getItem("flodly_user");
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch {
        localStorage.removeItem("flodly_user");
        router.push("/login");
      }
    } else {
      router.push("/login");
    }
    setIsLoading(false);
  }, [router]);

  const handlePost = async () => {
    if (!user?.id || !postContent.trim()) return;
    const validChoices = showPoll ? pollChoices.filter((c) => c.text.trim()).map((c) => ({ text: c.text.trim(), imageStorageId: c.storageId })) : [];
    if (showPoll && validChoices.length < 2) return;
    setIsPosting(true);
    try {
      await createPost({
        userId: user.id as Id<"users">,
        content: postContent.trim(),
        mediaUrls: mediaStorageIds.length ? mediaStorageIds : undefined,
        poll: showPoll
          ? {
            choices: validChoices,
            durationDays: pollDays,
            durationHours: pollHours,
            durationMinutes: pollMinutes,
          }
          : undefined,
        scheduledAt: scheduledAt ?? undefined,
      });
      setPostContent("");
      setMediaStorageIds([]);
      mediaPreviewUrls.forEach((url) => URL.revokeObjectURL(url));
      setMediaPreviewUrls([]);
      setShowPoll(false);
      pollChoices.forEach((c) => c.previewUrl && URL.revokeObjectURL(c.previewUrl));
      setPollChoices(INIT_POLL_CHOICES.map(() => ({ text: "" })));
      setPollDays(1);
      setPollHours(0);
      setPollMinutes(0);
      setScheduledAt(null);
    } catch (e) {
      console.error("Failed to post", e);
    } finally {
      setIsPosting(false);
    }
  };

  const handleImageSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files?.length || mediaStorageIds.length >= MAX_MEDIA) return;
    for (let i = 0; i < Math.min(files.length, MAX_MEDIA - mediaStorageIds.length); i++) {
      const file = files[i];
      if (!file.type.startsWith("image/")) continue;
      try {
        const uploadUrl = await generateUploadUrl();
        const res = await fetch(uploadUrl, { method: "POST", body: file, headers: { "Content-Type": file.type } });
        if (!res.ok) {
          console.error("Upload failed", res.status, await res.text());
          continue;
        }
        const data = await res.json();
        const storageId = data?.storageId ?? data?.storage_id;
        if (storageId && typeof storageId === "string") {
          setMediaStorageIds((prev) => [...prev, storageId]);
          setMediaPreviewUrls((prev) => [...prev, URL.createObjectURL(file)]);
        }
      } catch (err) {
        console.error("Upload failed", err);
      }
    }
    e.target.value = "";
  };

  const removeMedia = (index: number) => {
    setMediaStorageIds((prev) => prev.filter((_, i) => i !== index));
    URL.revokeObjectURL(mediaPreviewUrls[index]);
    setMediaPreviewUrls((prev) => prev.filter((_, i) => i !== index));
  };

  const addPollChoice = () => {
    if (pollChoices.length < MAX_POLL_CHOICES) setPollChoices((prev) => [...prev, { text: "" }]);
  };

  const setPollChoiceText = (index: number, value: string) => {
    if (value.length > POLL_CHOICE_MAX_LEN) return;
    setPollChoices((prev) => prev.map((c, i) => (i === index ? { ...c, text: value } : c)));
  };

  const triggerPollChoiceImage = (index: number) => {
    setUploadingForChoiceIndex(index);
    pollChoiceImageInputRef.current?.click();
  };

  const handlePollChoiceImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const idx = uploadingForChoiceIndex;
    if (!file?.type.startsWith("image/") || idx == null) return;
    try {
      const url = await generateUploadUrl();
      const res = await fetch(url, { method: "POST", body: file, headers: { "Content-Type": file.type } });
      const { storageId } = await res.json();
      if (storageId) {
        setPollChoices((prev) =>
          prev.map((c, i) => {
            if (i !== idx) return c;
            if (c.previewUrl) URL.revokeObjectURL(c.previewUrl);
            return { ...c, storageId, previewUrl: URL.createObjectURL(file) };
          })
        );
      }
    } catch (err) {
      console.error("Poll image upload failed", err);
    }
    setUploadingForChoiceIndex(null);
    e.target.value = "";
  };

  const removePollChoiceImage = (index: number) => {
    setPollChoices((prev) =>
      prev.map((c, i) => {
        if (i !== index) return c;
        if (c.previewUrl) URL.revokeObjectURL(c.previewUrl);
        const { previewUrl: _, storageId: __, ...rest } = c;
        return rest;
      })
    );
  };

  const buildScheduledAt = () =>
    new Date(scheduleYear, scheduleMonth - 1, scheduleDay, scheduleHour, scheduleMinute).getTime();

  const confirmSchedule = () => {
    const ts = buildScheduledAt();
    if (ts > Date.now()) {
      setScheduledAt(ts);
      setScheduleOpen(false);
    }
  };

  const scheduleSummary = () => {
    const d = new Date(scheduleYear, scheduleMonth - 1, scheduleDay, scheduleHour, scheduleMinute);
    return d.toLocaleString(language === "sk" ? "sk-SK" : "en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" });
  };

  const canPost =
    postContent.trim().length > 0 &&
    postContent.length <= MAX_POST_LENGTH &&
    (!showPoll || pollChoices.filter((c) => c.text.trim()).length >= 2);

  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!user) return null;

  // Iniciály a avatar z Convexu (aktuálny profil), fallback na localStorage
  const displayName = currentUserProfile?.name ?? user.name;
  const initials = getInitials(displayName);
  const avatarUrl = currentUserProfile?.avatarUrl;

  return (
    <div className="min-h-full flex w-full justify-center lg:justify-start">
      {/* Ľavý spacer – max. polovica voľného miesta, stredný panel viac vľavo */}
      <div className="flex-1 min-w-0 max-w-[calc((100%-950px)/2)] hidden lg:block" aria-hidden />
      {/* Stred: Feed presne v strede */}
      <main className="w-[600px] max-w-[600px] shrink-0 border-x border-border/40">
        {/* Tabs only: For you / Following */}
        <Tabs defaultValue="for-you" className="w-full">
          <TabsList className="w-full justify-start rounded-none border-b border-border/40 bg-transparent h-14 px-0">
            <TabsTrigger
              value="for-you"
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-foreground data-[state=active]:bg-transparent data-[state=active]:shadow-none font-medium text-muted-foreground data-[state=active]:text-foreground flex-1 py-4"
            >
              {t("home.forYou")}
            </TabsTrigger>
            <TabsTrigger
              value="following"
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-foreground data-[state=active]:bg-transparent data-[state=active]:shadow-none font-medium text-muted-foreground data-[state=active]:text-foreground flex-1 py-4"
            >
              {t("home.following")}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="for-you" className="mt-0">
            {/* Compose: textarea + obrázok, poll, naplánovanie */}
            <div className="flex gap-3 p-4 border-b border-border/40">
              <Avatar className="h-10 w-10 shrink-0 border border-border/40">
                {avatarUrl ? (
                  <AvatarImage src={avatarUrl} alt="" className="object-cover" />
                ) : null}
                <AvatarFallback className="bg-[#1a1a1a] text-white text-sm font-heading">{initials}</AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <Textarea
                  placeholder={showPoll ? t("home.askQuestion") : t("home.whatHappening")}
                  value={postContent}
                  onChange={(e) => setPostContent(e.target.value)}
                  className="min-h-[100px] resize-none border-0 bg-transparent px-0 py-2 text-base placeholder:text-muted-foreground focus-visible:ring-0 focus-visible:ring-offset-0"
                  maxLength={MAX_POST_LENGTH}
                />

                {/* Náhľad obrázkov */}
                {mediaPreviewUrls.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {mediaPreviewUrls.map((url, i) => (
                      <div key={i} className="relative inline-block">
                        <img src={url} alt="" className="h-20 w-20 rounded-lg object-cover border border-border/40" />
                        <button
                          type="button"
                          onClick={() => removeMedia(i)}
                          className="absolute -right-1 -top-1 rounded-full bg-black/70 p-0.5 text-white hover:bg-black"
                          aria-label="Odstrániť"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Poll: voľby (s obrázkom) a trvanie – biele nepriehľadné pozadie */}
                {showPoll && (
                  <div className="mt-3 rounded-2xl border border-border/40 bg-white p-3 space-y-3 shadow-sm">
                    <input
                      ref={pollChoiceImageInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handlePollChoiceImage}
                    />
                    {pollChoices.map((choice, i) => (
                      <div key={i} className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => triggerPollChoiceImage(i)}
                          className="h-10 w-10 shrink-0 rounded-lg border border-dashed border-border/40 flex items-center justify-center bg-muted/30 hover:bg-muted/50 transition-colors overflow-hidden"
                          title="Pridať obrázok k voľbe"
                        >
                          {choice.previewUrl ? (
                            <img src={choice.previewUrl} alt="" className="h-full w-full object-cover" />
                          ) : (
                            <ImageIcon className="h-5 w-5 text-muted-foreground" />
                          )}
                        </button>
                        {choice.previewUrl && (
                          <button type="button" onClick={() => removePollChoiceImage(i)} className="shrink-0 text-muted-foreground hover:text-destructive" aria-label="Odstrániť obrázok">
                            <X className="h-4 w-4" />
                          </button>
                        )}
                        <input
                          type="text"
                          placeholder={`Choice ${i + 1}`}
                          value={choice.text}
                          onChange={(e) => setPollChoiceText(i, e.target.value)}
                          className="flex-1 rounded-lg border border-border/40 bg-white px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
                          maxLength={POLL_CHOICE_MAX_LEN}
                        />
                        <span className="text-muted-foreground text-xs w-10">{choice.text.length}/{POLL_CHOICE_MAX_LEN}</span>
                      </div>
                    ))}
                    {pollChoices.length < MAX_POLL_CHOICES && (
                      <button type="button" onClick={addPollChoice} className="flex items-center gap-1 text-sm text-primary hover:underline">
                        <span className="text-lg">+</span> {t("home.addChoice")}
                      </button>
                    )}
                    <div className="pt-1">
                      <span className="text-muted-foreground text-sm">{t("home.pollLength")}</span>
                      <div className="mt-1 flex flex-wrap gap-2">
                        <select value={pollDays} onChange={(e) => setPollDays(Number(e.target.value))} className="rounded-lg border border-border/40 bg-white px-2 py-1.5 text-sm text-foreground">
                          {[0, 1, 2, 3, 4, 5, 6, 7].map((d) => (
                            <option key={d} value={d}>{d} {d === 1 ? "day" : "days"}</option>
                          ))}
                        </select>
                        <select value={pollHours} onChange={(e) => setPollHours(Number(e.target.value))} className="rounded-lg border border-border/40 bg-white px-2 py-1.5 text-sm text-foreground">
                          {Array.from({ length: 24 }, (_, i) => (
                            <option key={i} value={i}>{i} {i === 1 ? "hour" : "hours"}</option>
                          ))}
                        </select>
                        <select value={pollMinutes} onChange={(e) => setPollMinutes(Number(e.target.value))} className="rounded-lg border border-border/40 bg-white px-2 py-1.5 text-sm text-foreground">
                          {Array.from({ length: 60 }, (_, m) => (
                            <option key={m} value={m}>{m} min</option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <button type="button" onClick={() => { setShowPoll(false); pollChoices.forEach((c) => c.previewUrl && URL.revokeObjectURL(c.previewUrl)); setPollChoices(INIT_POLL_CHOICES.map(() => ({ text: "" }))); }} className="text-sm text-destructive hover:underline">
                      {t("home.removePoll")}
                    </button>
                  </div>
                )}

                <div className="flex items-center justify-between mt-2">
                  <div className="flex items-center gap-1 text-muted-foreground">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      onChange={handleImageSelect}
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={mediaStorageIds.length >= MAX_MEDIA}
                      className="p-2 rounded-full hover:bg-gray-100 transition-colors disabled:opacity-50"
                      title="Obrázok"
                    >
                      <ImageIcon className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (showPoll) setPollChoices(INIT_POLL_CHOICES.map(() => ({ text: "" })));
                        setShowPoll((p) => !p);
                      }}
                      className={`p-2 rounded-full hover:bg-gray-100 transition-colors ${showPoll ? "text-primary" : ""}`}
                      title="Poll"
                    >
                      <BarChart3 className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setScheduleOpen(true)}
                      className={`p-2 rounded-full hover:bg-gray-100 transition-colors ${scheduledAt ? "text-primary" : ""}`}
                      title="Naplánovať post"
                    >
                      <Calendar className="h-5 w-5" />
                    </button>
                  </div>
                  <div className="flex items-center gap-2">
                    {scheduledAt && (
                      <span className="text-muted-foreground text-xs">
                        {new Date(scheduledAt).toLocaleString(language === "sk" ? "sk-SK" : "en-US", { dateStyle: "short", timeStyle: "short" })}
                      </span>
                    )}
                    {postContent.length > 0 && (
                      <span className={postContent.length > MAX_POST_LENGTH ? "text-destructive" : "text-muted-foreground text-sm"}>
                        {postContent.length}/{MAX_POST_LENGTH}
                      </span>
                    )}
                    <Button
                      size="sm"
                      className="rounded-full font-medium"
                      disabled={!canPost || isPosting}
                      onClick={handlePost}
                    >
                      {isPosting ? <Loader2 className="h-4 w-4 animate-spin" /> : t("home.post")}
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            {/* Schedule dialog – dropdowny ako na X */}
            <Dialog
              open={scheduleOpen}
              onOpenChange={(open) => {
                setScheduleOpen(open);
                if (open && scheduledAt) {
                  const d = new Date(scheduledAt);
                  setScheduleMonth(d.getMonth() + 1);
                  setScheduleDay(d.getDate());
                  setScheduleYear(d.getFullYear());
                  setScheduleHour(d.getHours());
                  setScheduleMinute(d.getMinutes());
                }
              }}
            >
              <DialogContent className="sm:max-w-md bg-white">
                <DialogHeader>
                  <DialogTitle>{t("home.schedule")}</DialogTitle>
                  <DialogDescription>
                    {t("home.scheduleDesc")}
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-2">
                  <p className="text-sm text-muted-foreground flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    {t("home.willSendOn")} {scheduleSummary()}
                  </p>
                  <div>
                    <label className="text-sm font-medium">{t("home.date")}</label>
                    <div className="mt-1 flex gap-2 flex-wrap">
                      <select value={scheduleMonth} onChange={(e) => setScheduleMonth(Number(e.target.value))} className="rounded-lg border border-border bg-white px-2 py-1.5 text-sm text-foreground">
                        {["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"].map((m, i) => (
                          <option key={m} value={i + 1}>{m}</option>
                        ))}
                      </select>
                      <select value={scheduleDay} onChange={(e) => setScheduleDay(Number(e.target.value))} className="rounded-lg border border-border bg-white px-2 py-1.5 text-sm text-foreground">
                        {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => (
                          <option key={d} value={d}>{d}</option>
                        ))}
                      </select>
                      <select value={scheduleYear} onChange={(e) => setScheduleYear(Number(e.target.value))} className="rounded-lg border border-border bg-white px-2 py-1.5 text-sm text-foreground">
                        {Array.from({ length: 6 }, (_, i) => new Date().getFullYear() + i).map((y) => (
                          <option key={y} value={y}>{y}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium">{t("home.time")}</label>
                    <div className="mt-1 flex gap-2">
                      <select value={scheduleHour} onChange={(e) => setScheduleHour(Number(e.target.value))} className="rounded-lg border border-border bg-white px-2 py-1.5 text-sm text-foreground">
                        {Array.from({ length: 24 }, (_, i) => (
                          <option key={i} value={i}>{i.toString().padStart(2, "0")}</option>
                        ))}
                      </select>
                      <select value={scheduleMinute} onChange={(e) => setScheduleMinute(Number(e.target.value))} className="rounded-lg border border-border bg-white px-2 py-1.5 text-sm text-foreground">
                        {Array.from({ length: 60 }, (_, m) => (
                          <option key={m} value={m}>{m.toString().padStart(2, "0")}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">{t("home.timeZone")}: {Intl.DateTimeFormat().resolvedOptions().timeZone}</p>
                  <a href="/dashboard/scheduled" className="text-sm text-primary hover:underline block">
                    {t("home.scheduledPosts")}
                  </a>
                </div>
                <DialogFooter className="flex-row justify-between sm:justify-between">
                  <Button variant="ghost" className="text-destructive hover:text-destructive" onClick={() => { setScheduledAt(null); setScheduleOpen(false); }}>
                    {t("home.cancelSchedule")}
                  </Button>
                  <div className="flex gap-2">
                    <Button variant="outline" onClick={() => setScheduleOpen(false)}>{t("home.close")}</Button>
                    <Button onClick={confirmSchedule} disabled={buildScheduledAt() <= Date.now()}>{t("home.confirm")}</Button>
                  </div>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            {/* Delete post – potvrdenie */}
            <Dialog open={deleteConfirmPostId !== null} onOpenChange={(open) => { if (!open) setDeleteConfirmPostId(null); }}>
              <DialogContent className="sm:max-w-md bg-white rounded-2xl border border-border">
                <DialogHeader>
                  <DialogTitle className="text-xl font-bold text-foreground">{t("home.deletePostTitle")}</DialogTitle>
                  <DialogDescription className="text-muted-foreground text-sm leading-relaxed">
                    {t("home.deletePostDesc")}
                  </DialogDescription>
                </DialogHeader>
                <div className="flex flex-col gap-2 pt-2">
                  <Button
                    className="w-full rounded-full bg-black hover:bg-black/90 text-white font-semibold"
                    disabled={isDeleting}
                    onClick={async () => {
                      if (!deleteConfirmPostId) return;
                      setIsDeleting(true);
                      try {
                        await removePost({ postId: deleteConfirmPostId });
                        setDeleteConfirmPostId(null);
                      } finally {
                        setIsDeleting(false);
                      }
                    }}
                  >
                    {isDeleting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        {t("home.deleting")}
                      </>
                    ) : (
                      t("home.delete")
                    )}
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full rounded-full border border-border bg-white text-foreground hover:bg-gray-50"
                    onClick={() => setDeleteConfirmPostId(null)}
                    disabled={isDeleting}
                  >
                    {t("common.cancel")}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>

            {/* Feed */}
            <div className="divide-y divide-border/40">
              {posts?.length ? (
                posts.map((post) => {
                  const isOwnPost = user?.id && "userId" in post && post.userId === user.id;
                  const relativeTime = getRelativeTime(post.createdAt, language, t);
                  return (
                    <div key={post._id} className="flex gap-3 p-4 hover:bg-gray-50/50 transition-colors">
                      <Avatar className="h-10 w-10 shrink-0 border border-border/40">
                        {post.author?.avatarUrl && (
                          <AvatarImage src={post.author.avatarUrl} alt="" className="object-cover" />
                        )}
                        <AvatarFallback className="bg-[#1a1a1a] text-white text-sm font-heading">
                          {getInitials(post.author?.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0 overflow-visible">
                        {/* Hlavička ako na X: meno @nick · relatívny čas v jednom riadku, vpravo ikony */}
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1 flex-wrap min-w-0">
                            <span className="font-heading font-bold text-foreground">{post.author?.name ?? "User"}</span>
                            <span className="text-muted-foreground text-sm shrink-0">
                              @{post.author?.username ?? post.author?.email?.split("@")[0] ?? "user"}
                            </span>
                            <span className="text-muted-foreground text-sm">·</span>
                            <span className="text-muted-foreground text-sm">{relativeTime}</span>
                          </div>
                          <div className="flex items-center gap-0.5 shrink-0">
                            {isOwnPost && (
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <button
                                    type="button"
                                    className="p-1.5 rounded-full text-muted-foreground hover:text-foreground hover:bg-gray-100 transition-colors"
                                    title="Ďalšie možnosti"
                                    aria-label="Ďalšie možnosti"
                                  >
                                    <MoreHorizontal className="h-4 w-4" />
                                  </button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-56 bg-white border border-border rounded-2xl shadow-lg p-1 text-foreground">
                                  <DropdownMenuItem
                                    className="text-destructive focus:text-destructive focus:bg-red-50 cursor-pointer rounded-lg"
                                    onSelect={() => setDeleteConfirmPostId(post._id)}
                                  >
                                    <Trash2 className="h-4 w-4" />
                                    {t("common.delete")}
                                  </DropdownMenuItem>
                                  <DropdownMenuItem className="cursor-pointer rounded-lg focus:bg-gray-100" onSelect={() => { /* Edit – dorobiť */ }}>
                                    <Pencil className="h-4 w-4" />
                                    {t("common.edit")}
                                  </DropdownMenuItem>
                                  <DropdownMenuItem className="cursor-pointer rounded-lg focus:bg-gray-100" onSelect={() => { /* Pin – dorobiť */ }}>
                                    <Pin className="h-4 w-4" />
                                    {t("common.pin")}
                                  </DropdownMenuItem>
                                  <DropdownMenuItem className="cursor-pointer rounded-lg focus:bg-gray-100" onSelect={() => { /* Change reply – dorobiť */ }}>
                                    <MessageCircle className="h-4 w-4" />
                                    {t("common.replyControl")}
                                  </DropdownMenuItem>
                                  <DropdownMenuItem className="cursor-pointer rounded-lg focus:bg-gray-100" onSelect={() => { /* View activity – dorobiť */ }}>
                                    <BarChart2 className="h-4 w-4" />
                                    {t("common.viewActivity")}
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            )}
                          </div>
                        </div>
                        <p className="text-foreground mt-0.5 whitespace-pre-wrap break-words">{post.content}</p>
                        {/* Médiá – veľké, väčšinu šírky, zaoblené rohy (ako na X) */}
                        {post.mediaUrls?.length ? (
                          <div className="mt-2 w-full overflow-hidden rounded-2xl border border-border/40">
                            {post.mediaUrls.length === 1 ? (
                              <img
                                src={post.mediaUrls[0]}
                                alt=""
                                className="w-full max-h-[420px] min-h-[280px] object-cover"
                              />
                            ) : (
                              <div className={`grid gap-0.5 ${post.mediaUrls.length === 2 ? "grid-cols-2" : post.mediaUrls.length === 3 ? "grid-cols-3" : "grid-cols-2"}`}>
                                {post.mediaUrls.filter(Boolean).map((url, i) => (
                                  <img
                                    key={i}
                                    src={url!}
                                    alt=""
                                    className="w-full max-h-[280px] min-h-[200px] object-cover"
                                  />
                                ))}
                              </div>
                            )}
                          </div>
                        ) : null}
                        {post.poll && (
                          <div className="mt-2 rounded-xl border border-border/40 p-3 space-y-2">
                            {post.poll.choices.map((choice: { text?: string; imageUrl?: string | null } | string, i: number) => {
                              const text = typeof choice === "string" ? choice : choice.text ?? "";
                              const imageUrl = typeof choice === "string" ? undefined : (choice.imageUrl ?? undefined);
                              return (
                                <div key={i} className="flex items-center gap-2 rounded-lg bg-gray-100 py-2 px-3 text-sm">
                                  {imageUrl && <img src={imageUrl} alt="" className="h-8 w-8 rounded object-cover shrink-0" />}
                                  <span>{text}</span>
                                </div>
                              );
                            })}
                            <p className="text-xs text-muted-foreground">
                              {t("poll.duration", {
                                days: post.poll.durationDays,
                                hours: post.poll.durationHours,
                                minutes: post.poll.durationMinutes
                              })}
                            </p>
                          </div>
                        )}
                        {/* Riadok akcií ako na X: komentár, repost, like, zobrazenia (s číslami), potom medzera, bookmark a share */}
                        <div className="flex items-center justify-between mt-3 w-full text-muted-foreground">
                          <div className="flex items-center gap-6 sm:gap-8 min-w-0">
                            <button type="button" className="group flex items-center gap-1.5 py-1 -ml-1 rounded-full transition-colors hover:text-[#1d9bf0]" title="Komentáre">
                              <MessageCircle className="h-5 w-5 shrink-0" strokeWidth={2} stroke="currentColor" fill="none" />
                              <span className="text-sm tabular-nums group-hover:text-[#1d9bf0] transition-colors">0</span>
                            </button>
                            <button type="button" className="group flex items-center gap-1.5 py-1 -ml-1 rounded-full transition-colors hover:text-[#00ba7c]" title="Repost">
                              <Repeat2 className="h-[1.35rem] w-[1.35rem] shrink-0" strokeWidth={2} stroke="currentColor" fill="none" />
                              <span className="text-sm tabular-nums group-hover:text-[#00ba7c] transition-colors">0</span>
                            </button>
                            <button type="button" className="group flex items-center gap-1.5 py-1 -ml-1 rounded-full transition-colors hover:text-[#f91880]" title="Páči sa mi">
                              <Heart className="h-[1.35rem] w-[1.35rem] shrink-0" strokeWidth={2} stroke="currentColor" fill="none" />
                              <span className="text-sm tabular-nums group-hover:text-[#f91880] transition-colors">0</span>
                            </button>
                            <button type="button" className="group flex items-center gap-1.5 py-1 -ml-1 rounded-full transition-colors hover:text-[#1d9bf0]" title="Zobrazenia">
                              <BarChart3 className="h-5 w-5 shrink-0" strokeWidth={2} stroke="currentColor" fill="none" />
                              <span className="text-sm tabular-nums group-hover:text-[#1d9bf0] transition-colors">0</span>
                            </button>
                          </div>
                          <div className="flex items-center gap-4 shrink-0 ml-4">
                            <button type="button" className="p-1 rounded-full transition-colors hover:text-[#1d9bf0] hover:bg-[#1d9bf0]/10" title="Uložiť">
                              <Bookmark className="h-5 w-5 shrink-0" strokeWidth={2} stroke="currentColor" fill="none" />
                            </button>
                            <button type="button" className="p-1 rounded-full transition-colors hover:text-[#1d9bf0] hover:bg-[#1d9bf0]/10" title="Zdieľať">
                              <Share className="h-5 w-5 shrink-0" strokeWidth={2} stroke="currentColor" fill="none" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="py-16 text-center">
                  <p className="text-muted-foreground font-body">{t("home.noPosts")}</p>
                  <p className="text-sm text-muted-foreground mt-1">{t("home.noPostsDesc")}</p>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="following" className="mt-0">
            <div className="py-16 text-center">
              <p className="text-muted-foreground font-body">{t("home.noFollowingPosts")}</p>
            </div>
          </TabsContent>
        </Tabs>
      </main>

      {/* Pravý panel – blízko feedu, úzka medzera ako na X */}
      <aside className="hidden lg:block w-[350px] shrink-0 pl-3 pr-4 py-4 space-y-5 overflow-y-auto">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder={t("home.search")}
            className="w-full rounded-full bg-gray-100 border-0 py-2.5 pl-10 pr-4 text-sm placeholder:text-muted-foreground focus:ring-2 focus:ring-primary/20 focus:outline-none"
          />
        </div>

        <div className="rounded-2xl bg-gray-50/80 border border-border/40 overflow-hidden">
          <div className="px-4 py-3 flex items-center justify-between border-b border-border/40">
            <h2 className="font-heading font-bold text-lg flex items-center gap-2">
              <Newspaper className="h-5 w-5 text-muted-foreground" />
              {t("home.news")}
            </h2>
          </div>
          <div className="p-6 text-center">
            <p className="text-sm text-muted-foreground">{t("home.noNews")}</p>
          </div>
        </div>

        <div className="rounded-2xl bg-gray-50/80 border border-border/40 overflow-hidden">
          <div className="px-4 py-3 border-b border-border/40">
            <h2 className="font-heading font-bold text-lg flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-muted-foreground" />
              {t("home.whatsHappeningTitle")}
            </h2>
          </div>
          <div className="p-6 text-center">
            <p className="text-sm text-muted-foreground">{t("home.nothingTrending")}</p>
          </div>
        </div>

        <div className="rounded-2xl bg-gray-50/80 border border-border/40 overflow-hidden">
          <div className="px-4 py-3 border-b border-border/40">
            <h2 className="font-heading font-bold text-lg flex items-center gap-2">
              <UserPlus className="h-5 w-5 text-muted-foreground" />
              {t("home.whoToFollow")}
            </h2>
          </div>
          <div className="p-6 text-center">
            <p className="text-sm text-muted-foreground">{t("home.noSuggestions")}</p>
          </div>
        </div>
      </aside>
    </div>
  );
}
