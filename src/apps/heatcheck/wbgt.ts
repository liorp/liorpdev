// OSHA Technical Manual, Section III, Chapter 4. Weight integer tenths so a
// half-tenth reading never slips into the cooler band through float error.
export function wbgt(wet: string, globe: string, dry?: string) {
	const values = dry === undefined ? [wet, globe] : [wet, globe, dry];
	if (
		values.some((v) => !/^-?\d{1,3}(?:\.\d)?$/.test(v) || Number(v) < -459.67)
	)
		return null;
	const [w, g, d] = values.map((v) => Math.round(Number(v) * 10));
	const hundredths = 7 * w + (dry === undefined ? 3 * g : 2 * g + d);
	return (Math.sign(hundredths) * Math.round(Math.abs(hundredths) / 10)) / 10;
}
