"use client";

import Link from "next/link";
import { useRef, type ReactNode } from "react";
import { useTranslation } from "react-i18next";

import { useExperience, type Profile } from "./ExperienceProvider";

export const PROFILE_MENU_ID = "profile-menu";

const PROFILES: Profile[] = ["quick", "dev", "curious"];

const ITEM =
  "w-full rounded-xl px-4 py-3 text-left font-mono text-xs uppercase tracking-[0.2em] text-brand-mist transition-colors hover:bg-white/5 hover:text-brand-ivory focus-visible:outline-2 focus-visible:outline-brand-amber";

export function ProfileTrigger({ compact = false }: { compact?: boolean }) {
  const { t } = useTranslation();
  const { profile } = useExperience();

  const full = profile
    ? t(`experience.profiles.${profile}.title`)
    : t("experience.noProfile");
  const short = profile
    ? t(`experience.profiles.${profile}.short`)
    : t("experience.noProfile");

  return (
    <button
      type="button"
      popoverTarget={PROFILE_MENU_ID}
      aria-label={`${t("experience.viewAs")}: ${full}`}
      className="whitespace-nowrap font-mono text-xs uppercase tracking-[0.2em] text-brand-mist transition-colors hover:text-brand-ivory focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-amber"
    >
      <span className={compact ? "hidden lg:inline" : "hidden sm:inline"}>
        {t("experience.viewAs")}:{" "}
      </span>
      <span
        className={`text-brand-ivory ${compact ? "lg:hidden" : "sm:hidden"}`}
      >
        {short}
      </span>
      <span
        className={`hidden text-brand-ivory ${compact ? "lg:inline" : "sm:inline"}`}
      >
        {full}
      </span>{" "}
      ▾
    </button>
  );
}

export function ProfileMenu({ languages }: { languages?: ReactNode }) {
  const { t, i18n } = useTranslation();
  const { profile, chooseProfile, replayIntro } = useExperience();
  const menuRef = useRef<HTMLDivElement>(null);

  function select(next: Profile) {
    chooseProfile(next);
    menuRef.current?.hidePopover();
  }

  function replay() {
    menuRef.current?.hidePopover();
    replayIntro();
  }

  return (
    <div
      id={PROFILE_MENU_ID}
      ref={menuRef}
      popover="auto"
      className="inset-auto top-20 right-6 m-0 w-72 max-w-[calc(100vw-3rem)] rounded-2xl border border-brand-line bg-brand-graphite p-2 text-brand-ivory opacity-0 transition-all transition-discrete duration-300 -translate-y-1 open:translate-y-0 open:opacity-100 starting:open:-translate-y-1 starting:open:opacity-0 motion-reduce:transition-none md:right-14"
    >
      <ul>
        {PROFILES.map((id) => {
          const isCurrent = profile === id;
          return (
            <li key={id}>
              <button
                type="button"
                onClick={() => select(id)}
                aria-current={isCurrent ? "true" : undefined}
                className={`flex w-full items-center justify-between rounded-xl px-4 py-3 text-left font-display text-sm uppercase transition-colors hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-brand-amber ${
                  isCurrent ? "text-brand-amber" : ""
                }`}
              >
                {t(`experience.profiles.${id}.title`)}
                {isCurrent && <span aria-hidden>●</span>}
              </button>
            </li>
          );
        })}
      </ul>

      <div className="my-2 border-t border-brand-line" />
      <button type="button" onClick={replay} className={ITEM}>
        ↺ {t("experience.replayIntro")}
      </button>
      <Link
        href={`/${i18n.language}/resumo`}
        className={`block ${ITEM}`}
        onClick={() => menuRef.current?.hidePopover()}
      >
        → {t("home.summary")}
      </Link>

      {languages && (
        <div className="mt-2 border-t border-brand-line px-4 pt-4 pb-2 sm:hidden">
          {languages}
        </div>
      )}
    </div>
  );
}
