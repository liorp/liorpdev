import { existsSync, readdirSync, readFileSync } from "node:fs";
import type { IncomingMessage, ServerResponse } from "node:http";
import { extname, join, resolve } from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

const root = import.meta.dirname;

// Each app has a landing page and may have an intent page one level below it.
const appSlugs = readdirSync(resolve(root, "src/apps")).filter(
	(slug) =>
		existsSync(resolve(root, "src/apps", slug, "main.tsx")) &&
		existsSync(resolve(root, slug, "index.html")),
);

type VercelRedirect = {
	source: string;
	destination: string;
	permanent?: boolean;
	statusCode?: number;
};

// Mirror vercel.json redirects in dev and preview so local checks match production.
function vercelRedirects(): Plugin {
	const configPath = resolve(root, "vercel.json");
	const rules: VercelRedirect[] = existsSync(configPath)
		? (JSON.parse(readFileSync(configPath, "utf8")).redirects ?? [])
		: [];

	const match = (
		pathname: string,
	): { location: string; status: number } | null => {
		for (const rule of rules) {
			const status = rule.statusCode ?? (rule.permanent ? 308 : 307);
			if (rule.source === pathname) {
				return { location: rule.destination, status };
			}
			const wildcard = rule.source.match(/^(.+)\/:(\w+)([+*])$/);
			if (wildcard) {
				const [, prefix, param, quant] = wildcard;
				if (pathname.startsWith(`${prefix}/`)) {
					const rest = pathname.slice(prefix.length + 1);
					if (quant === "*" || rest.length > 0) {
						return {
							location: rule.destination.replace(`:${param}${quant}`, rest),
							status,
						};
					}
				}
			}
		}
		return null;
	};

	const middleware = (
		req: IncomingMessage,
		res: ServerResponse,
		next: () => void,
	) => {
		const [pathname, query] = (req.url ?? "/").split("?");
		const hit = match(pathname);
		if (hit) {
			const location = query ? `${hit.location}?${query}` : hit.location;
			res.writeHead(hit.status, { Location: location });
			res.end();
			return;
		}
		next();
	};

	return {
		name: "vercel-redirects",
		configureServer(server) {
			server.middlewares.use(middleware);
		},
		configurePreviewServer(server) {
			server.middlewares.use(middleware);
		},
	};
}

// Vercel serves a static <dir>/index.html at both /dir and /dir/ (trailingSlash
// is unset in vercel.json). Vite's dev and preview servers send /dir to the
// home page, and dev does the same for /dir/ in public/. This makes both forms
// work locally the way they do in production.
function directoryIndex(): Plugin {
	const rewrite =
		(dirs: () => string[]) =>
		(req: { url?: string }, _res: unknown, next: () => void) => {
			const [rawPath, query] = (req.url ?? "/").split("?");
			const path = rawPath.replace(/\/$/, "");
			if (path && !extname(path)) {
				if (dirs().some((dir) => existsSync(join(dir, path, "index.html")))) {
					req.url = `${path}/index.html${query ? `?${query}` : ""}`;
				}
			}
			next();
		};
	return {
		name: "directory-index",
		configureServer(server) {
			const { root, publicDir } = server.config;
			server.middlewares.use(rewrite(() => [root, publicDir]));
		},
		configurePreviewServer(server) {
			const { root, build } = server.config;
			server.middlewares.use(rewrite(() => [resolve(root, build.outDir)]));
		},
	};
}

// https://vitejs.dev/config/
export default defineConfig({
	plugins: [react(), tailwindcss(), vercelRedirects(), directoryIndex()],
	resolve: {
		alias: { "@": resolve(root, "src") },
	},
	build: {
		rollupOptions: {
			input: {
				main: resolve(root, "index.html"),
				...Object.fromEntries(
					appSlugs.flatMap((slug) =>
						[
							slug,
							...readdirSync(resolve(root, slug)).map(
								(name) => `${slug}/${name}`,
							),
						]
							.filter((path) => existsSync(resolve(root, path, "index.html")))
							.map((path) => [path, resolve(root, path, "index.html")]),
					),
				),
			},
		},
	},
});
