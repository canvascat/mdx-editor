import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
import { defineConfig, lazyPlugins } from "vite-plus";

import pkg from "./package.json" with { type: "json" };

const base = process.env.DEPLOY_BASE ?? "/";

const isolationHeaders = {
	"Cross-Origin-Opener-Policy": "same-origin",
	"Cross-Origin-Embedder-Policy": "require-corp",
};

export default defineConfig({
	base,
	define: {
		__APP_VERSION__: JSON.stringify(pkg.version),
	},
	staged: {
		"*": "vp check --fix",
	},
	fmt: {
		useTabs: true,
		ignorePatterns: ["public/coi-serviceworker.js", "LICENSE"],
	},
	lint: {
		ignorePatterns: ["public/coi-serviceworker.js"],
		plugins: ["react", "typescript", "oxc"],
		rules: {
			"react/rules-of-hooks": "error",
			"react/only-export-components": [
				"warn",
				{
					allowConstantExport: true,
				},
			],
			"vite-plus/prefer-vite-plus-imports": "error",
		},
		options: {
			typeAware: true,
			typeCheck: true,
		},
		jsPlugins: [
			{
				name: "vite-plus",
				specifier: "vite-plus/oxlint-plugin",
			},
		],
	},
	resolve: {
		tsconfigPaths: true,
	},
	optimizeDeps: {
		exclude: ["satteri", "@bruits/satteri-wasm32-wasi"],
	},
	worker: {
		format: "es",
	},
	server: {
		headers: isolationHeaders,
	},
	preview: {
		headers: isolationHeaders,
	},
	build: {
		rollupOptions: {
			output: {
				chunkFileNames(chunkInfo) {
					const ids = [chunkInfo.facadeModuleId, ...chunkInfo.moduleIds].join("\n");
					if (/[/\\](?:@shikijs|shiki)[/\\]/.test(ids)) {
						return "assets/shiki/[name]-[hash].js";
					}
					if (
						/[/\\](?:mermaid|@mermaid-js|cytoscape(?:-cose-bilkent)?|elkjs|khroma|dagre(?:-d3-es)?|langium|chevrotain|vscode-languageserver(?:-types)?)[/\\]/.test(
							ids,
						) ||
						/[/\\]d3-(?:selection|shape|axis|array|scale|interpolate|time|format|path|hierarchy|force|ease|transition|zoom|dispatch|timer|quadtree|brush|chord|contour|delaunay|dsv|fetch|geo|polygon|random|scale-chromatic|time-format)[/\\]/.test(
							ids,
						)
					) {
						return "assets/mermaid/[name]-[hash].js";
					}
					return "assets/[name]-[hash].js";
				},
			},
		},
	},
	plugins: lazyPlugins(() => [
		react(),
		tailwindcss(),
		VitePWA({
			registerType: "prompt",
			injectRegister: false,
			includeAssets: ["favicon.svg", "apple-touch-icon-180x180.png"],
			manifest: {
				name: "mdx-editor",
				short_name: "mdx-editor",
				description: "本地优先的 MDX 笔记编辑器",
				theme_color: "#0a0a0a",
				background_color: "#ffffff",
				display: "standalone",
				start_url: base,
				scope: base,
				lang: "zh-CN",
				icons: [
					{
						src: "pwa-192x192.png",
						sizes: "192x192",
						type: "image/png",
					},
					{
						src: "pwa-512x512.png",
						sizes: "512x512",
						type: "image/png",
						purpose: "any",
					},
					{
						src: "pwa-512x512.png",
						sizes: "512x512",
						type: "image/png",
						purpose: "maskable",
					},
				],
			},
			workbox: {
				globPatterns: ["**/*.{js,css,html,svg,png,ico,woff,woff2,wasm}"],
				// Shiki grammars are loaded on demand; do not precache the whole set.
				globIgnores: ["**/assets/shiki/**", "**/assets/mermaid/**"],
				navigateFallback: `${base}index.html`,
				// Sätteri's WASM is ~3.2 MB, above Workbox's 2 MiB default.
				maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
				runtimeCaching: [
					{
						urlPattern: ({ url, sameOrigin }) =>
							sameOrigin && url.pathname.includes("/assets/shiki/"),
						handler: "CacheFirst",
						options: {
							cacheName: "shiki-grammars",
							expiration: {
								maxEntries: 80,
								maxAgeSeconds: 60 * 60 * 24 * 30,
							},
						},
					},
					{
						urlPattern: ({ url, sameOrigin }) =>
							sameOrigin && url.pathname.includes("/assets/mermaid/"),
						handler: "CacheFirst",
						options: {
							cacheName: "mermaid-diagrams",
							expiration: {
								maxEntries: 40,
								maxAgeSeconds: 60 * 60 * 24 * 30,
							},
						},
					},
				],
			},
		}),
	]),
});
