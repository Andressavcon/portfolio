"use client";

import {
	useEffect,
	useRef,
	useState,
	type CSSProperties,
	type ReactNode,
} from "react";
import { useTranslation } from "react-i18next";

import { useHydrated } from "@/lib/useHydrated";

import { useExperience, type Profile } from "./ExperienceProvider";

type ProfileOption = { id: Profile; color: string; icon: ReactNode };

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
		color: "--color-brand-cyan",
		icon: (
			<path d="M12 22V12m0 0C12 7 8.5 5 4 5c0 4.5 3 7 8 7Zm0 0c0-4 3-6.5 8-6.5 0 4-3 6.5-8 6.5Z" />
		),
	},
];

export function ProfileGate() {
	const hydrated = useHydrated();
	const { introSeen } = useExperience();

	if (!hydrated || introSeen) return null;
	return <Gate />;
}

function Gate() {
	const { t } = useTranslation();
	const { chooseProfile, dismissIntro } = useExperience();
	const dialogRef = useRef<HTMLDialogElement>(null);
	const titleRef = useRef<HTMLHeadingElement>(null);
	const [highlighted, setHighlighted] = useState<Profile | null>(null);
	const [leaving, setLeaving] = useState(false);

	useEffect(() => {
		const dialog = dialogRef.current;
		if (dialog && !dialog.open) dialog.showModal();
		titleRef.current?.focus();
	}, []);

	function leave() {
		if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
			dismissIntro();
			return;
		}
		setLeaving(true);
	}

	function choose(id: Profile) {
		chooseProfile(id);
		leave();
	}

	return (
		<dialog
			ref={dialogRef}
			aria-labelledby="profile-gate-title"
			onCancel={(event) => {
				event.preventDefault();
				leave();
			}}
			onTransitionEnd={(event) => {
				if (leaving && event.target === event.currentTarget) dismissIntro();
			}}
			className={`fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none overflow-y-auto overscroll-contain bg-brand-charcoal p-0 text-brand-ivory transition duration-700 ease-[cubic-bezier(0.76,0,0.24,1)] backdrop:bg-transparent starting:opacity-0 motion-reduce:transition-none ${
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
						background: `radial-gradient(circle at 75% 55%, color-mix(in oklab, var(${color}) 22%, transparent), transparent 65%)`,
					}}
				/>
			))}

			<div className="relative mx-auto flex min-h-dvh max-w-7xl flex-col gap-10 px-6 py-8 md:px-14 md:py-12">
				<header className="flex items-start justify-between gap-6">
					<div className="space-y-3">
						<h2
							id="profile-gate-title"
							ref={titleRef}
							tabIndex={-1}
							className="font-mono text-xs uppercase tracking-[0.3em] text-brand-amber outline-none"
						>
							{t("experience.question")}
						</h2>
						<p className="max-w-md text-brand-mist">
							{t("experience.subtitle")}
						</p>
					</div>
					<button
						type="button"
						onClick={leave}
						className="shrink-0 font-mono text-xs uppercase tracking-[0.3em] text-brand-mist transition-colors hover:text-brand-ivory focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-amber"
					>
						{t("experience.skip")} →
					</button>
				</header>

				<div className="flex flex-1 flex-col lg:my-auto lg:flex-none">
					<ul
						className="flex flex-1 flex-col gap-3 sm:gap-4 lg:block lg:flex-none lg:space-y-1"
						onMouseLeave={() => setHighlighted(null)}
					>
						{OPTIONS.map(({ id, color, icon }, index) => {
							const dimmed = highlighted !== null && highlighted !== id;
							return (
								<li key={id} className="flex flex-1 lg:block">
									<button
										type="button"
										onClick={() => choose(id)}
										onMouseEnter={() => setHighlighted(id)}
										onFocus={() => setHighlighted(id)}
										style={{ "--accent": `var(${color})` } as CSSProperties}
										className={`group relative grid w-full grid-cols-[1fr_auto] grid-rows-[auto_1fr] gap-6 overflow-hidden rounded-3xl border border-brand-line bg-white/2 p-5 text-left transition duration-500 ease-out focus-visible:border-(--accent) focus-visible:outline-none active:scale-[0.98] motion-reduce:transition-none sm:p-8 lg:flex lg:items-baseline lg:overflow-visible lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0 lg:active:scale-100 ${
											dimmed ? "opacity-20" : "opacity-100"
										}`}
									>
										<span
											aria-hidden
											className="pointer-events-none absolute inset-0 lg:hidden"
											style={{
												background:
													"radial-gradient(circle at 100% 0%, color-mix(in oklab, var(--accent) 24%, transparent), transparent 65%)",
											}}
										/>

										<span className="relative col-start-1 row-start-1 flex items-center gap-2 font-mono text-xs text-brand-mist lg:w-14 lg:shrink-0">
											0{index + 1}
											<svg
												aria-hidden
												viewBox="0 0 24 24"
												className="h-4 w-4 text-(--accent) transition-colors duration-500 lg:text-current lg:group-hover:text-(--accent) lg:group-focus-visible:text-(--accent)"
												fill="none"
												stroke="currentColor"
												strokeWidth="1.75"
												strokeLinecap="round"
												strokeLinejoin="round"
											>
												{icon}
											</svg>
										</span>

										<span
											aria-hidden
											className="relative col-start-2 row-start-1 font-display text-2xl leading-none text-(--accent) transition duration-500 motion-reduce:transition-none lg:order-last lg:-translate-x-4 lg:self-center lg:text-4xl lg:opacity-0 lg:group-hover:translate-x-0 lg:group-hover:opacity-100 lg:group-focus-visible:translate-x-0 lg:group-focus-visible:opacity-100"
										>
											→
										</span>

										<span className="relative col-span-2 row-start-2 min-w-0 self-end lg:flex-1">
											<span className="block font-display text-[clamp(1.75rem,8.5vw,4.5rem)] font-medium uppercase leading-[1.05] tracking-tight decoration-2 underline-offset-8 transition-colors duration-500 group-hover:text-(--accent) group-focus-visible:text-(--accent) group-active:text-(--accent) lg:text-[clamp(2rem,min(5vw,10vh),5.5rem)] lg:group-focus-visible:underline xl:whitespace-nowrap">
												{t(`experience.profiles.${id}.title`)}
											</span>
											<span className="mt-2 block text-sm leading-relaxed text-brand-mist sm:text-base lg:sr-only">
												{t(`experience.profiles.${id}.description`)}
											</span>
										</span>
									</button>
								</li>
							);
						})}
					</ul>

					<div aria-hidden className="mt-10 hidden min-h-12 pl-20 lg:block">
						{highlighted && (
							<p
								key={highlighted}
								className="max-w-md text-brand-mist transition duration-500 starting:translate-y-1 starting:opacity-0 motion-reduce:transition-none"
							>
								{t(`experience.profiles.${highlighted}.description`)}
							</p>
						)}
					</div>
				</div>
			</div>
		</dialog>
	);
}