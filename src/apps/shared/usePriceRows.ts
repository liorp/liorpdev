import { useEffect, useState } from "react";
import { type AppData, priceRows } from "./data";

// Refresh an open page at local midnight and when a sleeping tab becomes visible.
export function usePriceRows(app: AppData) {
	const [now, setNow] = useState(() => new Date());
	const rows = priceRows(app, now);
	const onSale = rows.some((row) => row.sale);
	useEffect(() => {
		if (!onSale) return;
		const refresh = () => setNow(new Date());
		const midnight = new Date(now);
		midnight.setHours(24, 0, 0, 0);
		const timer = window.setTimeout(refresh, midnight.getTime() - Date.now());
		document.addEventListener("visibilitychange", refresh);
		return () => {
			window.clearTimeout(timer);
			document.removeEventListener("visibilitychange", refresh);
		};
	}, [onSale, now]);
	return rows;
}
