import type { Project } from "../../const";

const META = "hidden whitespace-nowrap text-(--term-muted) @[72rem]:block";
const ROW =
	"col-span-full -mx-2 grid min-h-[44px] grid-cols-subgrid content-center px-2 py-1.5 hover:bg-[#00ff4114] pointer-fine:min-h-0 @xl:pointer-fine:py-0.5";

// How an entry reads in `ls -la`: a page on this site is a directory with the
// app's name beside it, another site is a link shown as its host, and an
// entry with no url is a file.
const describe = ({ name, url }: Project) => {
	if (!url) return { mode: "-rwxr-xr-x", file: name };
	if (url.startsWith("http"))
		return { mode: "lrwxr-xr-x", file: new URL(url).host };
	return { mode: "drwxr-xr-x", file: url.slice(1), title: name };
};

// Entries as `ls -la` output. Each row is one link or button. A wide terminal
// shows the permission, owner, group and date columns. A narrow one keeps the
// icon and names, with the description on the next line. The two name columns
// have fixed minimum widths so that every listing lines up with the others:
// `heatcheck/` is 10ch, and both columns together fit `agent-course.liorp.dev`.
export const Listing = ({ entries }: { entries: Project[] }) => {
	const date = new Date().toLocaleDateString("en-US", {
		month: "short",
		day: "numeric",
	});

	return (
		<div className="command-output @container">
			<div className="grid grid-cols-[auto_auto_1fr] gap-x-3 @xl:grid-cols-[auto_minmax(10ch,auto)_minmax(11ch,auto)_1fr] @[72rem]:grid-cols-[repeat(5,auto)_minmax(10ch,auto)_minmax(11ch,auto)_1fr] @[72rem]:gap-x-4">
				<div className="col-span-full text-(--term-muted)">
					total {entries.length}
				</div>
				{entries.map((entry) => {
					const { mode, file, title } = describe(entry);
					const external = entry.url?.startsWith("http");
					const label = `${entry.name}: ${entry.description}`;
					const cells = (
						<>
							<span className={META}>{mode}</span>
							<span className={META}>lior</span>
							<span className={META}>staff</span>
							<span className={META}>{date}</span>
							<img
								src={entry.icon}
								alt=""
								width={20}
								height={20}
								className="mt-0.5 size-5 rounded-[5px]"
							/>
							<span
								className={`text-(--term-cyan) ${title ? "" : "col-span-2"}`}
							>
								{file}
							</span>
							{title && (
								<span className="font-semibold text-(--term-green)">
									{title}
								</span>
							)}
							<span className="col-span-2 col-start-2 text-(--term-muted) @xl:col-span-1 @xl:col-start-auto">
								{entry.description}
							</span>
						</>
					);

					return entry.url ? (
						<a
							key={entry.name}
							href={entry.url}
							target={external ? "_blank" : undefined}
							rel={external ? "noreferrer" : undefined}
							aria-label={label}
							className={ROW}
						>
							{cells}
						</a>
					) : (
						<button
							key={entry.name}
							type="button"
							onClick={entry.onClick}
							aria-label={label}
							className={`${ROW} cursor-pointer text-left`}
						>
							{cells}
						</button>
					);
				})}
			</div>
		</div>
	);
};
