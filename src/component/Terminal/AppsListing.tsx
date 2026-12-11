import { apps } from "../../const";

const META = "hidden whitespace-nowrap text-[#666] @[70rem]:block";

// The app pages as `ls -la` output. Each row is one link. A wide terminal
// shows the permission, owner, group and date columns. A narrow one keeps the
// icon, directory and name, with the description on the next line.
export const AppsListing = () => {
	const date = new Date().toLocaleDateString("en-US", {
		month: "short",
		day: "numeric",
	});

	return (
		<div className="command-output @container">
			<div className="grid grid-cols-[auto_auto_1fr] gap-x-3 @xl:grid-cols-[auto_auto_auto_1fr] @[70rem]:grid-cols-[repeat(7,auto)_1fr] @[70rem]:gap-x-4">
				<div className="col-span-full text-[#666]">total {apps.length}</div>
				{apps.map((app) => (
					<a
						key={app.name}
						href={app.url}
						aria-label={`${app.name}: ${app.description}`}
						className="col-span-full -mx-2 grid min-h-[44px] grid-cols-subgrid content-center px-2 py-1.5 hover:bg-[#00ff4114] pointer-fine:min-h-0 @xl:pointer-fine:py-0.5"
					>
						<span className={META}>drwxr-xr-x</span>
						<span className={META}>lior</span>
						<span className={META}>staff</span>
						<span className={META}>{date}</span>
						<img
							src={app.icon}
							alt=""
							width={20}
							height={20}
							className="mt-0.5 size-5 rounded-[5px]"
						/>
						<span className="text-[#00ffff]">{app.url.slice(1)}</span>
						<span className="font-semibold text-[#00ff41]">{app.name}</span>
						<span className="col-span-2 col-start-2 text-[#888] @xl:col-span-1 @xl:col-start-auto">
							{app.description}
						</span>
					</a>
				))}
			</div>
		</div>
	);
};
