"use client";

import { useTranslation } from "react-i18next";

import { useExperience } from "./ExperienceProvider";

export function ProfileGreeting() {
  const { t } = useTranslation();
  const { profile } = useExperience();

  return (
    <div aria-live="polite" className="min-h-6">
      {profile && (
        <p
          key={profile}
          className="font-mono text-sm text-brand-amber transition duration-700 starting:translate-y-1 starting:opacity-0 motion-reduce:transition-none"
        >
          → {t("experience.intro", { context: profile })}
        </p>
      )}
    </div>
  );
}