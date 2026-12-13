export function LiveDot() {
	return (
		<span aria-hidden className="relative flex h-2.5 w-2.5 shrink-0">
			<span className="absolute inline-flex h-full w-full rounded-full bg-brand-lime opacity-60 motion-safe:animate-ping" />
			<span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-brand-lime" />
		</span>
	);
}
