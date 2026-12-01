"use client";

import { createInstance } from "i18next";
import {
	createContext,
	useContext,
	useEffect,
	useMemo,
	useRef,
	useState,
	type ReactNode,
} from "react";
import { I18nextProvider, initReactI18next } from "react-i18next";

import { INTRO_KEY } from "@/lib/intro";
import { storeValue, useStoredValue } from "@/lib/storage";

export type Profile = "quick" | "dev" | "curious";

type VerifiedMap = Record<string, string>;

type Experience = {
	profile: Profile | null;
	chooseProfile: (profile: Profile) => void;
	constructionMode: boolean;
	toggleConstructionMode: () => void;
	introSeen: boolean;
	dismissIntro: () => void;
	replayIntro: () => void;
	verified: string[];
	verifiedAt: VerifiedMap;
	markVerified: (slug: string) => void;
};

const PROFILE_KEY = "prova.profile";
const CONSTRUCTION_MODE_KEY = "prova.constructionMode";
const VERIFIED_KEY = "prova.verified";

const ExperienceContext = createContext<Experience | null>(null);

function isProfile(value: string | null): value is Profile {
	return value === "quick" || value === "dev" || value === "curious";
}

function parseVerified(raw: string | null): VerifiedMap {
	if (!raw) return {};
	try {
		const value: unknown = JSON.parse(raw);
		if (Array.isArray(value)) {
			return Object.fromEntries(
				value
					.filter((item): item is string => typeof item === "string")
					.map((slug) => [slug, ""]),
			);
		}
		if (value && typeof value === "object") {
			return Object.fromEntries(
				Object.entries(value).filter(
					(entry): entry is [string, string] => typeof entry[1] === "string",
				),
			);
		}
		return {};
	} catch {
		return {};
	}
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
			react: { bindI18nStore: "added" },
			initAsync: false,
		});
		return instance;
	});

	const loadedRef = useRef(dictionary);

	useEffect(() => {
		if (loadedRef.current === dictionary && i18n.language === lang) return;
		loadedRef.current = dictionary;
		i18n.addResourceBundle(lang, "translation", dictionary, false, true);
		if (i18n.language !== lang) void i18n.changeLanguage(lang);
	}, [i18n, lang, dictionary]);

	const storedProfile = useStoredValue(PROFILE_KEY);
	const profile = isProfile(storedProfile) ? storedProfile : null;
	const constructionMode = useStoredValue(CONSTRUCTION_MODE_KEY) === "true";
	const introSeen = useStoredValue(INTRO_KEY) === "true";
	const verifiedRaw = useStoredValue(VERIFIED_KEY);
	const verifiedAt = useMemo(() => parseVerified(verifiedRaw), [verifiedRaw]);
	const verified = useMemo(() => Object.keys(verifiedAt), [verifiedAt]);

	const experience: Experience = {
		profile,
		chooseProfile: (next) => storeValue(PROFILE_KEY, next),
		constructionMode,
		toggleConstructionMode: () =>
			storeValue(CONSTRUCTION_MODE_KEY, String(!constructionMode)),
		introSeen,
		dismissIntro: () => storeValue(INTRO_KEY, "true"),
		replayIntro: () => storeValue(INTRO_KEY, "false"),
		verified,
		verifiedAt,
		markVerified: (slug) => {
			if (slug in verifiedAt) return;
			storeValue(
				VERIFIED_KEY,
				JSON.stringify({ ...verifiedAt, [slug]: new Date().toISOString() }),
			);
		},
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
