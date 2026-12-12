import type { ReactNode } from "react";
import { AsciiArt, Listing, SkillTag } from "../component";
import { apps, projects, skills, socialLinks } from "../const";
import { commandHelp } from "../const/commands";
import { initialPosts } from "../hook/useBlogPosts";

const NeofetchInfo = () => (
	<div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-1 mt-4 text-sm">
		<div>
			<span className="text-(--term-amber)">OS:</span>{" "}
			<span className="text-(--term-muted)">Human v2.0</span>
		</div>
		<div>
			<span className="text-(--term-amber)">Role:</span>{" "}
			<span className="text-(--term-muted)">Cofounder & CTO</span>
		</div>
		<div>
			<span className="text-(--term-amber)">Shell:</span>{" "}
			<span className="text-(--term-muted)">zsh 6.7</span>
		</div>
		<div>
			<span className="text-(--term-amber)">Specialty:</span>{" "}
			<span className="text-(--term-muted)">AI Systems & Platforms</span>
		</div>
		<div>
			<span className="text-(--term-amber)">Uptime:</span>{" "}
			<span className="text-(--term-muted)">20+ years</span>
		</div>
		<div>
			<span className="text-(--term-amber)">Status:</span>{" "}
			<span className="status-online">
				<span className="status-dot" />
				Online
			</span>
		</div>
	</div>
);
const AboutContent = () => (
	<div className="command-output text-(--term-muted) leading-relaxed">
		Building AI-native products and the platforms behind them.
		<br />I lead technology from zero to production — setting direction,
		building teams, and staying close to the code.
		<br />
		Hands-on builder. Systems thinker. Operator.
	</div>
);
const ConnectLinks = () => (
	<div className="command-output flex gap-6 connect-links">
		{socialLinks.map((link) => (
			<a
				key={link.name}
				href={link.url}
				target="_blank"
				rel="noreferrer"
				className="text-(--term-cyan) hover:text-(--term-green) transition-all glitch"
			>
				[{link.icon}] {link.name}
			</a>
		))}
	</div>
);
const resumeUrl = "https://blog.liorp.dev/resume/";
const BlogPosts = ({ posts }: { posts: typeof initialPosts }) => (
	<div className="command-output">
		{posts.map(({ url, title, date }) => (
			<div key={url} className="flex gap-3">
				<time className="text-(--term-muted)">{date}</time>
				<a href={url} className="truncate" title={title}>
					{title}
				</a>
			</div>
		))}
		<div className="mt-2 flex gap-5">
			<a href="https://blog.liorp.dev/">all posts -&gt;</a>
			<a href={resumeUrl}>resume -&gt;</a>
		</div>
	</div>
);

export const getCommandOutput = (
	cmd: string,
	posts = initialPosts,
): ReactNode => {
	const trimmed = cmd.trim().toLowerCase().replace(/\s+/g, " ");
	const parts = trimmed.split(" ");
	const baseCmd = parts[0];
	const directory = trimmed.match(
		/^ls (?:-(?:la|l|a) )?(?:[.~]\/)?(skills|projects|apps|blog|connect)\/?$/,
	)?.[1];
	switch (directory ?? trimmed) {
		case "help":
			return (
				<div className="text-(--term-muted)">
					Available commands:
					{Object.entries(commandHelp).map(([name, description]) => (
						<div key={name}>
							<span className="text-(--term-green)">{name}</span> -{" "}
							{description}
						</div>
					))}
				</div>
			);
		case "clear":
			return "__CLEAR__";
		case "replay":
			return "__REPLAY__";
		case "whoami":
			return <span className="text-(--term-green)">lior</span>;
		case "pwd":
			return <span className="text-(--term-muted)">/home/lior</span>;
		case "neofetch":
		case "neofetch --ascii":
			return (
				<>
					<AsciiArt />
					<NeofetchInfo />
				</>
			);
		case "ls":
		case "ls -la":
		case "ls -l":
		case "ls -a":
			return (
				<div className="text-(--term-muted)">
					{[
						"about.txt",
						"resume.txt",
						"skills/",
						"projects/",
						"apps/",
						"blog/",
						"connect/",
					].map((name) => (
						<div key={name}>
							<span className="text-(--term-cyan)">
								{name.endsWith("/") ? "drwxr-xr-x" : "-rw-r--r--"}
							</span>{" "}
							{name}
						</div>
					))}
				</div>
			);
		case "skills":
			return (
				<div className="command-output flex flex-wrap gap-1 mt-2">
					{skills.map((skill) => (
						<SkillTag key={skill}>{skill}</SkillTag>
					))}
				</div>
			);
		case "projects":
			return <Listing entries={projects} />;
		case "apps":
			return <Listing entries={apps} />;
		case "blog":
		case "head -n 3 ~/blog":
			return <BlogPosts posts={posts} />;
		case "resume":
		case "cat resume.txt":
			return (
				<div className="text-(--term-muted)">
					Lior Pollak — Cofounder &amp; CTO building AI-native products, teams,
					and platforms. <a href={resumeUrl}>resume -&gt;</a>
				</div>
			);
		case "contact":
		case "connect":
			return <ConnectLinks />;
		case "about":
		case "cat about.txt":
			return <AboutContent />;
	}
	if (baseCmd === "cat") {
		const file = parts[1];
		if (!file) {
			return (
				<span className="text-(--term-red)">cat: missing file operand</span>
			);
		}
		return (
			<span className="text-(--term-red)">
				cat: {file}: No such file or directory
			</span>
		);
	}

	if (baseCmd === "echo") {
		const text = cmd.trim().slice(5);
		return <span className="text-(--term-muted)">{text || ""}</span>;
	}

	if (trimmed === "date") {
		return <span className="text-(--term-muted)">{new Date().toString()}</span>;
	}

	if (trimmed === "uname" || trimmed === "uname -a") {
		return (
			<span className="text-(--term-muted)">
				Human v2.0 lior-dev 20+ years experience
			</span>
		);
	}

	if (trimmed === "history") {
		return "__HISTORY__";
	}

	if (trimmed === "") {
		return null;
	}

	return (
		<span className="text-(--term-red)">zsh: command not found: {baseCmd}</span>
	);
};
