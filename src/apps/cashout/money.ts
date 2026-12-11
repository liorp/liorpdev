/**
 * The app's money rules, ported from ~/Web/apps/cashout/App/Model (Money.swift, Models.swift,
 * Aggregation.swift). The app uses Decimal and never Double. Here every amount is a whole number
 * of cents in a bigint, and hours and wages are exact decimals (a bigint coefficient and a
 * scale), so 0.1 + 0.2 is 0.3 and nothing drifts.
 *
 *   wages   = hours x wage, rounded half away from zero to the cent, per shift
 *   tips    = cash + card - tip-out
 *   earned  = wages + tips
 *   an hour = earned / hours, rounded half away from zero to the cent. With 0 hours there is no rate.
 *
 * money.check.ts runs these against the values in the app's own unit tests.
 */

/** An exact decimal: c / 10^s. */
export type Dec = { c: bigint; s: number };

const pow10 = (n: number) => 10n ** BigInt(n);

/** Divide and round half away from zero, the app's Decimal.rounded() (NSDecimalRound, .plain). */
function divRound(num: bigint, den: bigint): bigint {
	const negative = num < 0n !== den < 0n;
	const n = num < 0n ? -num : num;
	const d = den < 0n ? -den : den;
	const q = n / d + ((n % d) * 2n >= d ? 1n : 0n);
	return negative ? -q : q;
}

/** "12.5" to an exact decimal. Null when the text is not a plain number. */
export function dec(text: string): Dec | null {
	const m = /^(-?)(\d*)(?:\.(\d*))?$/.exec(text);
	if (!m || (m[2] === "" && !m[3])) return null;
	const frac = m[3] ?? "";
	const c = BigInt((m[2] || "0") + frac);
	return { c: m[1] ? -c : c, s: frac.length };
}

export function addDec(a: Dec, b: Dec): Dec {
	const s = Math.max(a.s, b.s);
	return { c: a.c * pow10(s - a.s) + b.c * pow10(s - b.s), s };
}

export const cmpDec = (a: Dec, b: Dec): number => {
	const d =
		a.c * pow10(Math.max(a.s, b.s) - a.s) -
		b.c * pow10(Math.max(a.s, b.s) - b.s);
	return d < 0n ? -1 : d > 0n ? 1 : 0;
};

/** A decimal rounded half away from zero to whole cents. */
export const toCents = (d: Dec): bigint => divRound(d.c * 100n, pow10(d.s));

/**
 * What a person types into a money or hours field, as the app reads it on a US iPhone
 * (MoneyParser.parse with locale en_US). Accepts "12", "12.5", "12,50", "$1,234.56", ".75",
 * " 40 ". An empty field is 0. Text that is not a number is null.
 */
export function parseAmount(text: string): Dec | null {
	let cleaned = "";
	for (const ch of text) {
		if (/[0-9.,-]/.test(ch)) cleaned += ch;
		else if (/\s/.test(ch) || /\p{Sc}/u.test(ch)) continue;
		else return null;
	}
	if (cleaned === "") return { c: 0n, s: 0 };
	if (cleaned.slice(1).includes("-")) return null;

	const dots = cleaned.split(".").length - 1;
	const commas = cleaned.split(",").length - 1;
	let normalized: string;
	if (dots > 0 && commas > 0) {
		// The separator that comes last is the decimal one.
		const decimalIsDot = cleaned.lastIndexOf(".") > cleaned.lastIndexOf(",");
		if ((decimalIsDot ? dots : commas) > 1) return null;
		normalized = cleaned.split(decimalIsDot ? "," : ".").join("");
		if (!decimalIsDot) normalized = normalized.replace(",", ".");
	} else if (dots + commas === 0) {
		normalized = cleaned;
	} else {
		const sep = dots > 0 ? "." : ",";
		const grouped = looksGrouped(cleaned, sep);
		if (Math.max(dots, commas) > 1) {
			if (!grouped) return null;
			normalized = cleaned.split(sep).join("");
		} else if (grouped && sep === ",") {
			// "1,234" on a US phone is one thousand two hundred thirty-four.
			normalized = cleaned.replace(",", "");
		} else {
			normalized = cleaned.replace(sep, ".");
		}
	}
	return dec(normalized);
}

/** True for "1,234" or "12,345,678": each separator is followed by exactly three digits. */
function looksGrouped(text: string, sep: string): boolean {
	const parts = text.replace(/^-/, "").split(sep);
	const first = parts[0];
	if (parts.length < 2 || first.length === 0 || first.length > 3) return false;
	return parts.slice(1).every((part) => part.length === 3);
}

/** One shift. Hours and wage are exact decimals. Tips are whole cents. */
export type Shift = {
	hours: Dec;
	hourlyWage: Dec;
	cashTips: bigint;
	cardTips: bigint;
	tipOut: bigint;
};

/** Hours x wage, rounded to the cent. */
export const wagePay = (s: Shift): bigint =>
	divRound(
		s.hours.c * s.hourlyWage.c * 100n,
		pow10(s.hours.s + s.hourlyWage.s),
	);
export const grossTips = (s: Shift): bigint => s.cashTips + s.cardTips;
/** Tips kept after tip-out. */
export const netTips = (s: Shift): bigint => grossTips(s) - s.tipOut;
/** What the shift earned: wages plus tips kept. */
export const total = (s: Shift): bigint => wagePay(s) + netTips(s);

/** Cents divided by hours, rounded to the cent. Null when there are no hours. */
const perHour = (cents: bigint, hours: Dec): bigint | null =>
	hours.c > 0n ? divRound(cents * pow10(hours.s), hours.c) : null;

export const hourlyRate = (s: Shift): bigint | null =>
	perHour(total(s), s.hours);

/** Totals for any set of shifts. Wages are rounded per shift, so the totals equal the sum of the rows. */
export type Summary = {
	shiftCount: number;
	hours: Dec;
	wagePay: bigint;
	cashTips: bigint;
	cardTips: bigint;
	tipOut: bigint;
	grossTips: bigint;
	netTips: bigint;
	total: bigint;
	hourlyRate: bigint | null;
	tipsPerHour: bigint | null;
	averagePerShift: bigint | null;
};

export function summarize(shifts: Shift[]): Summary {
	let hours: Dec = { c: 0n, s: 0 };
	let wages = 0n;
	let cash = 0n;
	let card = 0n;
	let out = 0n;
	for (const s of shifts) {
		hours = addDec(hours, s.hours);
		wages += wagePay(s);
		cash += s.cashTips;
		card += s.cardTips;
		out += s.tipOut;
	}
	const net = cash + card - out;
	const sum = wages + net;
	return {
		shiftCount: shifts.length,
		hours,
		wagePay: wages,
		cashTips: cash,
		cardTips: card,
		tipOut: out,
		grossTips: cash + card,
		netTips: net,
		total: sum,
		hourlyRate: perHour(sum, hours),
		tipsPerHour: perHour(net, hours),
		averagePerShift:
			shifts.length > 0 ? divRound(sum, BigInt(shifts.length)) : null,
	};
}

/** 25665n to "$256.65", -1900n to "-$19.00". The app's Fmt.money on a US iPhone. */
export function formatMoney(cents: bigint): string {
	const abs = cents < 0n ? -cents : cents;
	const dollars = (abs / 100n).toString().replace(/\B(?=(\d{3})+$)/g, ",");
	const rest = (abs % 100n).toString().padStart(2, "0");
	return `${cents < 0n ? "-" : ""}$${dollars}.${rest}`;
}

/** Hours as the app prints them: up to two decimals, no trailing zeros. 26.5, 32, 6.25. */
export function formatHours(hours: Dec): string {
	const hundredths = divRound(hours.c * 100n, pow10(hours.s));
	const whole = hundredths / 100n;
	const frac = (hundredths % 100n)
		.toString()
		.padStart(2, "0")
		.replace(/0+$/, "");
	return frac ? `${whole}.${frac}` : `${whole}`;
}

/** A wage as typed, with at least two decimals: 5.5 to "$5.50", 2.135 to "$2.135". */
export function formatWage(wage: Dec): string {
	const digits = wage.c.toString().padStart(wage.s + 1, "0");
	const whole = digits.slice(0, digits.length - wage.s);
	const frac = digits.slice(digits.length - wage.s).padEnd(2, "0");
	return `$${whole}.${frac}`;
}

/** A decimal as whole cents, or null when it has a fraction of a cent. */
export function exactCents(d: Dec): bigint | null {
	const scaled = d.c * 100n;
	return scaled % pow10(d.s) === 0n ? scaled / pow10(d.s) : null;
}

/**
 * Whole dollars for tight spaces like calendar cells ("$257"). The app's Fmt.moneyShort, which
 * rounds half to even as iOS number formatting does.
 */
export function formatMoneyShort(cents: bigint): string {
	const abs = cents < 0n ? -cents : cents;
	let dollars = abs / 100n;
	const rest = abs % 100n;
	if (rest > 50n || (rest === 50n && dollars % 2n === 1n)) dollars += 1n;
	const grouped = dollars.toString().replace(/\B(?=(\d{3})+$)/g, ",");
	return `${cents < 0n && dollars > 0n ? "-" : ""}$${grouped}`;
}
