import { CheckIcon } from "@radix-ui/react-icons";
import { type Theme, themed } from "./theme";

type PlanFeature = {
	label: string;
	detail?: string;
	free: boolean | string;
	pro?: boolean | string;
};

function Included({ value, tier }: { value: boolean | string; tier: string }) {
	if (typeof value === "string") return value;
	return (
		<>
			{value && <CheckIcon aria-hidden="true" className="mx-auto size-6" />}
			<span className="sr-only">
				{value ? "Included" : "Not included"} in {tier}
			</span>
		</>
	);
}

export function PlanComparison({
	rows,
	theme,
}: {
	rows: readonly PlanFeature[];
	theme: Theme;
}) {
	return (
		<table
			{...themed(
				theme,
				"w-full border-b border-app-line text-left text-app-text",
			)}
		>
			<thead>
				<tr className="font-app-display text-app-body">
					<th scope="col" className="pb-3">
						Feature
					</th>
					{["Free", "Pro"].map((tier) => (
						<th
							key={tier}
							scope="col"
							className="w-16 min-w-16 pb-3 text-center sm:w-24"
						>
							{tier}
						</th>
					))}
				</tr>
			</thead>
			<tbody>
				{rows.map((row) => (
					<tr
						key={row.label}
						className="app-row-motion border-t border-app-line align-top"
					>
						<th scope="row" className="py-4 pr-4 font-semibold">
							{row.label}
							{row.detail && (
								<span className="mt-1 block text-app-small font-normal text-app-muted">
									{row.detail}
								</span>
							)}
						</th>
						<td className="px-1 py-4 text-center">
							<Included value={row.free} tier="Free" />
						</td>
						<td className="px-1 py-4 text-center">
							<Included value={row.pro ?? true} tier="Pro" />
						</td>
					</tr>
				))}
			</tbody>
		</table>
	);
}
