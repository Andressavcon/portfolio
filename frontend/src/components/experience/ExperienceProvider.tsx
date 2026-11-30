"use client";

import { createInstance } from "i18next";
import { createContext, useContext, useState, type ReactNode } from "react";
import { I18nextProvider, initReactI18next } from "react-i18next";

import { storeValue, useStoredValue } from "@/lib/storage";

export type Profile = "quick" | "dev" | "curious";

type Experience = {
	profile: Profile | null;
	chooseProfile: (profile: Profile) => void;
	constructionMode: boolean;
	toggleConstructionMode: () => void;
	introSeen: boolean;
	dismissIntro: () => void;
	  replayIntro: () => void;
};

const PROFILE_KEY = "prova.profile";
const CONSTRUCTION_MODE_KEY = "prova.constructionMode";
const INTRO_KEY = "prova.introSeen";

const ExperienceContext = createContext<Experience | null>(null);

function isProfile(value: string | null): value is Profile {
	return value === "quick" || value === "dev" || value === "curious";
}

type ExperienceProviderProps = {
	lang: string;
	dictionary: Record<string, unknown>;
	children: ReactNode;
};

export function ExperienceProvider({
	lang,
	dictionary,
	children,
}: ExperienceProviderProps) {
	const [i18n] = useState(() => {
		const instance = createInstance();
		instance.use(initReactI18next).init({
			lng: lang,
			resources: { [lang]: { translation: dictionary } },
			interpolation: { escapeValue: false },
			initAsync: false,
		});
		return instance;
	});

	const storedProfile = useStoredValue(PROFILE_KEY);
	const profile = isProfile(storedProfile) ? storedProfile : null;
	const constructionMode = useStoredValue(CONSTRUCTION_MODE_KEY) === "true";
	const introSeen = useStoredValue(INTRO_KEY) === "true";

	const experience: Experience = {
		profile,
		chooseProfile: (next) => storeValue(PROFILE_KEY, next),
		constructionMode,
		toggleConstructionMode: () =>
			storeValue(CONSTRUCTION_MODE_KEY, String(!constructionMode)),
		introSeen,
		dismissIntro: () => storeValue(INTRO_KEY, "true"),
		replayIntro: () => storeValue(INTRO_KEY, "false"),
	};

	return (
		<I18nextProvider i18n={i18n}>
			<ExperienceContext.Provider value={experience}>
				{children}
			</ExperienceContext.Provider>
		</I18nextProvider>
	);
}

export function useExperience(): Experience {
	const context = useContext(ExperienceContext);
	if (!context) {
		throw new Error("useExperience must be used within ExperienceProvider");
	}
	return context;
}
