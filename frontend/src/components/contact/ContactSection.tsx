"use client";

import {
	useEffect,
	useRef,
	useState,
	type CSSProperties,
	type MouseEvent,
	type PointerEvent,
} from "react";
import { useTranslation } from "react-i18next";

import { ConstructionTape } from "@/components/ConstructionTape";
import { Arrow } from "@/components/icons/Arrow";
import { CONTACT } from "@/lib/contact";

type ChannelId = "email" | "linkedin" | "github";

type Channel = {
	id: ChannelId;
	color: string;
	href?: string;
};

const CHANNELS: Channel[] = [
	{ id: "email", color: "--color-brand-amber" },
	{ id: "linkedin", color: "--color-brand-lime", href: CONTACT.linkedin },
	{ id: "github", color: "--color-brand-ivory", href: CONTACT.github },
];

const AUTOPLAY_INTERVAL = 1800;
const STAGE_EASING = "cubic-bezier(0.76, 0, 0.24, 1)";

function prefersReducedMotion() {
	return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function ContactSection() {
	const { t } = useTranslation();
	const sectionRef = useRef<HTMLElement>(null);
	const burstRef = useRef<HTMLDivElement>(null);
	const busyRef = useRef(false);
	const copiedTimerRef = useRef<number | undefined>(undefined);
	const [highlighted, setHighlighted] = useState<ChannelId>("email");
	const [autoplay, setAutoplay] = useState(true);
	const [copied, setCopied] = useState(false);

	useEffect(() => () => window.clearTimeout(copiedTimerRef.current), []);

	useEffect(() => {
		if (!autoplay || prefersReducedMotion()) return;
		const interval = window.setInterval(() => {
			setHighlighted((current) => {
				const index = CHANNELS.findIndex((channel) => channel.id === current);
				return CHANNELS[(index + 1) % CHANNELS.length].id;
			});
		}, AUTOPLAY_INTERVAL);
		return () => window.clearInterval(interval);
	}, [autoplay]);

	function takeControl(id: ChannelId) {
		setAutoplay(false);
		setHighlighted(id);
	}

	function wordOf(id: ChannelId) {
		if (id === "email") return t("contact.email");
		return id === "linkedin" ? "LinkedIn" : "GitHub";
	}

	function playBurst(x: number, y: number) {
		const burst = burstRef.current;
		if (!burst || busyRef.current || prefersReducedMotion()) return;
		busyRef.current = true;
		const shape = (radius: string) => `circle(${radius} at ${x}px ${y}px)`;
		burst
			.animate([{ clipPath: shape("0px") }, { clipPath: shape("150%") }], {
				duration: 650,
				easing: STAGE_EASING,
				fill: "forwards",
			})
			.finished.then(
				() => new Promise((resolve) => window.setTimeout(resolve, 1100)),
			)
			.then(
				() =>
					burst.animate(
						[{ clipPath: shape("150%") }, { clipPath: shape("0px") }],
						{
							duration: 500,
							easing: STAGE_EASING,
							fill: "forwards",
						},
					).finished,
			)
			.catch(() => {})
			.finally(() => {
				busyRef.current = false;
			});
	}

	async function copyEmail(event: MouseEvent<HTMLButtonElement>) {
		takeControl("email");
		const section = sectionRef.current;
		const sectionRect = section?.getBoundingClientRect();
		const buttonRect = event.currentTarget.getBoundingClientRect();
		const fromKeyboard = event.detail === 0;
		const clientX = fromKeyboard
			? buttonRect.left + buttonRect.width / 2
			: event.clientX;
		const clientY = fromKeyboard
			? buttonRect.top + buttonRect.height / 2
			: event.clientY;

		try {
			await navigator.clipboard.writeText(CONTACT.email);
		} catch {
			window.location.href = `mailto:${CONTACT.email}`;
			return;
		}

		setCopied(true);
		window.clearTimeout(copiedTimerRef.current);
		copiedTimerRef.current = window.setTimeout(() => setCopied(false), 2500);
		if (sectionRect)
			playBurst(clientX - sectionRect.left, clientY - sectionRect.top);
	}

	function followPointer(event: PointerEvent<HTMLElement>) {
		const section = sectionRef.current;
		if (!section || event.pointerType !== "mouse") return;
		const rect = section.getBoundingClientRect();
		section.style.setProperty("--spot-x", `${event.clientX - rect.left}px`);
		section.style.setProperty("--spot-y", `${event.clientY - rect.top}px`);
	}

	const hint = copied
		? t("contact.emailCopiedTitle")
		: highlighted === "email"
			? t("contact.copyHint")
			: t("contact.opensNewTab");

	return (
		<section
			ref={sectionRef}
			id="contato"
			aria-labelledby="contact-title"
			onPointerMove={followPointer}
			className="relative w-full scroll-mt-8 overflow-hidden"
		>
			{CHANNELS.map(({ id, color }) => (
				<div
					key={id}
					aria-hidden
					className="pointer-events-none absolute inset-0 transition-opacity duration-700 motion-reduce:transition-none"
					style={{
						opacity: highlighted === id ? 1 : 0,
						background: `radial-gradient(circle at var(--spot-x, 75%) var(--spot-y, 60%), color-mix(in oklab, var(${color}) 14%, transparent), transparent 60%)`,
					}}
				/>
			))}

			<ConstructionTape size="lg" label={t("contact.tapeLabel")} />

			<div className="shell @container relative pt-(--space-block) pb-(--space-block)">
				<p className="font-mono text-xs uppercase tracking-[0.3em] text-brand-amber">
					{t("contact.eyebrow")}
				</p>
				<h2
					id="contact-title"
					className="mt-3 font-display text-display-t font-medium tracking-tight text-balance uppercase md:mt-4"
				>
					{t("contact.titleLine1")}
					<br />
					<span className="text-brand-amber">{t("contact.titleLine2")}</span>
				</h2>

				<ul className="mt-(--space-block)">
					{CHANNELS.map((channel, index) => {
						const isLit = highlighted === channel.id;
						const dimmed = !autoplay && !isLit;
						const word = wordOf(channel.id);
						const className = `group relative flex w-full items-center gap-3 py-4 text-left transition-opacity duration-500 focus-visible:outline-none motion-reduce:transition-none md:gap-4 md:py-5 lg:gap-6 ${
							dimmed ? "opacity-30" : "opacity-100"
						}`;
						const inner = (
							<>
								<span
									className={`w-8 shrink-0 font-mono text-xs transition-colors duration-500 md:w-10 lg:w-14 ${
										isLit ? "text-(--accent)" : "text-brand-mist"
									}`}
								>
									{String(index + 1).padStart(2, "0")}
								</span>
								<span
									className={`min-w-0 flex-1 font-display text-display-l font-medium uppercase tracking-tight decoration-2 underline-offset-8 transition-colors duration-500 group-focus-visible:underline ${
										isLit ? "text-(--accent)" : ""
									}`}
								>
									{word}
								</span>
								<span
									aria-hidden
									className={`font-display text-2xl text-(--accent) transition duration-500 motion-reduce:transition-none lg:text-5xl ${
										isLit
											? "-translate-y-1 translate-x-0 opacity-100"
											: "-translate-x-3 opacity-0"
									}`}
								>
									{channel.id === "email" ? (
										"⧉"
									) : (
										<Arrow direction="up-right" />
									)}
								</span>
							</>
						);

						return (
							<li
								key={channel.id}
								style={{ "--accent": `var(${channel.color})` } as CSSProperties}
								className="border-t border-brand-line last:border-b"
							>
								{channel.href ? (
									<a
										href={channel.href}
										target="_blank"
										rel="noreferrer"
										aria-label={`${word}, ${t("contact.opensNewTab")}`}
										onMouseEnter={() => takeControl(channel.id)}
										onFocus={() => takeControl(channel.id)}
										className={className}
									>
										{inner}
									</a>
								) : (
									<button
										type="button"
										onClick={copyEmail}
										aria-label={`${t("contact.copy")} ${word}: ${CONTACT.email}`}
										onMouseEnter={() => takeControl(channel.id)}
										onFocus={() => takeControl(channel.id)}
										className={className}
									>
										{inner}
									</button>
								)}
							</li>
						);
					})}
				</ul>

				<p
					aria-hidden
					className={`mt-6 min-h-5 font-mono text-[11px] uppercase tracking-[0.2em] transition-colors ${
						copied ? "text-brand-amber" : "text-brand-mist"
					}`}
				>
					{hint}
				</p>
				<p aria-live="polite" className="sr-only">
					{copied ? t("contact.copiedNotice") : ""}
				</p>
			</div>

			<div
				ref={burstRef}
				aria-hidden
				className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center gap-4 bg-brand-amber px-(--gutter) text-center text-brand-charcoal"
				style={{ clipPath: "circle(0px at 50% 50%)" }}
			>
				<span className="font-mono text-xs uppercase tracking-[0.3em]">✓</span>
				<span className="font-display text-[clamp(2rem,7vw,5rem)] font-medium uppercase leading-none tracking-tight">
					{t("contact.emailCopiedTitle")}
				</span>
				<span className="font-mono text-sm [overflow-wrap:anywhere] md:text-base">
					{CONTACT.email}
				</span>
			</div>
		</section>
	);
}
