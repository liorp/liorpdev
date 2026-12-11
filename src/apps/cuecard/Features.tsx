import { type Block, PhoneFrame, plain, RichText, Section } from "../shared";
import { app, glass } from "./theme";

// Everything here is read from the store description in data.gen.ts: the "Free features" list,
// the "Cuecard Pro" list, and the paragraphs under it. No feature is written by hand.
const blocksOf = (title: string): Block[] =>
	app.description.find((section) => section.title === title)?.blocks ?? [];
const itemsOf = (blocks: Block[]) =>
	blocks.flatMap((block) => (block.type === "list" ? block.items : []));

const free = itemsOf(blocksOf("Free features")).map(plain);
const proBlocks = blocksOf("Cuecard Pro");
// "Voice follow: the script scrolls as you speak." becomes a name and what it does.
const pro = itemsOf(proBlocks).map((item) => {
	const text = plain(item);
	const cut = text.indexOf(": ");
	if (cut === -1) return { name: text, does: null };
	const does = text.slice(cut + 2);
	return {
		name: text.slice(0, cut),
		does: does.charAt(0).toUpperCase() + does.slice(1),
	};
});
const proNotes = proBlocks.filter((block) => block.type === "p");

const voiceShot = app.screenshots[1];

/** 4. Features: what is free and what is Pro, set as two lists. */
export function Features() {
	return (
		<Section id="features" theme={glass} title="Features">
			<div className="grid gap-x-app-gap gap-y-app-section lg:grid-cols-[5fr_7fr]">
				<div>
					<h3 className="font-app-display text-app-heading font-semibold text-app-accent">
						Free
					</h3>
					<ul className="mt-5 border-b border-app-line">
						{free.map((feature) => (
							<li
								key={feature}
								className="border-t border-app-line py-3.5 font-app-display text-app-heading font-medium"
							>
								{feature}
							</li>
						))}
					</ul>
				</div>

				<div>
					<h3 className="font-app-display text-app-heading font-semibold text-app-accent">
						Cuecard Pro
					</h3>
					<div className="mt-5 grid items-start gap-app-gap border-t border-app-line pt-app-gap sm:grid-cols-[minmax(0,13.5rem)_1fr]">
						<PhoneFrame
							shot={voiceShot}
							alt="Voice follow in Cuecard. The words already read are grey, and a red label says Following your voice."
							theme={glass}
							className="mx-auto max-w-[13.5rem] sm:mx-0"
						/>
						<div>
							<dl className="space-y-6">
								{pro.map((feature) => (
									<div key={feature.name}>
										<dt className="font-app-display text-app-heading font-semibold">
											{feature.name}
										</dt>
										{feature.does && (
											<dd className="mt-1.5 text-pretty text-app-body text-app-muted">
												{feature.does}
											</dd>
										)}
									</div>
								))}
							</dl>
						</div>
					</div>
					<RichText
						blocks={proNotes}
						className="mt-app-stack max-w-[34rem] text-app-small text-app-muted"
					/>
				</div>
			</div>
		</Section>
	);
}
