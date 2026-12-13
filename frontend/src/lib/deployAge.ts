const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
	["year", 365 * 24 * 3600],
	["month", 30 * 24 * 3600],
	["day", 24 * 3600],
	["hour", 3600],
	["minute", 60],
	["second", 1],
];

export function deployAge(
	builtAt: string | undefined,
	now: Date,
	locale: string,
) {
	if (!builtAt) return null;
	const built = new Date(builtAt).getTime();
	if (Number.isNaN(built)) return null;
	const seconds = Math.max(0, Math.round((now.getTime() - built) / 1000));
	const format = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
	for (const [unit, size] of UNITS) {
		if (seconds >= size || unit === "second") {
			return format.format(-Math.floor(seconds / size), unit);
		}
	}
	return null;
}
