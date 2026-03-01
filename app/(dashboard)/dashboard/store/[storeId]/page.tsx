"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter, useParams } from "next/navigation";
import Image from "next/image";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import {
  Bold,
  Italic,
  Link as LinkIcon,
  Clock,
  List,
  ListOrdered,
  BarChart2,
  Smile,
  ArrowRight,
  Upload,
  Plus,
  X,
} from "lucide-react";
import { useTheme } from "@/components/theme-provider";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EMOJI_CATEGORIES } from "@/lib/emojis";
import type { EmojiCategory } from "@/lib/emojis";

function ToolbarButton({
  onClick,
  children,
  title,
  isDark,
  active,
}: {
  onClick: () => void;
  children: React.ReactNode;
  title: string;
  isDark: boolean;
  active?: boolean;
}) {
  return (
    <button
      type="button"
      title={title}
      onClick={onClick}
      className={cn(
        "p-2 rounded-md transition-colors",
        active
          ? isDark
            ? "text-white bg-gray-600 hover:bg-gray-600"
            : "text-foreground bg-gray-200 font-semibold hover:bg-gray-200"
          : isDark
            ? "text-gray-400 hover:text-white hover:bg-gray-700"
            : "text-muted-foreground hover:text-foreground hover:bg-gray-200"
      )}
    >
      {children}
    </button>
  );
}

function cn(...classes: (string | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

export default function StoreEditorPage() {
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

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [thumbnailUrl, setThumbnailUrl] = useState<string | null>(null);
  const [uploadedFileInfo, setUploadedFileInfo] = useState<{ name: string; size: number; dataUrl: string } | null>(null);
  const [linkDialogOpen, setLinkDialogOpen] = useState(false);
  const [timestampDialogOpen, setTimestampDialogOpen] = useState(false);
  const [linkText, setLinkText] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [linkUrlError, setLinkUrlError] = useState("");

  const isValidUrl = (s: string) => {
    const t = s.trim();
    if (!t) return false;
    try {
      const u = new URL(t);
      return u.protocol === "http:" || u.protocol === "https:";
    } catch {
      return false;
    }
  };
  const [isBoldActive, setIsBoldActive] = useState(false);
  const [isItalicActive, setIsItalicActive] = useState(false);
  const [showPoll, setShowPoll] = useState(false);
  const [pollOptions, setPollOptions] = useState<string[]>(["", ""]);
  const [removePollDialogOpen, setRemovePollDialogOpen] = useState(false);
  const [pollValidationError, setPollValidationError] = useState(false);
  const [emojiPickerOpen, setEmojiPickerOpen] = useState(false);
  const [emojiCategory, setEmojiCategory] = useState<EmojiCategory>("Smileys & people");
  const contentRef = useRef<HTMLDivElement>(null);
  const emojiPickerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const initialProductId = useRef<string | null>(null);
  const savedSelectionRef = useRef<Range | null>(null);

  useEffect(() => {
    if (!product) return;
    if (initialProductId.current === product._id) return;
    initialProductId.current = product._id;
    setTitle((product as { postTitle?: string }).postTitle ?? "");
    setContent(product.description || "");
    setThumbnailUrl(product.thumbnail || null);
    setUploadedFileInfo(null);
    const p = (product as { poll?: string[] }).poll;
    if (p && Array.isArray(p) && p.length >= 2) {
      setShowPoll(true);
      setPollOptions([...p]);
    } else {
      setShowPoll(false);
      setPollOptions(["", ""]);
    }
    setPollValidationError(false);
  }, [product]);

  const initialContentSet = useRef<string | null>(null);
  useEffect(() => {
    if (!product || !contentRef.current) return;
    if (initialContentSet.current === product._id) return;
    contentRef.current.innerHTML = product.description || "";
    initialContentSet.current = product._id;
  }, [product]);

  const save = useCallback(async () => {
    if (!storeId || !userId || !product || product.userId !== userId) return;
    if (showPoll) {
      const empty = pollOptions.some((o) => !o.trim());
      if (empty) {
        setPollValidationError(true);
        return;
      }
    }
    setPollValidationError(false);
    await updateWithUserId({
      id: product._id,
      userId,
      postTitle: title.trim(),
      description: content,
      thumbnail: thumbnailUrl ?? null,
      poll: showPoll ? pollOptions : [],
    });
  }, [storeId, userId, product, title, content, thumbnailUrl, showPoll, pollOptions, updateWithUserId]);

  const handleKrokDalej = useCallback(async () => {
    await save();
    if (storeId) router.push(`/dashboard/store/${storeId}/options`);
  }, [save, storeId, router]);

  useEffect(() => {
    if (!product || !userId || product.userId !== userId) return;
    const runSaveIfVisible = () => {
      if (typeof document !== "undefined" && document.visibilityState === "visible") save();
    };
    const t = setInterval(runSaveIfVisible, 2000);
    return () => clearInterval(t);
  }, [save, product, userId]);

  useEffect(() => {
    if (product === null && storeId) router.replace("/dashboard");
    if (product && userId && product.userId !== userId) router.replace("/dashboard");
  }, [product, userId, storeId, router]);

  const handleUploadClick = () => fileInputRef.current?.click();
  const removeUploadedFile = useCallback(async () => {
    setThumbnailUrl(null);
    setUploadedFileInfo(null);
    if (storeId && userId && product && product.userId === userId) {
      await updateWithUserId({ id: product._id, userId, thumbnail: null });
    }
  }, [storeId, userId, product, updateWithUserId]);
  const insertMediaIntoContent = useCallback((dataUrl: string, isVideo: boolean) => {
    const el = contentRef.current;
    if (!el) return;
    el.focus();
    const sel = window.getSelection();
    if (sel) {
      const range = document.createRange();
      range.selectNodeContents(el);
      range.collapse(false);
      sel.removeAllRanges();
      sel.addRange(range);
    }
    const html = isVideo
      ? `<video src="${dataUrl}" controls class="max-w-full h-auto rounded-lg my-2"></video>`
      : `<img src="${dataUrl}" alt="" class="max-w-full h-auto rounded-lg my-2" />`;
    document.execCommand("insertHTML", false, html);
    setContent(el.innerHTML);
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const isImage = file.type.startsWith("image/");
    const isVideo = file.type.startsWith("video/");
    if (!isImage && !isVideo) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      if (isImage) {
        setThumbnailUrl(dataUrl);
        setUploadedFileInfo({ name: file.name, size: file.size, dataUrl });
        if (storeId && userId && product && product.userId === userId) {
          updateWithUserId({ id: product._id, userId, thumbnail: dataUrl });
        }
      }
      insertMediaIntoContent(dataUrl, isVideo);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const updateFormatState = useCallback(() => {
    if (typeof document === "undefined") return;
    try {
      setIsBoldActive(document.queryCommandState("bold"));
      setIsItalicActive(document.queryCommandState("italic"));
    } catch {
      setIsBoldActive(false);
      setIsItalicActive(false);
    }
  }, []);

  useEffect(() => {
    const el = contentRef.current;
    if (!el) return;
    const onSelectionChange = () => updateFormatState();
    document.addEventListener("selectionchange", onSelectionChange);
    return () => document.removeEventListener("selectionchange", onSelectionChange);
  }, [updateFormatState]);

  const saveSelection = useCallback(() => {
    const sel = window.getSelection();
    const el = contentRef.current;
    if (!el || !sel || sel.rangeCount === 0) return;
    const node = sel.anchorNode;
    if (node && el.contains(node)) {
      savedSelectionRef.current = sel.getRangeAt(0).cloneRange();
    }
  }, []);

  const restoreSelection = useCallback(() => {
    const el = contentRef.current;
    if (!el) return;
    el.focus();
    const range = savedSelectionRef.current;
    if (range) {
      try {
        const sel = window.getSelection();
        if (sel) {
          sel.removeAllRanges();
          sel.addRange(range);
        }
      } catch {
        savedSelectionRef.current = null;
      }
    } else {
      const sel = window.getSelection();
      if (sel) {
        const r = document.createRange();
        r.selectNodeContents(el);
        r.collapse(true);
        sel.removeAllRanges();
        sel.addRange(r);
      }
    }
  }, []);

  const execCmd = (cmd: string, value?: string) => {
    restoreSelection();
    try {
      document.execCommand(cmd, false, value);
      updateFormatState();
    } catch {
      updateFormatState();
    }
  };

  const insertList = (tag: "ul" | "ol") => {
    restoreSelection();
    try {
      const inserted = document.execCommand(tag === "ul" ? "insertUnorderedList" : "insertOrderedList", false);
      if (!inserted) {
        document.execCommand("insertHTML", false, tag === "ul" ? "<ul><li><br></li></ul>" : "<ol><li><br></li></ol>");
      }
      setContent(contentRef.current?.innerHTML ?? "");
      updateFormatState();
    } catch {
      document.execCommand("insertHTML", false, tag === "ul" ? "<ul><li><br></li></ul>" : "<ol><li><br></li></ol>");
      setContent(contentRef.current?.innerHTML ?? "");
      updateFormatState();
    }
  };

  const insertLink = () => {
    const url = linkUrl.trim();
    if (!isValidUrl(url)) {
      setLinkUrlError("Please enter a valid URL (e.g. https://example.com).");
      return;
    }
    setLinkUrlError("");
    const el = contentRef.current;
    if (!el) return;
    el.focus();
    restoreSelection();
    const text = linkText.trim() || url;
    const safeUrl = url.replace(/"/g, "&quot;");
    const safeText = text.replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    document.execCommand(
      "insertHTML",
      false,
      `<a href="${safeUrl}" target="_blank" rel="noopener" class="content-editable-link">${safeText}</a>`
    );
    setContent(el.innerHTML);
    setLinkText("");
    setLinkUrl("");
    setLinkDialogOpen(false);
    updateFormatState();
  };

  const openTimestamp = () => {
    const hasMedia = !!thumbnailUrl;
    if (!hasMedia) setTimestampDialogOpen(true);
    else contentRef.current?.focus();
  };

  const handlePollClick = () => {
    if (showPoll) setRemovePollDialogOpen(true);
    else {
      setShowPoll(true);
      setPollOptions(["", ""]);
      setPollValidationError(false);
    }
  };

  const insertEmoji = (emoji: string) => {
    restoreSelection();
    try {
      document.execCommand("insertText", false, emoji);
      setContent(contentRef.current?.innerHTML ?? "");
    } catch {
      setContent(contentRef.current?.innerHTML ?? "");
    }
    setEmojiPickerOpen(false);
  };

  const removePoll = () => {
    setShowPoll(false);
    setPollOptions(["", ""]);
    setRemovePollDialogOpen(false);
    setPollValidationError(false);
  };

  const addPollOption = () => setPollOptions([...pollOptions, ""]);
  const removePollOption = (index: number) => {
    if (pollOptions.length <= 2) return;
    setPollOptions(pollOptions.filter((_, i) => i !== index));
    setPollValidationError(false);
  };
  const setPollOption = (index: number, value: string) => {
    const next = [...pollOptions];
    next[index] = value;
    setPollOptions(next);
    if (value.trim()) setPollValidationError(false);
  };

  if (product === undefined) {
    return (
      <div className={cn("min-h-screen flex items-center justify-center", isDark ? "bg-[#0d0d0d]" : "bg-background")}>
        <p className="text-muted-foreground">Načítavam…</p>
      </div>
    );
  }
  if (product === null || (userId && product.userId !== userId)) return null;

  const hasValidTitle = title.trim().length >= 1;
  const contentStripped = content.replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").trim();
  const hasContentText = contentStripped.length >= 1;
  const hasContentMedia = /<img|<video/i.test(content);
  const hasValidPoll = showPoll && pollOptions.filter((o) => o.trim()).length >= 2;
  const hasValidContent = hasContentText || hasContentMedia || hasValidPoll;
  const canProceed = hasValidTitle && hasValidContent;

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
        <div className="w-10 shrink-0" />
        <h1 className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-lg font-semibold">
          New post
        </h1>
        <button
          type="button"
          onClick={canProceed ? handleKrokDalej : undefined}
          disabled={!canProceed}
          className={cn(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg transition-colors",
            canProceed
              ? isDark
                ? "bg-gray-600 text-white hover:bg-gray-500"
                : "bg-muted text-foreground hover:bg-muted/80"
              : "cursor-not-allowed opacity-50",
            !canProceed && isDark && "bg-gray-700 text-gray-400"
          )}
          aria-label="Krok ďalej"
        >
          <ArrowRight className="h-5 w-5" />
        </button>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-6 md:px-6">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*,video/*"
          className="hidden"
          onChange={handleFileChange}
        />

        {(thumbnailUrl || uploadedFileInfo) && (
          <div
            className={cn(
              "mb-3 flex items-center gap-3 rounded-xl border py-2.5 px-3",
              isDark ? "border-gray-700 bg-gray-800/50" : "border-border bg-muted/30"
            )}
          >
            {thumbnailUrl && (
              <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg">
                <Image src={thumbnailUrl} alt="" fill className="object-cover" sizes="48px" unoptimized />
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">
                {uploadedFileInfo?.name ?? "Image"}
              </p>
              <p className={cn("text-xs", isDark ? "text-gray-400" : "text-muted-foreground")}>
                {uploadedFileInfo
                  ? uploadedFileInfo.size < 1024
                    ? `${uploadedFileInfo.size} B`
                    : `${(uploadedFileInfo.size / 1024).toFixed(2)} kB`
                  : "—"}
              </p>
            </div>
            <button
              type="button"
              onClick={removeUploadedFile}
              className={cn(
                "flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors",
                isDark ? "hover:bg-white/10" : "hover:bg-black/10"
              )}
              aria-label="Odstrániť"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={handleUploadClick}
          className={cn(
            "w-full flex items-center justify-between rounded-xl py-3 px-4 font-medium shadow-sm transition-opacity hover:opacity-90",
            "bg-black text-white"
          )}
        >
          <span className="flex items-center gap-2">
            <Upload className="h-5 w-5" />
            Upload
          </span>
          <Plus className="h-5 w-5" />
        </button>

        <div className="mt-6">
          <label className="block text-sm font-medium mb-1.5 opacity-90">Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title"
            className={cn(
              "w-full rounded-lg border bg-transparent py-2.5 px-3 text-base placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/30",
              isDark ? "border-gray-700 focus:border-gray-600" : "border-border focus:border-primary/50"
            )}
          />
        </div>

        <div className="mt-4">
          <label className="block text-sm font-medium mb-1.5 opacity-90">Content</label>
          <div
            className={cn(
              "relative w-full rounded-lg border py-2.5 px-3 text-base",
              isDark ? "border-gray-700 bg-transparent" : "border-border bg-transparent"
            )}
          >
            {(() => {
              const stripped = content.replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").trim();
              const isEmpty = !stripped;
              return isEmpty ? (
                <div
                  className="pointer-events-none absolute left-3 top-2.5 text-base text-gray-400"
                  aria-hidden
                >
                  Start writing...
                </div>
              ) : null;
            })()}
            <div
              ref={contentRef}
              contentEditable
              suppressContentEditableWarning
              onInput={(e) => setContent((e.target as HTMLDivElement).innerHTML)}
              onBlur={(e) => {
                setContent((e.target as HTMLDivElement).innerHTML);
                saveSelection();
                updateFormatState();
              }}
              onFocus={updateFormatState}
              className={cn(
                "min-h-[200px] w-full focus:outline-none focus:ring-0 relative z-10",
                "content-editable-body",
                isDark ? "bg-transparent" : "bg-transparent"
              )}
            />

            {showPoll && (
              <div className={cn("mt-3 pt-3 space-y-3 border-t", isDark ? "border-gray-700" : "border-border")}>
                {pollOptions.map((value, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={value}
                      onChange={(e) => setPollOption(index, e.target.value)}
                      placeholder={`Option ${index + 1}`}
                      className={cn(
                        "flex-1 rounded-lg py-2.5 px-4 text-base placeholder:opacity-60 focus:outline-none focus:ring-2 focus:ring-primary/30",
                        isDark
                          ? "border border-gray-600 bg-gray-800/80 text-white placeholder:text-gray-400"
                          : "border border-border bg-muted/50 text-foreground placeholder:text-muted-foreground"
                      )}
                    />
                    {pollOptions.length > 2 && (
                      <button
                        type="button"
                        onClick={() => removePollOption(index)}
                        className={cn(
                          "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors",
                          isDark ? "text-gray-400 hover:bg-gray-700 hover:text-white" : "text-muted-foreground hover:bg-gray-200 hover:text-foreground"
                        )}
                        aria-label="Odstrániť možnosť"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                ))}
                <button
                  type="button"
                  onClick={addPollOption}
                  className={cn(
                    "w-full rounded-lg py-2.5 px-4 text-left text-base placeholder:opacity-60 transition-colors",
                    isDark
                      ? "border border-gray-600 bg-gray-800/80 text-gray-400 hover:bg-gray-700 hover:text-gray-300"
                      : "border border-border bg-muted/50 text-muted-foreground hover:bg-gray-100 hover:text-foreground"
                  )}
                >
                  Add more options...
                </button>
              </div>
            )}
          </div>
        </div>

        <div
          role="toolbar"
          onMouseDown={(e) => {
            if (contentRef.current?.contains(document.activeElement)) saveSelection();
          }}
          className={cn(
            "relative mt-4 flex items-center gap-0.5 rounded-xl border p-1.5",
            isDark ? "border-gray-700 bg-gray-900/50" : "border-border bg-muted/30"
          )}
        >
          <ToolbarButton isDark={isDark} active={isBoldActive} onClick={() => execCmd("bold")} title="Bold">
            <Bold className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton isDark={isDark} active={isItalicActive} onClick={() => execCmd("italic")} title="Italic">
            <Italic className="h-4 w-4" />
          </ToolbarButton>
          <span className={cn("mx-1 h-5 w-px", isDark ? "bg-gray-600" : "bg-border")} />
          <ToolbarButton isDark={isDark} onClick={() => setLinkDialogOpen(true)} title="Link">
            <LinkIcon className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton isDark={isDark} onClick={openTimestamp} title="Timestamp">
            <Clock className="h-4 w-4" />
          </ToolbarButton>
          <span className={cn("mx-1 h-5 w-px", isDark ? "bg-gray-600" : "bg-border")} />
          <ToolbarButton isDark={isDark} onClick={() => insertList("ul")} title="Bulleted list">
            <List className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton isDark={isDark} onClick={() => insertList("ol")} title="Ordered list">
            <ListOrdered className="h-4 w-4" />
          </ToolbarButton>
          <span className={cn("mx-1 h-5 w-px", isDark ? "bg-gray-600" : "bg-border")} />
          <ToolbarButton isDark={isDark} onClick={handlePollClick} title="Poll">
            <BarChart2 className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            isDark={isDark}
            active={emojiPickerOpen}
            onClick={() => setEmojiPickerOpen((o) => !o)}
            title="Emoji"
          >
            <Smile className="h-4 w-4" />
          </ToolbarButton>
          {emojiPickerOpen && (
            <>
              <div
                className="fixed inset-0 z-40"
                aria-hidden
                onClick={() => setEmojiPickerOpen(false)}
              />
              <div
                ref={emojiPickerRef}
                className="absolute bottom-full right-0 z-50 mb-2 flex w-[min(360px,calc(100vw-2rem))] flex-col rounded-2xl border border-border bg-white shadow-xl"
                role="dialog"
                aria-label="Emoji picker"
              >
                <div className="flex gap-0.5 border-b border-border p-2">
                  {(Object.keys(EMOJI_CATEGORIES) as EmojiCategory[]).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setEmojiCategory(cat)}
                      className={cn(
                        "rounded-lg p-2 transition-colors",
                        emojiCategory === cat
                          ? "bg-muted text-foreground"
                          : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
                      )}
                      title={cat}
                    >
                      <span className="text-lg leading-none">
                        {EMOJI_CATEGORIES[cat][0]}
                      </span>
                    </button>
                  ))}
                </div>
                <p className="px-3 py-2 text-sm font-medium text-foreground">{emojiCategory}</p>
                <div className="max-h-[220px] overflow-y-auto px-2 pb-2">
                  <div className="grid grid-cols-8 gap-0.5">
                    {EMOJI_CATEGORIES[emojiCategory].map((emoji, i) => (
                      <button
                        key={`${emoji}-${i}`}
                        type="button"
                        onClick={() => insertEmoji(emoji)}
                        className="rounded-lg p-1.5 text-xl leading-none hover:bg-muted"
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </main>

      {/* Add Link popup */}
      <Dialog
        open={linkDialogOpen}
        onOpenChange={(open) => {
          setLinkDialogOpen(open);
          if (!open) setLinkUrlError("");
        }}
      >
        <DialogContent className="bg-white text-foreground border-border shadow-lg sm:rounded-lg">
          <DialogHeader>
            <DialogTitle className="text-center">Add Link</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-foreground">Text</label>
              <Input
                placeholder="Word or phrase (clickable link)"
                value={linkText}
                onChange={(e) => setLinkText(e.target.value)}
                className="rounded-lg border-border bg-white text-foreground"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-foreground">URL</label>
              <Input
                placeholder="https://example.com"
                value={linkUrl}
                onChange={(e) => {
                  setLinkUrl(e.target.value);
                  setLinkUrlError("");
                }}
                className={cn(
                  "rounded-lg bg-white text-foreground",
                  linkUrlError ? "border-red-500 bg-red-50 focus-visible:ring-red-500" : "border-border"
                )}
              />
              {linkUrlError && (
                <p className="mt-1.5 text-sm text-red-600">{linkUrlError}</p>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              onClick={insertLink}
              disabled={!isValidUrl(linkUrl.trim())}
              className="w-full rounded-lg bg-black text-white hover:bg-black/90 disabled:opacity-50"
            >
              Add
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Timestamp popup – keď nie je uploadnuté media */}
      <Dialog open={timestampDialogOpen} onOpenChange={setTimestampDialogOpen}>
        <DialogContent className="bg-white text-foreground border-border shadow-lg sm:rounded-lg">
          <DialogHeader>
            <DialogTitle className="text-center">Cannot add timestamp</DialogTitle>
            <DialogDescription className="text-center text-muted-foreground">
              Upload some media first (audio or video) to use this feature.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              onClick={() => setTimestampDialogOpen(false)}
              className="w-full rounded-lg bg-black text-white hover:bg-black/90"
            >
              OK
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={removePollDialogOpen} onOpenChange={setRemovePollDialogOpen}>
        <DialogContent className="bg-white text-foreground border-border shadow-lg sm:rounded-lg">
          <DialogHeader>
            <DialogTitle className="text-center">Are you sure you want to remove this poll?</DialogTitle>
          </DialogHeader>
          <DialogFooter className="flex w-full justify-center sm:justify-center">
            <div className="flex w-full max-w-[min(100%,24rem)] shrink-0 gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setRemovePollDialogOpen(false)}
                className="flex-1 rounded-lg border-border"
              >
                Cancel
              </Button>
              <Button
                type="button"
                onClick={removePoll}
                className="flex-1 rounded-lg bg-black text-white hover:bg-black/90"
              >
                Continue
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
