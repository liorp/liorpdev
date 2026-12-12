import { cn } from "@/lib/utils";
import { type AppData, otherApps } from "./data";
import { type Theme, themed } from "./theme";

type Props = { app: AppData; theme: Theme; className?: string };

const linkClass =
	"inline-flex min-h-11 items-center rounded-app-sm underline decoration-app-line underline-offset-[0.25em] transition-[text-decoration-color,color] duration-150 ease-out hover:decoration-current motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-app-text";

/** Section 7 of every page: privacy, terms, support, the other six apps, copyright. */
export function Footer({ app, theme, className }: Props) {
	return (
		<footer
			{...themed(
				theme,
				cn(
					"border-t border-app-line bg-app-bg py-app-stack text-app-small text-app-muted",
					className,
				),
			)}
		>
			<div className="mx-auto grid max-w-app gap-app-gap px-app-gutter md:grid-cols-[1fr_2fr]">
				<nav aria-label={app.shortName}>
					<h2 className="font-app-display text-app-body font-semibold text-app-text">
						{app.shortName}
					</h2>
					<ul className="mt-2">
						{app.tool && (
							<li>
								<a className={linkClass} href="#tool">
									{app.tool.title}
								</a>
							</li>
						)}
						<li>
							<a className={linkClass} href={`/privacy/#${app.slug}`}>
								Privacy Policy
							</a>
						</li>
						<li>
							<a className={linkClass} href="/terms/">
								Terms of Use
							</a>
						</li>
						<li>
							<a className={linkClass} href="/support/">
								Support
							</a>
						</li>
						<li>
							<a className={linkClass} href={`mailto:${app.supportEmail}`}>
								{app.supportEmail}
							</a>
						</li>
					</ul>
				</nav>
				<nav aria-label="More apps">
					<h2 className="font-app-display text-app-body font-semibold text-app-text">
						More apps by Lior Polak
					</h2>
					<ul className="mt-2 grid gap-x-app-gap sm:grid-cols-2">
						{otherApps(app.slug).map((other) => (
							<li key={other.slug}>
								<a className={linkClass} href={`/${other.slug}/`}>
									{other.name}
								</a>
							</li>
						))}
					</ul>
				</nav>
				<p className="md:col-span-2">
					© 2026 Lior Polak ·{" "}
					<a className={linkClass} href="/">
						liorp.dev
					</a>
				</p>
			</div>
		</footer>
	);
}
