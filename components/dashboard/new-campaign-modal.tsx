"use client";

import { useState, useRef, useEffect } from "react";
import { useTheme } from "@/components/theme-provider";
import { useLanguage } from "@/contexts/LanguageContext";
import { cn } from "@/lib/utils";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { X, Upload, Eye, ArrowRight, Camera, Music2, Youtube, MessageCircle, Plus, Trash2, AlertCircle } from "lucide-react";

const CAMPAIGN_TYPES = ["UGC", "Clipping", "Both"] as const;
const CAMPAIGN_CATEGORIES = [
  "Music",
  "Personal Brand",
  "Technology",
  "Product",
  "Entertainment",
  "Logo",
  "Slideshow",
  "Other",
] as const;

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  creatorName?: string;
  userId?: Id<"users"> | null;
};

export function NewCampaignModal({ open, onOpenChange, creatorName = "Branislav Kapec", userId }: Props) {
  const { t } = useLanguage();
  const { effectiveTheme } = useTheme();
  const isDark = effectiveTheme === "dark";
  const [step, setStep] = useState(1);
  const [campaignName, setCampaignName] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState<string>("UGC");
  const [category, setCategory] = useState<string>("Music");
  const [thumbnailPreview, setThumbnailPreview] = useState<string | null>(null);
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [budget, setBudget] = useState("");
  const [platforms, setPlatforms] = useState<Set<string>>(new Set(["instagram", "tiktok", "youtube"]));
  const [rewardsPerPlatform, setRewardsPerPlatform] = useState(false);
  const [rewardPer1k, setRewardPer1k] = useState("10.00");
  const [minPayout, setMinPayout] = useState("0.00");
  const [maxPayout, setMaxPayout] = useState("0.00");
  const [requirements, setRequirements] = useState<string[]>([]);
  const [requirementInput, setRequirementInput] = useState("");
  const [contentLinks, setContentLinks] = useState<string[]>([]);
  const [faqs, setFaqs] = useState<{ q: string; a: string }[]>([]);
  const [requireSpecificSounds, setRequireSpecificSounds] = useState(false);
  const [requireApplication, setRequireApplication] = useState(false);
  const [requireDemographicsScreenshot, setRequireDemographicsScreenshot] = useState(false);
  const [showOnDiscoverPage, setShowOnDiscoverPage] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const generateUploadUrl = useMutation(api.files.generateUploadUrl);
  const createCampaign = useMutation(api.campaigns.create);

  const addRequirement = () => {
    const v = requirementInput.trim();
    if (v) {
      setRequirements((prev) => [...prev, v]);
      setRequirementInput("");
    }
  };

  const removeRequirement = (i: number) => {
    setRequirements((prev) => prev.filter((_, idx) => idx !== i));
  };

  const addContentLink = () => setContentLinks((prev) => [...prev, ""]);
  const addFaq = () => setFaqs((prev) => [...prev, { q: "", a: "" }]);

  const togglePlatform = (id: string) => {
    setPlatforms((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const formatMoney = (raw: string) => raw.replace(/[^0-9.]/g, "");

  useEffect(() => {
    if (!open) setStep(1);
  }, [open]);

  const displayName = campaignName.trim() || `${creatorName}'s Campaign`;
  const budgetValue = budget.replace(/[^0-9]/g, "");

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && (file.type === "image/png" || file.type === "image/jpeg")) {
      setThumbnailFile(file);
      setThumbnailPreview(URL.createObjectURL(file));
    }
  };

  const handleCreate = async () => {
    if (!userId) {
      onOpenChange(false);
      return;
    }
    setIsSubmitting(true);
    try {
      let thumbnailStorageId: string | undefined;
      if (thumbnailFile) {
        const uploadUrl = await generateUploadUrl();
        const res = await fetch(uploadUrl, {
          method: "POST",
          body: thumbnailFile,
          headers: { "Content-Type": thumbnailFile.type },
        });
        const data = (await res.json()) as { storageId?: string };
        thumbnailStorageId = data.storageId;
      }
      await createCampaign({
        userId,
        name: displayName,
        description: description.trim() || undefined,
        type,
        category,
        thumbnailStorageId,
        budget: Number(budgetValue) || 0,
        platforms: Array.from(platforms),
        rewardPer1kViews: parseFloat(rewardPer1k) || 0,
        minPayout: parseFloat(minPayout) || 0,
        maxPayout: parseFloat(maxPayout) || 0,
        requirements,
        requireSpecificSounds,
        requireApplication,
        requireDemographicsScreenshot,
        showOnDiscoverPage,
      });
      onOpenChange(false);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const stepCount = 5;
  const PLATFORMS = [
    { id: "instagram", label: "Instagram", icon: Camera },
    { id: "tiktok", label: "TikTok", icon: Music2 },
    { id: "youtube", label: "YouTube", icon: Youtube },
    { id: "x", label: "X", icon: MessageCircle },
  ] as const;
  const modalBg = isDark ? "bg-[#1a1a1a] border-gray-800 text-white" : "bg-white border-border text-foreground";
  const inputClass = isDark
    ? "bg-[#0d0d0d] border-amber-500/50 focus-visible:ring-amber-500/50 text-white placeholder:text-gray-500"
    : "bg-background border-input focus-visible:ring-amber-500/50";
  const labelClass = isDark ? "text-gray-200" : "text-foreground";
  const requiredAsterisk = "text-amber-400";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className={cn(
          "max-w-4xl max-h-[90vh] overflow-hidden p-0 gap-0 border rounded-2xl",
          modalBg
        )}
        onPointerDownOutside={(e) => e.preventDefault()}
      >
        <div className="absolute right-4 top-4 z-10">
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className={cn(
              "rounded-lg p-1.5 transition-colors",
              isDark ? "text-gray-400 hover:bg-gray-800 hover:text-white" : "text-muted-foreground hover:bg-gray-100 hover:text-foreground"
            )}
            aria-label={t("home.close")}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <DialogHeader className="p-6 pb-2">
          <DialogTitle className={cn("text-xl font-heading font-bold pr-8", isDark ? "text-white" : "text-foreground")}>
            {t("clipping.campaignModal.title")}
          </DialogTitle>
          {/* Progress */}
          <div className="flex gap-1 mt-3">
            {Array.from({ length: stepCount }).map((_, i) => (
              <div
                key={i}
                className={cn(
                  "h-1.5 flex-1 rounded-full transition-colors",
                  i + 1 <= step ? "bg-amber-500" : isDark ? "bg-gray-700" : "bg-gray-200"
                )}
              />
            ))}
          </div>
        </DialogHeader>

        <div className="flex flex-col lg:flex-row overflow-auto max-h-[calc(90vh-180px)]">
          {/* Ľavá časť – formulár podľa kroku */}
          <div className="flex-1 p-6 space-y-4 min-w-0">
            {step === 1 && (
              <>
                <div className="space-y-2">
                  <Label className={labelClass}>
                    {t("clipping.campaignModal.campaignName")} <span className={requiredAsterisk}>*</span>
                  </Label>
                  <Input
                    placeholder={t("clipping.campaignModal.campaignNamePlaceholder", { name: creatorName })}
                    value={campaignName}
                    onChange={(e) => setCampaignName(e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div className="space-y-2">
                  <Label className={labelClass}>{t("clipping.campaignModal.description")}</Label>
                  <Textarea
                    placeholder={t("clipping.campaignModal.descriptionPlaceholder")}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className={cn("min-h-[88px]", inputClass)}
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className={labelClass}>
                      {t("clipping.campaignModal.type")} <span className={requiredAsterisk}>*</span>
                    </Label>
                    <Select value={type} onValueChange={setType}>
                      <SelectTrigger className={inputClass}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className={isDark ? "bg-[#1a1a1a] border-gray-800" : ""}>
                        {CAMPAIGN_TYPES.map((opt) => (
                          <SelectItem key={opt} value={opt} className={isDark ? "focus:bg-gray-800" : ""}>
                            {opt}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className={labelClass}>
                      {t("clipping.campaignModal.category")} <span className={requiredAsterisk}>*</span>
                    </Label>
                    <Select value={category} onValueChange={setCategory}>
                      <SelectTrigger className={inputClass}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className={isDark ? "bg-[#1a1a1a] border-gray-800" : ""}>
                        {CAMPAIGN_CATEGORIES.map((opt) => (
                          <SelectItem key={opt} value={opt} className={isDark ? "focus:bg-gray-800" : ""}>
                            {opt}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className={labelClass}>
                    {t("clipping.campaignModal.thumbnail")} <span className={requiredAsterisk}>*</span>
                  </Label>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg"
                    className="hidden"
                    onChange={handleFileChange}
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className={cn(
                      "w-full rounded-xl border-2 border-dashed overflow-hidden transition-colors min-h-[140px] flex items-center justify-center relative",
                      thumbnailPreview
                        ? "border-gray-600 p-0"
                        : "py-8 px-4 flex-col gap-2",
                      !thumbnailPreview && (isDark
                        ? "border-gray-600 bg-[#0d0d0d]/50 hover:border-amber-500/50 hover:bg-[#0d0d0d] text-gray-400 hover:text-gray-300"
                        : "border-border bg-muted/30 hover:border-amber-500/50 hover:bg-muted/50 text-muted-foreground hover:text-foreground")
                    )}
                  >
                    {thumbnailPreview ? (
                      <>
                        <img
                          src={thumbnailPreview}
                          alt=""
                          className="w-full h-full min-h-[140px] object-contain object-center"
                        />
                        <span
                          className={cn(
                            "absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 hover:opacity-100 transition-opacity text-sm font-medium",
                            isDark ? "text-white" : "text-white"
                          )}
                        >
                          {t("clipping.campaignModal.uploadOrDrop")}
                        </span>
                      </>
                    ) : (
                      <>
                        <Upload className="h-8 w-8 shrink-0" />
                        <span className="text-sm font-medium">{t("clipping.campaignModal.uploadOrDrop")}</span>
                        <span className="text-xs opacity-80">{t("clipping.campaignModal.uploadFormats")}</span>
                      </>
                    )}
                  </button>
                </div>
              </>
            )}
            {step === 2 && (
              <div className="space-y-2">
                <Label className={labelClass}>
                  {t("clipping.campaignModal.budget")} <span className={requiredAsterisk}>*</span>
                </Label>
                <div className="relative flex items-center">
                  <span
                    className={cn(
                      "absolute left-3 text-sm pointer-events-none",
                      isDark ? "text-gray-400" : "text-muted-foreground"
                    )}
                  >
                    $ 
                  </span>
                  <Input
                    placeholder={t("clipping.campaignModal.budgetPlaceholder")}
                    value={budgetValue}
                    onChange={(e) => setBudget(e.target.value.replace(/[^0-9]/g, ""))}
                    className={cn(inputClass, "pl-7")}
                  />
                </div>
                <p className={cn("text-xs", isDark ? "text-gray-500" : "text-muted-foreground")}>
                  {t("clipping.campaignModal.budgetMinimum")}
                </p>
              </div>
            )}
            {step === 3 && (
              <div className="space-y-5">
                <div className="space-y-2">
                  <Label className={labelClass}>
                    {t("clipping.campaignModal.platforms")} <span className={requiredAsterisk}>*</span>
                  </Label>
                  <div className="flex flex-wrap gap-2">
                    {PLATFORMS.map(({ id, label, icon: Icon }) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => togglePlatform(id)}
                        className={cn(
                          "flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors",
                          platforms.has(id)
                            ? "bg-amber-500/15 border-amber-500/50 text-amber-400"
                            : isDark
                              ? "border-gray-700 text-gray-400 hover:bg-gray-800 hover:text-white"
                              : "border-border text-muted-foreground hover:bg-gray-100 hover:text-foreground"
                        )}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label className={labelClass}>{t("clipping.campaignModal.rewards")}</Label>
                    <button
                      type="button"
                      onClick={() => setRewardsPerPlatform(!rewardsPerPlatform)}
                      className={cn(
                        "rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
                        rewardsPerPlatform
                          ? "bg-amber-500/15 border-amber-500/50 text-amber-400"
                          : isDark
                            ? "border-gray-700 text-gray-400 hover:bg-gray-800"
                            : "border-border text-muted-foreground hover:bg-gray-100"
                      )}
                    >
                      {t("clipping.campaignModal.perPlatform")}
                    </button>
                  </div>
                  <div className="space-y-2">
                    <Label className={labelClass}>
                      {t("clipping.campaignModal.rewardPer1kViews")} <span className={requiredAsterisk}>*</span>
                    </Label>
                    <div className="relative flex items-center">
                      <span className={cn("absolute left-3 text-sm pointer-events-none", isDark ? "text-gray-400" : "text-muted-foreground")}>$ </span>
                      <Input
                        value={rewardPer1k}
                        onChange={(e) => setRewardPer1k(formatMoney(e.target.value))}
                        className={cn(inputClass, "pl-7")}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className={labelClass}>
                      {t("clipping.campaignModal.minimumPayout")} <span className={requiredAsterisk}>*</span>
                    </Label>
                    <div className="relative flex items-center">
                      <span className={cn("absolute left-3 text-sm pointer-events-none", isDark ? "text-gray-400" : "text-muted-foreground")}>$ </span>
                      <Input
                        value={minPayout}
                        onChange={(e) => setMinPayout(formatMoney(e.target.value))}
                        className={cn(inputClass, "pl-7")}
                      />
                    </div>
                    <p className={cn("text-xs", isDark ? "text-gray-500" : "text-muted-foreground")}>
                      {t("clipping.campaignModal.viewsEstimate", { count: "0" })}
                    </p>
                  </div>
                  <div className="space-y-2">
                    <Label className={labelClass}>
                      {t("clipping.campaignModal.maximumPayout")} <span className={requiredAsterisk}>*</span>
                    </Label>
                    <div className="relative flex items-center">
                      <span className={cn("absolute left-3 text-sm pointer-events-none", isDark ? "text-gray-400" : "text-muted-foreground")}>$ </span>
                      <Input
                        value={maxPayout}
                        onChange={(e) => setMaxPayout(formatMoney(e.target.value))}
                        className={cn(inputClass, "pl-7")}
                      />
                    </div>
                    <p className={cn("text-xs", isDark ? "text-gray-500" : "text-muted-foreground")}>
                      {t("clipping.campaignModal.viewsEstimate", { count: "0" })}
                    </p>
                  </div>
                </div>
              </div>
            )}
            {step === 4 && (
              <div className="space-y-5">
                <div className="space-y-2">
                  <Label className={labelClass}>
                    {t("clipping.campaignModal.campaignRequirements")} <span className={requiredAsterisk}>*</span>
                  </Label>
                  <div className="flex gap-2">
                    <Input
                      placeholder={t("clipping.campaignModal.enterRequirement")}
                      value={requirementInput}
                      onChange={(e) => setRequirementInput(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addRequirement())}
                      className={cn("flex-1", inputClass)}
                    />
                    <Button
                      type="button"
                      onClick={addRequirement}
                      className="shrink-0 bg-amber-500 text-white hover:bg-amber-600"
                    >
                      {t("clipping.campaignModal.add")}
                    </Button>
                  </div>
                  {requirements.length > 0 && (
                    <ul className="space-y-1.5 mt-2">
                      {requirements.map((r, i) => (
                        <li
                          key={i}
                          className={cn(
                            "flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm",
                            isDark ? "bg-[#0d0d0d]" : "bg-muted/50"
                          )}
                        >
                          <span className={cn(isDark ? "text-gray-200" : "text-foreground")}>{r}</span>
                          <button
                            type="button"
                            onClick={() => removeRequirement(i)}
                            className={cn("p-1 rounded", isDark ? "text-gray-400 hover:text-white hover:bg-gray-800" : "text-muted-foreground hover:text-foreground hover:bg-gray-200")}
                            aria-label="Remove"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                <div className="space-y-2">
                  <Label className={labelClass}>{t("clipping.campaignModal.contentLinks")}</Label>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={addContentLink}
                    className={cn("w-full justify-start gap-2", isDark ? "border-gray-700 text-gray-300 hover:bg-gray-800 hover:text-white" : "")}
                  >
                    <Plus className="h-4 w-4" />
                    {t("clipping.campaignModal.addContentLink")}
                  </Button>
                  {contentLinks.length > 0 && (
                    <p className={cn("text-xs", isDark ? "text-gray-500" : "text-muted-foreground")}>
                      {contentLinks.length} link(s) added
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label className={labelClass}>{t("clipping.campaignModal.faqs")}</Label>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={addFaq}
                    className={cn("w-full justify-start gap-2", isDark ? "border-gray-700 text-gray-300 hover:bg-gray-800 hover:text-white" : "")}
                  >
                    <Plus className="h-4 w-4" />
                    {t("clipping.campaignModal.addFaq")}
                  </Button>
                  {faqs.length > 0 && (
                    <p className={cn("text-xs", isDark ? "text-gray-500" : "text-muted-foreground")}>
                      {faqs.length} FAQ(s) added
                    </p>
                  )}
                </div>
                <div className="space-y-3 pt-2">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <Label className={labelClass}>{t("clipping.campaignModal.requireSpecificSounds")}</Label>
                      <p className={cn("mt-1 text-xs", isDark ? "text-gray-500" : "text-muted-foreground")}>
                        {t("clipping.campaignModal.requireSpecificSoundsDesc")}
                      </p>
                    </div>
                    <Switch
                      checked={requireSpecificSounds}
                      onCheckedChange={setRequireSpecificSounds}
                      className={cn(
                        "shrink-0",
                        isDark && "data-[state=checked]:bg-amber-500 data-[state=unchecked]:bg-gray-700"
                      )}
                    />
                  </div>
                </div>
              </div>
            )}
            {step === 5 && (
              <div className="space-y-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <Label className={labelClass}>{t("clipping.campaignModal.requireApplication")}</Label>
                    <p className={cn("mt-1 text-xs", isDark ? "text-gray-500" : "text-muted-foreground")}>
                      {t("clipping.campaignModal.requireApplicationDesc")}
                    </p>
                  </div>
                  <Switch
                    checked={requireApplication}
                    onCheckedChange={setRequireApplication}
                    className={cn("shrink-0", isDark && "data-[state=checked]:bg-amber-500 data-[state=unchecked]:bg-gray-700")}
                  />
                </div>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <Label className={labelClass}>{t("clipping.campaignModal.requireDemographicsScreenshot")}</Label>
                    <p className={cn("mt-1 text-xs", isDark ? "text-gray-500" : "text-muted-foreground")}>
                      {t("clipping.campaignModal.requireDemographicsScreenshotDesc")}
                    </p>
                  </div>
                  <Switch
                    checked={requireDemographicsScreenshot}
                    onCheckedChange={setRequireDemographicsScreenshot}
                    className={cn("shrink-0", isDark && "data-[state=checked]:bg-amber-500 data-[state=unchecked]:bg-gray-700")}
                  />
                </div>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <Label className={labelClass}>{t("clipping.campaignModal.showOnDiscoverPage")}</Label>
                    <p className={cn("mt-1 text-xs", isDark ? "text-gray-500" : "text-muted-foreground")}>
                      {t("clipping.campaignModal.showOnDiscoverPageDesc")}
                    </p>
                  </div>
                  <Switch
                    checked={showOnDiscoverPage}
                    onCheckedChange={setShowOnDiscoverPage}
                    className={cn("shrink-0", isDark && "data-[state=checked]:bg-amber-500 data-[state=unchecked]:bg-gray-700")}
                  />
                </div>
                <div className="space-y-2">
                  <Label className={labelClass}>
                    {t("clipping.campaignModal.selectProduct")} <span className={requiredAsterisk}>*</span>
                  </Label>
                  <div
                    className={cn(
                      "flex items-start gap-3 rounded-lg border p-3",
                      "border-red-500/60 bg-red-500/10"
                    )}
                  >
                    <AlertCircle className="h-5 w-5 shrink-0 text-red-500 mt-0.5" />
                    <p className={cn("text-sm text-red-600 dark:text-red-400")}>
                      {t("clipping.campaignModal.productsLoadError")}
                    </p>
                  </div>
                </div>
              </div>
            )}
            </div>

          {/* Pravá časť – náhľad */}
          <div
            className={cn(
              "lg:w-[320px] shrink-0 border-t lg:border-t-0 lg:border-l p-6",
              isDark ? "border-gray-800 bg-[#0d0d0d]/50" : "border-border bg-muted/20"
            )}
          >
            <div className="flex items-center gap-2 mb-4">
              <Eye className={cn("h-4 w-4", isDark ? "text-gray-400" : "text-muted-foreground")} />
              <span className={cn("text-sm font-semibold", isDark ? "text-gray-300" : "text-foreground")}>
                {t("clipping.campaignModal.preview")}
              </span>
            </div>
            <div
              className={cn(
                "rounded-xl border overflow-hidden",
                isDark ? "bg-[#1a1a1a] border-gray-800" : "bg-white border-border"
              )}
            >
              <div className="flex gap-3 p-3">
                <div
                  className={cn(
                    "w-20 h-20 rounded-lg shrink-0 flex items-center justify-center overflow-hidden aspect-square",
                    isDark ? "bg-gray-800" : "bg-muted"
                  )}
                >
                  {thumbnailPreview ? (
                    <img src={thumbnailPreview} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <div className={cn("w-full h-full", isDark ? "bg-amber-500/20" : "bg-amber-500/10")} />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap gap-1 mb-1">
                    <span
                      className={cn(
                        "text-[10px] font-medium px-1.5 py-0.5 rounded",
                        isDark ? "bg-violet-500/30 text-violet-300" : "bg-violet-100 text-violet-700"
                      )}
                    >
                      {type}
                    </span>
                    <span
                      className={cn(
                        "text-[10px] font-medium px-1.5 py-0.5 rounded",
                        isDark ? "bg-pink-500/30 text-pink-300" : "bg-pink-100 text-pink-700"
                      )}
                    >
                      {category}
                    </span>
                  </div>
                  <p className={cn("text-xs", isDark ? "text-gray-500" : "text-muted-foreground")}>today</p>
                  <p className={cn("font-semibold truncate text-sm mt-0.5", isDark ? "text-white" : "text-foreground")}>
                    {displayName}
                  </p>
                  <p className={cn("text-xs truncate", isDark ? "text-gray-400" : "text-muted-foreground")}>
                    {creatorName}
                  </p>
                </div>
              </div>
              <div className={cn("grid grid-cols-2 gap-2 px-3 pb-3 text-xs", isDark ? "text-gray-400" : "text-muted-foreground")}>
                <div>Paid Out: $0.00 / {budgetValue ? `$${budgetValue}${String(budgetValue).includes(".") ? "" : ".00"}` : "$0.00"}</div>
                <div>CPM: ${rewardPer1k || "0.00"} / 1k views</div>
                <div>Approval: 83%</div>
                <div>Views: {step >= 4 ? "5.0k" : "3.6M"}</div>
                <div className="col-span-2">Budget Remaining: {budgetValue ? `$${budgetValue}.00` : "$0.00"}</div>
              </div>
            </div>
            {step >= 4 && (
              <p className={cn("mt-2 text-xs", isDark ? "text-gray-500" : "text-muted-foreground")}>
                {t("clipping.campaignModal.estimatedViews", { count: "5.0k" })}
              </p>
            )}
          </div>
        </div>

        <DialogFooter className={cn("flex-row justify-between p-6 pt-4 border-t", isDark ? "border-gray-800" : "border-border")}>
          <Button
            type="button"
            variant="outline"
            className={isDark ? "border-gray-700 text-gray-300 hover:bg-gray-800 hover:text-white" : ""}
            onClick={() => (step > 1 ? setStep(step - 1) : onOpenChange(false))}
          >
            {t("clipping.campaignModal.back")}
          </Button>
          <Button
            type="button"
            className="bg-amber-500 text-white hover:bg-amber-600"
            disabled={isSubmitting}
            onClick={() => (step < stepCount ? setStep(step + 1) : handleCreate())}
          >
            {step < stepCount ? t("clipping.campaignModal.next") : isSubmitting ? t("common.loading") ?? "Loading..." : t("clipping.campaignModal.create")}
            <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
