import { type CSSProperties, useRef } from "react";
import { AppBar, HeroEnter, StoreButton, themed } from "../shared";
import { Keypad, Readout } from "./Calculator";
import { shownValue } from "./calc/engine";
import { entryIsEmpty } from "./calc/entry";
import { formatLength, spoken } from "./calc/format";
import { LENGTH } from "./calc/measure";
import { Tape } from "./Tape";
import { app, chalk } from "./theme";
import { useCalculator } from "./useCalculator";

const columns =
	"mx-auto grid max-w-app grid-cols-[minmax(0,1fr)] gap-x-16 px-app-gutter lg:grid-cols-[minmax(0,1fr)_26rem]";

/**
 * Section 2. A working feet-inch-fraction calculator, split by a tape measure that runs the
 * width of the page. The readout sits above the blade and the keys below it. The blade slides
 * to whatever the readout shows, and "=" cuts it at the answer.
 */
export function Hero() {
	const calc = useCalculator();
	const anchor = useRef<HTMLDivElement>(null);

	const { engine } = calc;
	const value = shownValue(engine);
	const typing = !entryIsEmpty(engine.entry);
	const lengthValue = value?.kind === LENGTH ? value.value : null;
	// A length moves the blade. Nothing at all reels it in. Anything else leaves it where it is.
	const inches = lengthValue ? lengthValue.approx : value || typing ? null : 0;
	const cut =
		lengthValue !== null &&
		engine.justEvaluated &&
		!typing &&
		engine.error === null;
	const label = lengthValue
		? `Tape measure marked at ${spoken(formatLength(lengthValue, "feetInches", 16n))}`
		: "Tape measure";

	return (
		<section
			{...themed(chalk, "overflow-x-clip bg-app-bg text-app-text")}
			onKeyDown={calc.onKeyDown}
		>
			<div className={`${columns} items-end gap-y-3 pt-6 sm:pt-10 lg:pt-12`}>
				<HeroEnter>
					<div className="app-hero-item" style={{ "--i": 0 } as CSSProperties}>
						<AppBar app={app} />
					</div>
					<h1
						className="app-hero-item mt-3 text-balance font-app-display text-[clamp(2.7rem,1.6rem+5.1vw,5.75rem)] leading-[0.94] font-extrabold sm:mt-6"
						style={{ "--i": 1 } as CSSProperties}
					>
						{app.intent}
					</h1>
					<p
						className="app-hero-item mt-4 text-pretty text-app-lead"
						style={{ "--i": 2 } as CSSProperties}
					>
						{app.answer}
					</p>
				</HeroEnter>
				<Readout
					ref={anchor}
					calc={calc}
					className="w-full max-w-[30rem] justify-self-center lg:max-w-none"
				/>
			</div>

			<Tape
				inches={inches}
				cut={cut}
				anchor={anchor}
				label={label}
				className="mt-7 mb-5 sm:mb-7"
			/>

			<div className={`${columns} items-start gap-y-9 pb-14 lg:pb-20`}>
				<Keypad
					calc={calc}
					className="w-full max-w-[30rem] justify-self-center lg:col-start-2 lg:row-start-1 lg:max-w-none"
				/>
				<div className="max-w-[34rem] lg:col-start-1 lg:row-start-1">
					<div className="flex flex-wrap items-center gap-3">
						<StoreButton app={app} theme={chalk} />
						<button
							type="button"
							onClick={calc.replay}
							className="app-btn-motion inline-flex min-h-13 items-center justify-center rounded-app-button border border-white px-6 text-app-body font-semibold hover:bg-white/15"
						>
							Run the example
						</button>
					</div>
					<p
						id="oc-keyboard"
						className="mt-6 max-w-[30rem] text-app-small text-app-muted"
					>
						This calculator runs the app’s math and rounds to the nearest 1/16
						in. Press = to cut the tape at the answer.
						<span className="[@media(pointer:coarse)]:hidden">
							{" "}
							On a keyboard, click the readout, then type f for ft, i for in and
							/ for a fraction.
						</span>
					</p>
				</div>
			</div>
		</section>
	);
}
