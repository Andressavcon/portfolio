"use client";

import {
	useEffect,
	useLayoutEffect,
	useRef,
	useState,
	type CSSProperties,
	type MouseEvent,
	type PointerEvent,
	type ReactNode,
} from "react";
import { useTranslation } from "react-i18next";
import { usePathname } from "next/navigation";

import { markIntroPending, shouldSkipIntro } from "@/lib/intro";
import { useHydrated } from "@/lib/useHydrated";
import { useScrambleText } from "@/lib/useScrambleText";

import { useExperience, type Profile } from "./ExperienceProvider";

type ProfileOption = {
	id: Profile;
	color: string;
	icon: ReactNode;
	outline?: boolean;
};

type Burst = { option: ProfileOption; x: number; y: number };

const OPTIONS: ProfileOption[] = [
	{
		id: "quick",
		color: "--color-brand-amber",
		icon: <path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z" />,
	},
	{
		id: "dev",
		color: "--color-brand-lime",
		icon: <path d="m8 9-4 3 4 3M16 9l4 3-4 3M14 5l-4 14" />,
	},
	{
		id: "curious",
		color: "--color-brand-ivory",
		icon: (
			<path d="M12 22V12m0 0C12 7 8.5 5 4 5c0 4.5 3 7 8 7Zm0 0c0-4 3-6.5 8-6.5 0 4-3 6.5-8 6.5Z" />
		),
		outline: true,
	},
];

const AUTOPLAY_INTERVAL = 1800;
const STAGE_EASING = "cubic-bezier(0.76, 0, 0.24, 1)";

function prefersReducedMotion() {
	return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function revealSite() {
	delete document.documentElement.dataset.intro;
}

export function ProfileGate() {
	const hydrated = useHydrated();
	const pathname = usePathname();
	const { introSeen } = useExperience();

	useLayoutEffect(markIntroPending, []);

	if (!hydrated || introSeen || shouldSkipIntro(pathname)) return null;
	return <Gate />;
}

function Gate() {
	const { t } = useTranslation();
	const { chooseProfile, dismissIntro } = useExperience();
	const dialogRef = useRef<HTMLDialogElement>(null);
	const titleRef = useRef<HTMLHeadingElement>(null);
	const burstRef = useRef<HTMLDivElement>(null);
	const [highlighted, setHighlighted] = useState<Profile | null>(null);
	const [autoplay, setAutoplay] = useState(true);
	const [burst, setBurst] = useState<Burst | null>(null);
	const [leaving, setLeaving] = useState(false);

	const question = t("experience.question");
	const scrambled = useScrambleText(question.toUpperCase(), 300);
	const realWords = question.toUpperCase().split(" ");
	const scrambledWords = scrambled.split(" ");
	const lit = OPTIONS.find((option) => option.id === highlighted);

	useEffect(() => {
		const dialog = dialogRef.current;
		if (dialog && !dialog.open) dialog.showModal();
		titleRef.current?.focus();
	}, []);

	useEffect(() => {
		const root = document.documentElement;
		const previousOverflow = root.style.overflow;
		const previousOverscroll = root.style.overscrollBehavior;
		root.style.overflow = "hidden";
		root.style.overscrollBehavior = "none";
		return () => {
			root.style.overflow = previousOverflow;
			root.style.overscrollBehavior = previousOverscroll;
		};
	}, []);

	useEffect(() => {
		if (leaving) revealSite();
	}, [leaving]);

	useEffect(() => {
		if (!autoplay || burst || prefersReducedMotion()) return;
		const interval = window.setInterval(() => {
			setHighlighted((current) => {
				const index = OPTIONS.findIndex((option) => option.id === current);
				return OPTIONS[(index + 1) % OPTIONS.length].id;
			});
		}, AUTOPLAY_INTERVAL);
		return () => window.clearInterval(interval);
	}, [autoplay, burst]);

	useEffect(() => {
		const element = burstRef.current;
		if (!burst || !element) return;
		const shape = (radius: string) =>
			`circle(${radius} at ${burst.x}px ${burst.y}px)`;
		const animation = element.animate(
			[{ clipPath: shape("0px") }, { clipPath: shape("150%") }],
			{ duration: 700, easing: STAGE_EASING, fill: "forwards" },
		);
		animation.finished.then(() => setLeaving(true)).catch(() => {});
		return () => animation.cancel();
	}, [burst]);

	function takeControl(id: Profile) {
		setAutoplay(false);
		setHighlighted(id);
	}

	function closeNow() {
		revealSite();
		dismissIntro();
	}

	function skip() {
		if (prefersReducedMotion()) {
			closeNow();
			return;
		}
		setLeaving(true);
	}

	function choose(option: ProfileOption, event: MouseEvent<HTMLButtonElement>) {
		if (burst) return;
		chooseProfile(option.id);
		setHighlighted(option.id);
		if (prefersReducedMotion()) {
			closeNow();
			return;
		}
		const rect = event.currentTarget.getBoundingClientRect();
		const fromKeyboard = event.detail === 0;
		setBurst({
			option,
			x: fromKeyboard ? rect.left + rect.width / 2 : event.clientX,
			y: fromKeyboard ? rect.top + rect.height / 2 : event.clientY,
		});
	}

	function followPointer(event: PointerEvent<HTMLDialogElement>) {
		const dialog = dialogRef.current;
		if (!dialog || event.pointerType !== "mouse") return;
		dialog.style.setProperty("--spot-x", `${event.clientX}px`);
		dialog.style.setProperty("--spot-y", `${event.clientY}px`);
	}

	return (
		<dialog
			ref={dialogRef}
			aria-labelledby="profile-gate-title"
			onCancel={(event) => {
				event.preventDefault();
				skip();
			}}
			onPointerMove={followPointer}
			onTransitionEnd={(event) => {
				if (leaving && event.target === event.currentTarget) dismissIntro();
			}}
			className={`fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-hidden overscroll-none bg-brand-charcoal p-0 text-brand-ivory transition duration-700 ease-[cubic-bezier(0.76,0,0.24,1)] backdrop:bg-transparent starting:opacity-0 motion-reduce:transition-none ${
				leaving ? "-translate-y-full" : ""
			}`}
		>
			{OPTIONS.map(({ id, color }) => (
				<div
					key={id}
					aria-hidden
					className="pointer-events-none fixed inset-0 transition-opacity duration-700 motion-reduce:transition-none"
					style={{
						opacity: highlighted === id ? 1 : 0,
						background: `radial-gradient(circle at var(--spot-x, 75%) var(--spot-y, 60%), color-mix(in oklab, var(${color}) 18%, transparent), transparent 60%)`,
					}}
				/>
			))}

			<div className="shell relative flex min-h-dvh flex-col py-6 md:py-12">
				<div className="flex justify-end">
					<button
						type="button"
						onClick={skip}
						className="font-mono text-xs uppercase tracking-[0.3em] text-brand-mist transition-colors hover:text-brand-ivory focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-amber"
					>
						{t("experience.skip")} →
					</button>
				</div>

				<h2
					id="profile-gate-title"
					ref={titleRef}
					tabIndex={-1}
					className="mt-6 font-display text-[clamp(2.5rem,min(15vw,8vh),5rem)] font-medium uppercase leading-[0.95] tracking-tight outline-none lg:mt-4 lg:text-[clamp(3rem,min(6vw,11vh),7rem)]"
				>
					<span className="sr-only">{question}</span>
					<span aria-hidden>
						{realWords.map((word, index) => (
							<span key={index}>
								<span
									className={`relative inline-block ${
										index === realWords.length - 1 ? "text-brand-amber" : ""
									}`}
								>
									<span className="invisible">{word}</span>
									<span className="absolute inset-0 overflow-hidden whitespace-nowrap">
										{scrambledWords[index]}
									</span>
								</span>
								{index < realWords.length - 1 ? " " : ""}
							</span>
						))}
					</span>
				</h2>

				<p className="sr-only">{t("experience.subtitle")}</p>
				<p
					aria-hidden
					className="mt-4 min-h-12 max-w-md text-brand-mist lg:mt-6"
				>
					<span
						key={highlighted ?? "subtitle"}
						className="block transition duration-500 starting:translate-y-1 starting:opacity-0 motion-reduce:transition-none"
					>
						{lit
							? t(`experience.profiles.${lit.id}.description`)
							: t("experience.subtitle")}
					</span>
				</p>

				<ul
					className="mt-auto pt-6 lg:pt-10"
					onMouseLeave={() => setHighlighted(null)}
				>
					{OPTIONS.map((option, index) => {
						const isLit = highlighted === option.id;
						const dimmed = !autoplay && highlighted !== null && !isLit;
						const texture = Array.from(
							{ length: 8 },
							() => `${t(`experience.profiles.${option.id}.texture`)} · `,
						).join("");

						return (
							<li
								key={option.id}
								style={{ "--accent": `var(${option.color})` } as CSSProperties}
								className="relative overflow-hidden border-t border-brand-line last:border-b"
							>
								<span
									aria-hidden
									className={`pointer-events-none absolute inset-x-0 bottom-1.5 flex overflow-hidden transition-opacity duration-700 [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)] motion-reduce:transition-none ${
										isLit ? "text-(--accent) opacity-35" : "opacity-0"
									}`}
								>
									<span
										className={`flex shrink-0 animate-marquee whitespace-nowrap font-mono text-[11px] tracking-[0.25em] motion-reduce:animate-none ${
											index % 2 === 1 ? "[animation-direction:reverse]" : ""
										}`}
									>
										<span>{texture}</span>
										<span>{texture}</span>
									</span>
								</span>

								<button
									type="button"
									onClick={(event) => choose(option, event)}
									onMouseEnter={() => takeControl(option.id)}
									onFocus={() => takeControl(option.id)}
									className={`group relative flex w-full items-baseline gap-4 pt-3 pb-6 text-left transition-opacity duration-500 focus-visible:outline-none motion-reduce:transition-none lg:gap-6 lg:pt-3 lg:pb-6 ${
										dimmed ? "opacity-30" : "opacity-100"
									}`}
								>
									<span
										className={`flex w-10 shrink-0 items-center gap-2 font-mono text-xs transition-colors duration-500 lg:w-14 ${
											isLit ? "text-(--accent)" : "text-brand-mist"
										}`}
									>
										0{index + 1}
										<svg
											aria-hidden
											viewBox="0 0 24 24"
											className="h-4 w-4"
											fill="none"
											stroke="currentColor"
											strokeWidth="1.75"
											strokeLinecap="round"
											strokeLinejoin="round"
										>
											{option.icon}
										</svg>
									</span>

									<span className="min-w-0 flex-1">
										<span
											className={`block font-display text-[clamp(1.5rem,min(8vw,4.5vh),4.5rem)] font-medium uppercase leading-[1.05] tracking-tight decoration-2 underline-offset-8 transition-colors duration-500 group-focus-visible:underline lg:whitespace-nowrap lg:text-[clamp(2rem,min(4.6vw,9vh),5.5rem)] ${
												isLit
													? option.outline
														? "text-transparent [-webkit-text-stroke:2px_var(--color-brand-ivory)]"
														: "text-(--accent)"
													: ""
											}`}
										>
											{t(`experience.profiles.${option.id}.title`)}
										</span>
										<span className="sr-only">
											{t(`experience.profiles.${option.id}.description`)}
										</span>
									</span>

									<span
										aria-hidden
										className={`self-center font-display text-2xl text-(--accent) transition duration-500 motion-reduce:transition-none lg:text-4xl ${
											isLit
												? "translate-x-0 opacity-100"
												: "-translate-x-3 opacity-0"
										}`}
									>
										→
									</span>
								</button>
							</li>
						);
					})}
				</ul>
			</div>

			<div
				ref={burstRef}
				aria-hidden
				className="pointer-events-none fixed inset-0 z-10 flex items-center justify-center p-8 text-center text-brand-charcoal"
				style={{
					clipPath: "circle(0px at 50% 50%)",
					backgroundColor: burst ? `var(${burst.option.color})` : "transparent",
				}}
			>
				{burst && (
					<span
						className={
							burst.option.outline
								? "font-serif text-[clamp(2.5rem,10vw,7rem)] italic leading-none"
								: "font-display text-[clamp(2rem,8vw,6rem)] font-medium uppercase leading-none tracking-tight"
						}
					>
						{t(`experience.profiles.${burst.option.id}.title`)} →
					</span>
				)}
			</div>
		</dialog>
	);
}
