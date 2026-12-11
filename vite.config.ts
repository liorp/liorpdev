import { existsSync, readdirSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

const root = import.meta.dirname;

// One landing page per app: <slug>/index.html -> src/apps/<slug>/main.tsx.
// Every folder in src/apps with a main.tsx and a matching <slug>/index.html is a page.
const appSlugs = readdirSync(resolve(root, "src/apps")).filter(
	(slug) =>
		existsSync(resolve(root, "src/apps", slug, "main.tsx")) &&
		existsSync(resolve(root, slug, "index.html")),
);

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
	plugins: [react(), tailwindcss(), directoryIndex()],
	resolve: {
		alias: { "@": resolve(root, "src") },
	},
	build: {
		rollupOptions: {
			input: {
				main: resolve(root, "index.html"),
				...Object.fromEntries(
					appSlugs.map((slug) => [slug, resolve(root, slug, "index.html")]),
				),
			},
		},
	},
});
