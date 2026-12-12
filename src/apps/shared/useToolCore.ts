import { useEffect, useState } from "react";

// Keep the controls in the layout while deferring the core until the tool is visible.
export function useToolCore<T>(load: () => Promise<T>) {
	const [core, setCore] = useState<T | null>();
	useEffect(() => {
		const section = document.getElementById("tool");
		if (!section) return;
		const observer = new IntersectionObserver(([entry]) => {
			if (!entry.isIntersecting) return;
			observer.disconnect();
			load().then(
				(value) => setCore(() => value),
				() => setCore(null),
			);
		});
		observer.observe(section);
		return () => observer.disconnect();
	}, [load]);
	return core;
}
