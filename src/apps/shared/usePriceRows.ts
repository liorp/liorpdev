import { useEffect, useState } from "react";
import {
	type AppData,
	activeSale,
	localDateString,
	priceRowsForDate,
	upcomingSale,
} from "./data";

declare global {
	interface Window {
		/** Calendar day baked into prerendered HTML. First paint uses it. */
		__PRERENDERED_ON?: string;
	}
}

function firstDay(): string {
	return (
		(typeof window !== "undefined" && window.__PRERENDERED_ON) ||
		localDateString(new Date())
	);
}

function dateForDay(day: string): Date {
	return new Date(`${day}T12:00:00`);
}

/** True when midnight may flip the phase or sale the visitor sees. */
function hasUpcomingBoundary(app: AppData, now: Date): boolean {
	const today = localDateString(now);
	if (activeSale(app, today) || upcomingSale(app, today)) return true;
	return app.pricePhases.some(
		(phase) => phase.starts != null && phase.starts > today,
	);
}

// Refresh an open page at local midnight and when a sleeping tab becomes visible.
export function usePriceRows(app: AppData) {
	const [today, setToday] = useState(firstDay);
	const rows = priceRowsForDate(app, today);
	useEffect(() => {
		const live = localDateString(new Date());
		if (live !== today) setToday(live);
	}, [today]);
	const watch = hasUpcomingBoundary(app, dateForDay(today));
	useEffect(() => {
		if (!watch) return;
		const refresh = () => setToday(localDateString(new Date()));
		const midnight = new Date();
		midnight.setHours(24, 0, 0, 0);
		const timer = window.setTimeout(refresh, midnight.getTime() - Date.now());
		document.addEventListener("visibilitychange", refresh);
		return () => {
			window.clearTimeout(timer);
			document.removeEventListener("visibilitychange", refresh);
		};
	}, [watch]);
	return rows;
}
