"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";

import { PLATE_ID } from "@/components/ConstructionPlate";
import {
  useExperience,
  type Profile,
} from "@/components/experience/ExperienceProvider";
import {
  PROFILE_MENU_ID,
  ProfileTrigger,
} from "@/components/experience/ProfileSwitcher";
import { Sheet } from "@/components/sheet/Sheet";
import { useHistorySheet } from "@/components/sheet/useHistorySheet";
import { claimProgress } from "@/lib/claims";

const MOBILE = "(max-width: 767px)";
const PROFILES: Profile[] = ["quick", "dev", "curious"];
const CLAIMS = claimProgress();
const SHEET_TITLE = "menu-sheet-title";

const LABEL =
  "font-mono text-[11px] uppercase tracking-[0.2em] text-brand-mist";
const ROW =
  "flex min-h-12 w-full items-center justify-between rounded-xl px-3 text-left transition-colors hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-brand-amber";

function hidePopover(id: string) {
  const element = document.getElementById(id);
  if (element?.matches(":popover-open")) element.hidePopover();
}

type TopPillProps = {
  languages: ReactNode;
  sheetLanguages: ReactNode;
};

export function TopPill({ languages, sheetLanguages }: TopPillProps) {
  const { t, i18n } = useTranslation();
  const { profile, chooseProfile, replayIntro } = useExperience();
  const sentinelRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const wasOpenRef = useRef(false);
  const [shown, setShown] = useState(false);
  const sheet = useHistorySheet<true>(MOBILE);
  const sheetOpen = sheet.value !== null;

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;
    const observer = new IntersectionObserver(([entry]) =>
      setShown(!entry.isIntersecting),
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.toggleAttribute("data-pill", shown);
    if (!shown) {
      hidePopover(PLATE_ID);
      hidePopover(PROFILE_MENU_ID);
    }
    return () => root.removeAttribute("data-pill");
  }, [shown]);

  useEffect(() => {
    if (sheetOpen) wasOpenRef.current = true;
    else if (wasOpenRef.current) {
      wasOpenRef.current = false;
      menuButtonRef.current?.focus();
    }
  }, [sheetOpen]);

  function select(next: Profile) {
    chooseProfile(next);
    sheet.close();
  }

  function replay() {
    sheet.close();
    replayIntro();
  }

  return (
    <>
      <div
        ref={sentinelRef}
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[50svh]"
      />

      <nav
        aria-label={t("topbar.label")}
        inert={!shown}
        className={`fixed inset-x-0 top-(--pill-top) z-40 mx-auto flex h-(--pill-h) w-[calc(100vw-2*var(--gutter))] items-center justify-between gap-3 rounded-full border border-brand-line bg-brand-graphite/75 pr-1.5 pl-3 shadow-lg shadow-black/40 backdrop-blur-md transition duration-300 ease-out motion-reduce:transition-none md:w-fit md:gap-5 md:pr-4 ${
          shown
            ? "translate-y-0 opacity-100"
            : "-translate-y-[calc(100%+var(--pill-top))] opacity-0 motion-reduce:translate-y-0"
        }`}
      >
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0 })}
          aria-label={t("topbar.top")}
          className="grid h-9 w-9 shrink-0 place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-brand-amber"
        >
          <Image
            src="/brand/av-logo.svg"
            alt=""
            width={24}
            height={24}
            className="h-6 w-6"
          />
        </button>

        <button
          type="button"
          popoverTarget={PLATE_ID}
          aria-label={t("topbar.progress", {
            live: CLAIMS.live,
            total: CLAIMS.total,
          })}
          className="flex min-h-11 min-w-0 items-center gap-2.5 rounded-full px-2 font-mono text-[11px] tracking-[0.15em] text-brand-ivory uppercase transition-colors hover:text-brand-amber focus-visible:outline-2 focus-visible:outline-brand-amber"
        >
          <span
            aria-hidden
            className="relative h-1 w-12 shrink-0 overflow-hidden rounded-full bg-brand-line sm:w-20"
          >
            <span
              className="absolute inset-y-0 left-0 rounded-full bg-brand-amber"
              style={{ width: `${CLAIMS.ratio * 100}%` }}
            />
          </span>
          <span aria-hidden className="whitespace-nowrap tabular-nums">
            {CLAIMS.live}/{CLAIMS.total}
            <span className="hidden min-[360px]:inline">
              {" "}
              {t("topbar.live")}
            </span>
          </span>
        </button>

        <div className="hidden items-center gap-5 md:flex">
          <span aria-hidden className="h-4 w-px bg-brand-line" />
          <ProfileTrigger compact />
          <span aria-hidden className="h-4 w-px bg-brand-line" />
          {languages}
        </div>

        <button
          ref={menuButtonRef}
          type="button"
          onClick={() => sheet.open(true)}
          aria-label={t("topbar.menu")}
          aria-haspopup="dialog"
          aria-expanded={sheetOpen}
          className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-brand-ivory transition-colors hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-brand-amber md:hidden"
        >
          <svg
            aria-hidden
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            className="h-4 w-4"
          >
            <path d="M2.5 4.5h11M2.5 8h11M2.5 11.5h11" />
          </svg>
        </button>
      </nav>

      <Sheet
        open={sheetOpen}
        titleId={SHEET_TITLE}
        closeLabel={t("claimsSection.close")}
        onRequestClose={sheet.close}
      >
        <h2 id={SHEET_TITLE} className={LABEL}>
          {t("topbar.menu")}
        </h2>

        <p className={`mt-5 ${LABEL}`}>{t("experience.viewAs")}</p>
        <ul className="mt-2 -mx-3">
          {PROFILES.map((id) => {
            const isCurrent = profile === id;
            return (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => select(id)}
                  aria-current={isCurrent ? "true" : undefined}
                  className={`${ROW} font-display text-sm uppercase ${
                    isCurrent ? "text-brand-amber" : "text-brand-ivory"
                  }`}
                >
                  {t(`experience.profiles.${id}.title`)}
                  {isCurrent && <span aria-hidden>●</span>}
                </button>
              </li>
            );
          })}
        </ul>

        <div className="mt-4 flex items-center justify-between gap-4 border-t border-brand-line pt-4">
          <p className={LABEL}>{t("languages.label")}</p>
          <div onClickCapture={sheet.leave}>{sheetLanguages}</div>
        </div>

        <div className="mt-4 border-t border-brand-line pt-2">
          <div className="-mx-3">
            <button
              type="button"
              onClick={replay}
              className={`${ROW} font-mono text-xs tracking-[0.2em] text-brand-mist uppercase`}
            >
              ↺ {t("experience.replayIntro")}
            </button>
            <Link
              href={`/${i18n.language}/resumo`}
              replace
              onClick={sheet.leave}
              className={`${ROW} font-mono text-xs tracking-[0.2em] text-brand-mist uppercase`}
            >
              → {t("home.summary")}
            </Link>
          </div>
        </div>
      </Sheet>
    </>
  );
}
