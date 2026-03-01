"use client";

import Link from "next/link";
import { Send } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

export default function CreatePage() {
  const { t } = useLanguage();

  return (
    <div className="flex min-h-full flex-col items-center bg-white p-6 md:p-8">
      <div className="mx-auto flex w-full max-w-2xl flex-col items-center pt-[14.25rem] text-center md:pt-60">
        {/* Titulok – zarovnaný vo výške s položkou Create v sidebari */}
        <h1 className="font-heading text-3xl font-bold leading-tight text-foreground md:text-4xl">
          {t("create.title")}
        </h1>

        {/* Popis */}
        <p className="mt-4 max-w-lg text-base leading-relaxed text-muted-foreground md:text-lg">
          {t("create.description")}
        </p>

        {/* CTA – čierne tlačidlo so zaoblenými rohmi (pill), biela ikona vľavo */}
        <Link
          href="/create/step/1"
          className="mt-8 inline-flex items-center justify-center gap-2 rounded-full bg-black px-8 py-3.5 text-base font-semibold text-white transition-colors hover:bg-black/90"
        >
          <Send className="h-4 w-4 shrink-0" strokeWidth={2} />
          <span>{t("create.createButton")}</span>
        </Link>

        {/* Štatistiky */}
        <div className="mt-12 flex items-center justify-center gap-12">
          <div className="text-center">
            <p className="font-heading text-2xl font-bold text-foreground md:text-3xl">
              $0
            </p>
            <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {t("create.madeByPeople")}
            </p>
          </div>
          <div className="h-8 w-px bg-border/60" />
          <div className="text-center">
            <p className="font-heading text-2xl font-bold text-foreground md:text-3xl">
              0
            </p>
            <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {t("create.usersOnFlodly")}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
