"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { sk } from "date-fns/locale";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  MoreHorizontal,
  Share,
  Link as LinkIcon,
  Edit,
  Camera,
  Zap,
  MessageCircle,
  Share2,
  Trash2,
} from "lucide-react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { useTheme } from "@/components/theme-provider";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/contexts/LanguageContext";

type CreatedFilter = "latest" | "inProgress" | "popular" | "oldest";

export default function ProfilePage() {
  const { t, language } = useLanguage();
  const { effectiveTheme } = useTheme();
  const isDark = effectiveTheme === "dark";
  const [userId, setUserId] = useState<Id<"users"> | null>(null);
  const [createdFilter, setCreatedFilter] = useState<CreatedFilter>("latest");

  const userPosts = useQuery(api.posts.listByUser, userId ? { userId } : "skip");
  const removePost = useMutation(api.posts.remove);
  const [deleteConfirmId, setDeleteConfirmId] = useState<Id<"posts"> | null>(null);

  const sortedPosts = userPosts
    ? [...userPosts].sort((a, b) =>
        createdFilter === "oldest" ? a.createdAt - b.createdAt : b.createdAt - a.createdAt
      )
    : [];

  useEffect(() => {
    const storedUser = localStorage.getItem("flodly_user");
    if (storedUser) {
      try {
        const parsed = JSON.parse(storedUser);
        setUserId(parsed.id);
      } catch (e) {
        console.error("Failed to parse user", e);
      }
    }
  }, []);

  // Fetch fresh user data including images
  const userData = useQuery(api.simpleAuth.getUserById, userId ? { userId } : "skip");

  // Use data from DB or fallback
  const name = userData?.name || "Branislav Kapec";
  // @ts-ignore
  const username = userData?.username || (userData?.email ? userData.email.split("@")[0] : "kapecbranislav");
  const handle = "@" + username;
  const initials = name.split(" ").map((n) => n[0]).join("").toUpperCase().substring(0, 2);
  // @ts-ignore
  const avatarUrl = userData?.avatarUrl;
  // @ts-ignore
  const coverImageUrl = userData?.coverImageUrl;

  const handleDeletePost = async () => {
    if (!deleteConfirmId) return;
    try {
      await removePost({ postId: deleteConfirmId });
      setDeleteConfirmId(null);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div
      className={cn(
        "min-h-full pb-12 font-sans",
        isDark ? "bg-black text-white" : "bg-white text-foreground"
      )}
    >
      <Dialog open={!!deleteConfirmId} onOpenChange={(open) => !open && setDeleteConfirmId(null)}>
        <DialogContent className="bg-white text-foreground">
          <DialogHeader>
            <DialogTitle>{t("home.deletePostTitle")}</DialogTitle>
            <DialogDescription>{t("home.deletePostDesc")}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteConfirmId(null)}>
              {t("common.cancel")}
            </Button>
            <Button variant="destructive" onClick={handleDeletePost}>
              {t("common.delete")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Cover Image */}
      <div className={cn("h-64 w-full relative group transition-colors", isDark ? "bg-[#0a0a0a]" : "bg-white")}>
        {coverImageUrl ? (
          <img src={coverImageUrl} alt="Cover" className="w-full h-full object-cover" />
        ) : (
          <div className={cn("w-full h-full", isDark ? "bg-[#0a0a0a]" : "bg-white")} />
        )}

        {/* Change Cover Button (redirects to edit) */}
        <div className="absolute top-6 left-6 opacity-0 group-hover:opacity-100 transition-opacity">
          <Link href="/dashboard/settings/profile">
            <Button variant="secondary" className={cn("gap-2 backdrop-blur-sm shadow-sm text-xs font-medium h-8 rounded-lg", isDark ? "bg-gray-800 hover:bg-gray-700 text-white" : "bg-white/90 hover:bg-white text-foreground")}>
              <Camera className="w-3 h-3" />
              {coverImageUrl ? t("profile.changeCover") : t("profile.addCover")}
            </Button>
          </Link>
        </div>

        {/* Settings/Menu Button absolute top right */}
        <div className="absolute top-4 right-4">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="secondary" size="icon" className={cn("rounded-full backdrop-blur-sm shadow-sm", isDark ? "bg-gray-800 hover:bg-gray-700 text-white" : "bg-white/80 hover:bg-white text-foreground")}>
                <MoreHorizontal className={cn("w-5 h-5", isDark ? "text-white" : "text-foreground")} />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem className="cursor-pointer">
                <Share className="mr-2 h-4 w-4" />
                <span>{t("common.share")}</span>
              </DropdownMenuItem>
              <DropdownMenuItem className="cursor-pointer">
                <LinkIcon className="mr-2 h-4 w-4" />
                <span>{t("common.copyLink")}</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <Link href="/dashboard/settings/profile">
                <DropdownMenuItem className="cursor-pointer">
                  <Edit className="mr-2 h-4 w-4" />
                  <span>{t("profile.editProfile")}</span>
                </DropdownMenuItem>
              </Link>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Profile Info Section - Full Width Container */}
      <div className="w-full px-6 md:px-12 relative">
        <div className="flex flex-col md:flex-row items-start md:items-end gap-6 -mt-16 mb-8">
          {/* Avatar */}
          <div className="relative group cursor-pointer">
            <Link href="/dashboard/settings/profile">
              <Avatar className="w-32 h-32 md:w-40 md:h-40 border-4 border-white dark:border-[#262626] shadow-lg bg-[#1a1a1a]">
                <AvatarImage src={avatarUrl || ""} className="object-cover" />
                <AvatarFallback className="bg-[#1a1a1a] text-white text-3xl md:text-4xl font-heading">{initials}</AvatarFallback>
              </Avatar>
              <div className="absolute inset-0 bg-black/40 rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-full">
                <Camera className="w-8 h-8 text-white/80" />
              </div>
            </Link>
            {/* Online Status */}
            <div className="absolute bottom-2 right-2 md:bottom-3 md:right-3 w-5 h-5 bg-green-500 border-4 border-white dark:border-[#262626] rounded-full z-10 pointer-events-none"></div>
          </div>

          {/* Info */}
          <div className="flex-1 mb-2">
            <h1 className="text-3xl md:text-4xl font-heading font-bold !text-black dark:text-white">{name}</h1>
            <p className="!text-black dark:text-gray-400 font-body text-lg">{handle}</p>

            <div className="flex items-center gap-6 mt-4 font-medium text-sm">
              <div className="hover:underline cursor-pointer group">
                <span className="font-bold !text-black dark:text-white group-hover:text-primary dark:group-hover:text-gray-300 transition-colors">0</span> <span className="!text-black dark:text-gray-400">{t("profile.followers")}</span>
              </div>
              <div className="hover:underline cursor-pointer group">
                <span className="font-bold !text-black dark:text-white group-hover:text-primary dark:group-hover:text-gray-300 transition-colors">0</span> <span className="!text-black dark:text-gray-400">{t("profile.following")}</span>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 mb-2 w-full md:w-auto mt-4 md:mt-0">
            <Link href="/dashboard/settings/profile" className="flex-1 md:flex-none">
              <Button
                variant="outline"
                className={cn(
                  "w-full font-medium h-10",
                  isDark ? "border-gray-600 bg-[#262626] hover:bg-[#333] text-white" : "border-border/60 bg-white hover:bg-gray-50 text-foreground"
                )}
              >
                {t("profile.editProfile")}
              </Button>
            </Link>
            <Link href="/dashboard/settings/orders" className="flex-1 md:flex-none">
              <Button
                variant="outline"
                className={cn(
                  "w-full font-medium h-10",
                  isDark ? "border-gray-600 bg-[#262626] hover:bg-[#333] text-white" : "border-border/60 bg-white hover:bg-gray-50 text-foreground"
                )}
              >
                {t("profile.manageOrders")}
              </Button>
            </Link>
          </div>
        </div>

        {/* Tabs & Content */}
        <Tabs defaultValue="created" className="w-full mt-12">
          <TabsList className="w-full justify-start h-auto p-0 bg-transparent border-b border-border/40 dark:border-[#262626] rounded-none mb-8">
            <TabsTrigger
              value="created"
              className="px-6 py-3 rounded-none border-b-2 border-transparent data-[state=active]:border-foreground data-[state=active]:border-blue-500 dark:data-[state=active]:border-blue-500 data-[state=active]:bg-transparent data-[state=active]:shadow-none font-medium !text-black dark:text-gray-400 data-[state=active]:!text-black dark:data-[state=active]:text-white text-base transition-all"
            >
              {t("profile.tabs.created")}
            </TabsTrigger>
            <TabsTrigger
              value="joined"
              className="px-6 py-3 rounded-none border-b-2 border-transparent data-[state=active]:border-foreground data-[state=active]:border-blue-500 dark:data-[state=active]:border-blue-500 data-[state=active]:bg-transparent data-[state=active]:shadow-none font-medium !text-black dark:text-gray-400 data-[state=active]:!text-black dark:data-[state=active]:text-white text-base transition-all"
            >
              {t("profile.tabs.joined")}
            </TabsTrigger>
            <TabsTrigger
              value="reviews"
              className="px-6 py-3 rounded-none border-b-2 border-transparent data-[state=active]:border-foreground data-[state=active]:border-blue-500 dark:data-[state=active]:border-blue-500 data-[state=active]:bg-transparent data-[state=active]:shadow-none font-medium !text-black dark:text-gray-400 data-[state=active]:!text-black dark:data-[state=active]:text-white text-base transition-all"
            >
              {t("profile.tabs.reviews")}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="created" className="min-h-[400px] animate-in fade-in-50 duration-500 slide-in-from-bottom-2">
            {/* Filtre: Latest, In progress, Popular, Oldest */}
            <div className="flex flex-wrap gap-2 mb-6">
              {(["latest", "inProgress", "popular", "oldest"] as const).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setCreatedFilter(key)}
                  className={cn(
                    "rounded-lg px-4 py-2 text-sm font-medium transition-colors",
                    createdFilter === key
                      ? isDark
                        ? "bg-gray-700 text-white"
                        : "bg-gray-200 text-foreground"
                      : isDark
                        ? "text-gray-400 hover:bg-gray-800 hover:text-white"
                        : "text-muted-foreground hover:bg-gray-100 hover:text-foreground"
                  )}
                >
                  {key === "latest" && t("profile.filterLatest")}
                  {key === "inProgress" && t("profile.filterInProgress")}
                  {key === "popular" && t("profile.filterPopular")}
                  {key === "oldest" && t("profile.filterOldest")}
                </button>
              ))}
            </div>
            {/* Zoznam zdieľaných postov alebo empty state */}
            {sortedPosts.length === 0 ? (
              <div className={cn("w-full rounded-xl border shadow-sm overflow-hidden", isDark ? "bg-[#171717] border-[#262626]" : "bg-white border-border/40")}>
                <div className="flex flex-col items-center justify-center py-32 text-center px-4">
                  <h3 className={cn("text-2xl font-heading font-semibold mb-3", isDark ? "text-white" : "text-foreground")}>{t("profile.noBusinesses")}</h3>
                  <p className={cn("mb-8 max-w-md text-lg leading-relaxed", isDark ? "text-gray-400" : "text-gray-900")}>
                    {t("profile.noBusinessesDesc")}
                  </p>
                  <Link href="/dashboard/store/new">
                    <Button
                      className={cn(
                        "gap-2 px-8 py-6 text-base rounded-xl shadow-lg hover:shadow-xl transition-all",
                        isDark ? "bg-[#262626] hover:bg-[#333] text-white border-gray-600" : "bg-white border-border hover:bg-gray-50 text-foreground"
                      )}
                    >
                      {t("products.new.createBusiness")}
                    </Button>
                  </Link>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {sortedPosts.map((post) => (
                  <article
                    key={post._id}
                    className={cn(
                      "rounded-xl border p-4 transition-colors",
                      isDark ? "bg-[#171717] border-[#262626]" : "bg-white border-border/40"
                    )}
                  >
                    <div
                      className={cn(
                        "content-editable-body text-base leading-relaxed break-words",
                        isDark ? "text-gray-200" : "text-foreground"
                      )}
                      dangerouslySetInnerHTML={{ __html: post.content || "" }}
                    />
                    {post.mediaUrls?.length ? (
                      <div className="mt-3 rounded-lg overflow-hidden border border-border/40">
                        <img src={post.mediaUrls[0]} alt="" className="w-full max-h-80 object-contain" />
                      </div>
                    ) : null}
                    <div className="flex items-center justify-between mt-3 pt-3 border-t border-border/40">
                      <div className="flex items-center gap-4 text-muted-foreground">
                        <button type="button" className="p-1.5 rounded-full hover:bg-muted transition-colors" aria-label="Like">
                          <Zap className="h-4 w-4" />
                        </button>
                        <button type="button" className="p-1.5 rounded-full hover:bg-muted transition-colors" aria-label="Comment">
                          <MessageCircle className="h-4 w-4" />
                        </button>
                        <button type="button" className="p-1.5 rounded-full hover:bg-muted transition-colors" aria-label="Share">
                          <Share2 className="h-4 w-4" />
                        </button>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <button type="button" className="p-1.5 rounded-full hover:bg-muted transition-colors" aria-label="More">
                              <MoreHorizontal className="h-4 w-4" />
                            </button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent
                            align="end"
                            className="w-56 rounded-xl border border-border bg-white p-1 shadow-lg"
                          >
                            <DropdownMenuItem
                              className="flex cursor-pointer items-center justify-between rounded-lg bg-black text-white hover:bg-black/90 focus:bg-black/90 px-3 py-2.5"
                              onSelect={(e) => {
                                e.preventDefault();
                                setDeleteConfirmId(post._id);
                              }}
                            >
                              <span>{t("common.delete")}</span>
                              <Trash2 className="h-4 w-4 shrink-0" />
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                      <span className={cn("text-sm", isDark ? "text-gray-400" : "text-muted-foreground")}>
                        {formatDistanceToNow(post.createdAt, { addSuffix: true, locale: language === "sk" ? sk : undefined })}
                      </span>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="joined" className="min-h-[400px] animate-in fade-in-50 duration-500 slide-in-from-bottom-2">
            <div className="flex flex-col items-center justify-center py-32 text-center text-gray-900 dark:text-gray-400">
              <p className="text-lg">{t("profile.noCommunities")}</p>
            </div>
          </TabsContent>

          <TabsContent value="reviews" className="min-h-[400px] animate-in fade-in-50 duration-500 slide-in-from-bottom-2">
            <div className="flex flex-col items-center justify-center py-32 text-center text-gray-900 dark:text-gray-400">
              <p className="text-lg">{t("profile.noReviews")}</p>
            </div>
          </TabsContent>
        </Tabs>

      </div>
    </div>
  );
}
