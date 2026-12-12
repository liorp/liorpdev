import { useEffect, useState } from "react";
import {
	type AppData,
	activeSale,
	localDateString,
	priceRows,
	upcomingSale,
} from "./data";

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
	const [now, setNow] = useState(() => new Date());
	const rows = priceRows(app, now);
	const watch = hasUpcomingBoundary(app, now);
	useEffect(() => {
		if (!watch) return;
		const refresh = () => setNow(new Date());
		const midnight = new Date(now);
		midnight.setHours(24, 0, 0, 0);
		const timer = window.setTimeout(refresh, midnight.getTime() - Date.now());
		document.addEventListener("visibilitychange", refresh);
		return () => {
			window.clearTimeout(timer);
			document.removeEventListener("visibilitychange", refresh);
		};
	}, [watch, now]);
	return rows;
}
