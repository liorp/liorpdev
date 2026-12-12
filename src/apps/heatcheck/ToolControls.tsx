import { useState } from "react";
import { useToolCore } from "../shared/useToolCore";
import {
	classifyIndex,
	formatTemp,
	severityFill,
	severityInk,
	tables,
} from "./tables";

import { wbgt } from "./wbgt";

async function loadCore() {
	const { default: init, classify } = await import("./wasm/wbgt.js");
	await init();
	return classify;
}

const field =
	"mt-1 block w-full rounded-app-button border border-app-muted bg-app-bg p-3 font-normal tabular-nums";
const sensors = ["Natural wet bulb", "Globe", "Dry bulb"];

export default function Tool() {
	const [tableIndex, setTableIndex] = useState(0);
	const [sun, setSun] = useState(true);
	const [readings, setReadings] = useState(["", "", ""]);
	const classify = useToolCore(loadCore);
	const table = tables[tableIndex];
	const value = wbgt(readings[0], readings[1], sun ? readings[2] : undefined);
	const band =
		value === null
			? null
			: table.bands[
					classify ? classify(tableIndex, value) : classifyIndex(table, value)
				];
	return (
		<div className="grid grid-cols-1 gap-5 md:grid-cols-2">
			<div className="grid grid-cols-1 content-start gap-4 font-semibold">
				<label>
					Heat table
					<select
						className={field}
						value={tableIndex}
						onChange={(e) => setTableIndex(Number(e.target.value))}
					>
						{tables.map((t, i) => (
							<option key={t.id} value={i}>
								{t.shortName}
							</option>
						))}
					</select>
				</label>
				<label>
					Sun exposure
					<select
						className={field}
						value={sun ? "sun" : "shade"}
						onChange={(e) => setSun(e.target.value === "sun")}
					>
						<option value="sun">Direct sun</option>
						<option value="shade">Indoors or without solar heat</option>
					</select>
				</label>
				{sensors.slice(0, sun ? 3 : 2).map((sensor, i) => (
					<label
						key={sensor}
						className="flex items-center justify-between gap-2"
					>
						{sensor} (°F)
						<input
							className={`${field} max-w-28 text-right text-xl`}
							inputMode="decimal"
							value={readings[i]}
							onChange={(e) => setReadings(readings.with(i, e.target.value))}
						/>
					</label>
				))}
			</div>
			<div className="flex flex-col gap-4">
				<output
					className="hc-result block grow overflow-hidden rounded-app bg-app-surface"
					style={
						band
							? {
									backgroundColor: severityFill[band.severity],
									color: severityInk[band.severity],
								}
							: undefined
					}
				>
					<span aria-hidden="true" className="flex h-2">
						{table.bands.map((b) => (
							<span
								key={b.name}
								className="flex-1"
								data-severity={b.severity}
								style={{ backgroundColor: severityFill[b.severity] }}
							/>
						))}
					</span>
					<span className="block p-5 sm:p-7">
						<span className="block font-semibold">
							{table.shortName} · WBGT
						</span>
						{band && value !== null ? (
							<>
								<strong className="my-3 block text-5xl tracking-tight tabular-nums">
									{formatTemp(value)}
								</strong>
								<strong className="mb-2 block text-xl">{band.name}</strong>
								{band.guidance}
							</>
						) : (
							<span className="mt-4 block">
								Enter each sensor reading in °F. Use up to one decimal place.
							</span>
						)}
					</span>
				</output>
				<div className="text-sm leading-relaxed text-app-muted">
					Follow your organization’s heat policy. Use an on-site meter when
					required.
					<div className="mt-2 flex flex-wrap gap-x-4 underline-offset-4">
						<a
							className="underline"
							href="https://www.osha.gov/otm/section-3-health-hazards/chapter-4"
						>
							OSHA formulas
						</a>
						<a className="underline" href={table.source.url}>
							{table.shortName} source
						</a>
					</div>
				</div>
			</div>
		</div>
	);
}
