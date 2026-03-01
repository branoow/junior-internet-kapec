"use client";

import { useState } from "react";
import { Search, SquarePen, Users, ChevronRight, MessageCircle } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

/** Odporúčaní používatelia – neskôr z databázy */
const SUGGESTED_USERS: { id: string; name: string; username: string; avatarUrl?: string }[] = [];

export default function MessagesPage() {
  const { t } = useLanguage();
  const [newMessageOpen, setNewMessageOpen] = useState(false);
  const [searchTo, setSearchTo] = useState("");
  const [filter, setFilter] = useState<"unread" | "requests">("unread");
  const [requestsCount] = useState(0);

  return (
    <div className="flex h-full min-h-[calc(100vh-0px)] bg-white">
      {/* Ľavý panel – zoznam konverzácií */}
      <aside className="flex w-full flex-col border-r border-border/50 bg-white md:w-[360px] md:max-w-[360px] shrink-0">
        {/* Search + New message */}
        <div className="flex items-center gap-2 border-b border-border/50 p-3">
          <div className="relative flex-1 min-w-0">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              placeholder={t("messages.search")}
              className="w-full rounded-lg border border-border/60 bg-gray-50/80 py-2.5 pl-9 pr-3 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
              aria-label={t("messages.search")}
            />
          </div>
          <button
            type="button"
            onClick={() => setNewMessageOpen(true)}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border/60 bg-white text-foreground hover:bg-gray-100 transition-colors"
            title={t("messages.newMessage")}
            aria-label={t("messages.newMessage")}
          >
            <SquarePen className="h-4 w-4" />
          </button>
        </div>

        {/* Filtre: Unread | Requests */}
        <div className="flex gap-1 border-b border-border/50 px-3 py-2">
          <button
            type="button"
            onClick={() => setFilter("unread")}
            className={cn(
              "rounded-lg px-3 py-1.5 text-sm font-medium transition-colors",
              filter === "unread"
                ? "bg-gray-100 text-foreground"
                : "text-muted-foreground hover:bg-gray-50 hover:text-foreground"
            )}
          >
            {t("messages.unread")}
          </button>
          <button
            type="button"
            onClick={() => setFilter("requests")}
            className={cn(
              "rounded-lg px-3 py-1.5 text-sm font-medium transition-colors flex items-center gap-1.5",
              filter === "requests"
                ? "bg-gray-100 text-foreground"
                : "text-muted-foreground hover:bg-gray-50 hover:text-foreground"
            )}
          >
            {t("messages.requests")}
            {requestsCount > 0 && (
              <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive/90 px-1.5 text-[10px] font-medium text-white">
                {requestsCount}
              </span>
            )}
          </button>
        </div>

        {/* Zoznam konverzácií – zatiaľ prázdny */}
        <div className="flex-1 overflow-y-auto p-2">
          <p className="py-6 text-center text-sm text-muted-foreground">
            {t("messages.noConversations")}
          </p>
        </div>
      </aside>

      {/* Pravý panel – výber konverzácie / chat */}
      <section className="flex flex-1 items-center justify-center p-6">
        <div className="w-full max-w-md rounded-2xl border border-border/50 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gray-100 text-muted-foreground">
            <MessageCircle className="h-8 w-8" strokeWidth={1.5} />
          </div>
          <h2 className="font-heading text-xl font-bold text-foreground">{t("messages.selectMessage")}</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {t("messages.selectMessageDesc")}
          </p>
        </div>
      </section>

      {/* Popup: New message */}
      <Dialog open={newMessageOpen} onOpenChange={setNewMessageOpen}>
        <DialogContent className="sm:max-w-md bg-white rounded-2xl border border-border">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-foreground">{t("messages.newMessage")}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            {/* To: Search users */}
            <div>
              <label htmlFor="new-msg-to" className="mb-1.5 block text-sm font-medium text-foreground">
                {t("messages.to")}
              </label>
              <input
                id="new-msg-to"
                type="text"
                placeholder={t("messages.searchUsers")}
                value={searchTo}
                onChange={(e) => setSearchTo(e.target.value)}
                className="w-full rounded-lg border border-border/60 bg-gray-50/80 px-3 py-2.5 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>

            {/* Create a group chat */}
            <button
              type="button"
              className="flex w-full items-center justify-between rounded-lg border border-border/50 bg-white px-3 py-2.5 text-left text-sm text-foreground hover:bg-gray-50 transition-colors"
            >
              <span className="flex items-center gap-2">
                <Users className="h-4 w-4 text-muted-foreground" />
                {t("messages.createGroupChat")}
              </span>
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            </button>

            {/* Suggested */}
            <div>
              <h3 className="mb-2 text-sm font-medium text-muted-foreground">{t("messages.suggested")}</h3>
              {SUGGESTED_USERS.length === 0 ? (
                <p className="py-4 text-center text-sm text-muted-foreground">
                  {t("messages.noSuggested")}
                </p>
              ) : (
                <ul className="space-y-0.5">
                  {SUGGESTED_USERS.map((u) => (
                    <li key={u.id}>
                      <button
                        type="button"
                        className="flex w-full items-center gap-3 rounded-lg px-2 py-2.5 text-left text-sm hover:bg-gray-100 transition-colors"
                        onClick={() => {
                          setNewMessageOpen(false);
                        }}
                      >
                        <Avatar className="h-9 w-9 shrink-0">
                          {u.avatarUrl && <AvatarImage src={u.avatarUrl} alt="" />}
                          <AvatarFallback className="bg-gray-200 text-xs text-foreground">
                            {u.name.slice(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0 flex-1 text-left">
                          <span className="font-medium text-foreground">{u.name}</span>
                          <span className="ml-1 text-muted-foreground">@{u.username}</span>
                        </div>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
