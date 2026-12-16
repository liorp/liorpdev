import { useMemo, useState } from "react";
import { countries } from "./countries";
import { type Mark, nextMark, worldStats } from "./rules";

const fill: Record<Mark | "clear", string> = {
	clear: "#e6d3b4",
	visited: "#2457b5",
	lived: "#9d3030",
	want: "#f6f1e6",
};

const ink: Record<Mark | "clear", string> = {
	clear: "#1a2744",
	visited: "#1a2744",
	lived: "#1a2744",
	want: "#c56a1a",
};

/** Tap a country through visited, lived, want and clear. Counts follow wanderink_core. */
export function InkMap() {
	const [marks, setMarks] = useState<Record<string, Mark | undefined>>({});
	const [past, setPast] = useState<{ id: string; prev: Mark | undefined }[]>(
		[],
	);
	const [query, setQuery] = useState("");
	const stats = worldStats(marks);
	const matches = useMemo(() => {
		const q = query.trim().toLowerCase();
		if (q.length < 1) return [];
		return countries
			.filter((c) => c.name.toLowerCase().includes(q))
			.slice(0, 6);
	}, [query]);

	function cycle(id: string) {
		setPast((history) => [...history, { id, prev: marks[id] }]);
		setMarks((current) => ({ ...current, [id]: nextMark(current[id]) }));
	}

	function undo() {
		const last = past[past.length - 1];
		if (!last) return;
		setPast((history) => history.slice(0, -1));
		setMarks((current) => ({ ...current, [last.id]: last.prev }));
	}

	function reset() {
		setMarks({});
		setPast([]);
	}

	return (
		<div>
			<p className="font-app-display text-app-title font-bold">
				{stats.countries === 1 ? "1 country" : `${stats.countries} countries`},{" "}
				{stats.percentLabel}% of the world
			</p>
			<p className="mt-2 max-w-app-text text-app-body text-app-muted">
				Visited and lived count. Want stays on the list and does not count.
				Search when a country is small on this map.
			</p>
			<div className="mt-5 flex flex-wrap gap-3">
				<label className="min-w-[16rem] flex-1">
					<span className="sr-only">Search countries</span>
					<input
						className="h-11 w-full rounded-app border border-app-line bg-app-surface px-3 placeholder:text-app-muted text-app-body"
						value={query}
						placeholder="Search a country"
						onChange={(event) => setQuery(event.target.value)}
					/>
				</label>
				<button
					type="button"
					className="wi-text-btn"
					onClick={undo}
					disabled={!past.length}
				>
					Undo
				</button>
				<button
					type="button"
					className="wi-text-btn"
					onClick={reset}
					disabled={!past.length}
				>
					Reset
				</button>
			</div>
			{matches.length > 0 && (
				<ul className="mt-3 grid gap-2 sm:grid-cols-2">
					{matches.map((country) => (
						<li key={country.id}>
							<button
								type="button"
								className="wi-text-btn w-full justify-start"
								onClick={() => cycle(country.id)}
							>
								{country.name}
								<span className="ml-auto text-app-small text-app-muted">
									{marks[country.id] ?? "Clear"}
								</span>
							</button>
						</li>
					))}
				</ul>
			)}
			<svg
				className="mt-5 w-full rounded-app bg-[#f3e6cf]"
				viewBox="0 0 360 180"
				role="group"
				aria-label="World map. Choose a country to cycle visited, lived, want and clear."
			>
				{countries.map((country) => {
					const mark = marks[country.id] ?? "clear";
					return (
						<path
							key={country.id}
							data-id={country.id}
							d={country.d}
							fill={fill[mark]}
							stroke={ink[mark]}
							strokeWidth={mark === "want" ? 0.6 : 0.25}
							className="cursor-pointer"
							onClick={() => cycle(country.id)}
						>
							<title>
								{country.name}, {mark === "clear" ? "clear" : mark}
							</title>
						</path>
					);
				})}
			</svg>
			<ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-app-small">
				<li className="flex items-center gap-2">
					<span className="size-3 rounded-sm bg-[#2457b5]" /> Visited
				</li>
				<li className="flex items-center gap-2">
					<span className="size-3 rounded-sm bg-[#9d3030]" /> Lived
				</li>
				<li className="flex items-center gap-2">
					<span className="size-3 rounded-sm border-2 border-[#c56a1a]" /> Want
				</li>
			</ul>
		</div>
	);
}
