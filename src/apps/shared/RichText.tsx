import { cn } from "@/lib/utils";
import type { Block, Inline } from "./data";

const linkClass =
	"underline decoration-app-muted underline-offset-[0.2em] hover:decoration-current";

/** One line of generated rich text: plain runs, bold, emphasis and links. */
export function Runs({ runs }: { runs: Inline[] }) {
	return runs.map((run, i) => {
		let node: React.ReactNode = run.text;
		if (run.bold) node = <strong>{node}</strong>;
		if (run.em) node = <em>{node}</em>;
		if (run.href)
			node = (
				<a
					href={run.href}
					className={linkClass}
					rel={run.href.startsWith("http") ? "noopener" : undefined}
				>
					{node}
				</a>
			);
		return <span key={i}>{node}</span>;
	});
}

/** Paragraphs and lists from data.gen.ts (store description or support content). */
export function RichText({
	blocks,
	className,
}: {
	blocks: Block[];
	className?: string;
}) {
	return (
		<div className={cn("space-y-4 text-app-body", className)}>
			{blocks.map((block, i) =>
				block.type === "p" ? (
					<p key={i}>
						<Runs runs={block.content} />
					</p>
				) : (
					<ul
						key={i}
						className="list-disc space-y-2 pl-5 marker:text-app-muted"
					>
						{block.items.map((item, j) => (
							<li key={j}>
								<Runs runs={item} />
							</li>
						))}
					</ul>
				),
			)}
		</div>
	);
}
