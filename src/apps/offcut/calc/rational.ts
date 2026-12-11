// Port of Offcut's App/Domain/Rational.swift. Exact fractions on integers (BigInt), never floats.
// The app stores Int64 and throws on overflow. The same limits apply here.

export type CalcErrorKind =
	| "overflow"
	| "divideByZero"
	| "mismatch"
	| "invalidEntry";

const messages: Record<CalcErrorKind, string> = {
	overflow: "That number is too large.",
	divideByZero: "Can’t divide by zero.",
	mismatch: "Check the entry.",
	invalidEntry: "Check the entry.",
};

/** The message is shown to the user as it is, like the app does. */
export class CalcError extends Error {
	readonly kind: CalcErrorKind;
	constructor(kind: CalcErrorKind, message?: string) {
		super(message ?? messages[kind]);
		this.kind = kind;
	}
}

const I64_MAX = 9223372036854775807n;
const I64_MIN = -9223372036854775808n;

function checked(value: bigint): bigint {
	if (value > I64_MAX || value < I64_MIN) throw new CalcError("overflow");
	return value;
}

const abs = (a: bigint) => (a < 0n ? -a : a);

export function gcd(a: bigint, b: bigint): bigint {
	let x = abs(a);
	let y = abs(b);
	while (y !== 0n) [x, y] = [y, x % y];
	return x === 0n ? 1n : x;
}

/** An exact fraction. Always reduced, denominator always positive. */
export class Rational {
	readonly num: bigint;
	readonly den: bigint;

	static readonly zero = new Rational(0n);
	static readonly one = new Rational(1n);

	/** Pass integers only. `d` must not be zero. */
	constructor(n: bigint | number, d: bigint | number = 1n) {
		let num = BigInt(n);
		let den = BigInt(d);
		if (den === 0n) throw new CalcError("divideByZero");
		const g = gcd(num, den);
		num /= g;
		den /= g;
		if (den < 0n) {
			num = -num;
			den = -den;
		}
		this.num = num;
		this.den = den;
	}

	get isZero() {
		return this.num === 0n;
	}
	get isInteger() {
		return this.den === 1n;
	}
	get isNegative() {
		return this.num < 0n;
	}
	get magnitude(): Rational {
		return this.num < 0n ? this.negated() : this;
	}

	adding(o: Rational): Rational {
		const g = gcd(this.den, o.den);
		const d = checked((this.den / g) * o.den);
		const n = checked(
			checked(this.num * (o.den / g)) + checked(o.num * (this.den / g)),
		);
		return new Rational(n, d);
	}

	subtracting(o: Rational): Rational {
		return this.adding(o.negated());
	}

	multiplied(o: Rational): Rational {
		const g1 = gcd(this.num, o.den);
		const g2 = gcd(o.num, this.den);
		const n = checked((this.num / g1) * (o.num / g2));
		const d = checked((this.den / g2) * (o.den / g1));
		return new Rational(n, d);
	}

	divided(o: Rational): Rational {
		if (o.isZero) throw new CalcError("divideByZero");
		return this.multiplied(new Rational(o.den, o.num));
	}

	negated(): Rational {
		return new Rational(-this.num, this.den);
	}

	/** Rounds half away from zero to the nearest multiple of 1/denominator. */
	rounded(denominator: bigint): Rational {
		const scaled = checked(abs(this.num) * denominator);
		const q = scaled / this.den;
		const r = scaled % this.den;
		const whole = r >= this.den - r ? q + 1n : q;
		return new Rational(this.num < 0n ? -whole : whole, denominator);
	}

	/** Largest integer not greater than the value. */
	get floor(): bigint {
		const q = this.num / this.den;
		return this.num % this.den !== 0n && this.num < 0n ? q - 1n : q;
	}

	/** Smallest integer not less than the value. */
	get ceiling(): bigint {
		const q = this.num / this.den;
		return this.num % this.den !== 0n && this.num > 0n ? q + 1n : q;
	}

	equals(o: Rational): boolean {
		return this.num === o.num && this.den === o.den;
	}

	lessThan(o: Rational): boolean {
		return this.num * o.den < o.num * this.den;
	}

	/** Parses a plain decimal such as "12", "12.375" or ".5". Returns null for anything else. */
	static decimal(text: string): Rational | null {
		if (text === "" || text === ".") return null;
		const parts = text.split(".");
		if (parts.length > 2 || !parts.every((p) => /^\d*$/.test(p))) return null;
		const intPart = parts[0] === "" ? "0" : parts[0];
		const fracPart = parts[1] ?? "";
		if (intPart.length + fracPart.length > 15) return null;
		return new Rational(
			BigInt(intPart + fracPart),
			10n ** BigInt(fracPart.length),
		);
	}

	/**
	 * A float for drawing only (where the tape sits on screen). No arithmetic reads this.
	 */
	get approx(): number {
		return Number(this.num) / Number(this.den);
	}

	toString(): string {
		return this.den === 1n ? `${this.num}` : `${this.num}/${this.den}`;
	}
}

export const rat = (n: bigint | number, d: bigint | number = 1n) =>
	new Rational(n, d);
