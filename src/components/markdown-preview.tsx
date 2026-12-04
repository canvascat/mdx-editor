import { useLayoutEffect, useRef, useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

type MarkdownPreviewProps = {
	html: string;
	css?: string;
	error: string | null;
};

const PREVIEW_MESSAGE_SOURCE = "mdx-editor-preview";

const PREVIEW_BASE_CSS = `
	html, body {
		margin: 0;
		padding: 0;
		background: #ffffff;
		color: #3f3f3f;
		color-scheme: light;
	}
	body {
		overflow: hidden;
	}
	*, *::before, *::after {
		box-sizing: border-box;
	}
	.markdown-preview {
		max-width: 48rem;
		margin: 0 auto;
		padding: 1.25rem 1.5rem;
		min-height: 100%;
	}
	.markdown-preview > *:first-child {
		margin-top: 0;
	}
	img, video, svg {
		max-width: 100%;
		height: auto;
	}
`;

const PREVIEW_BOOTSTRAP = `
(() => {
	const source = ${JSON.stringify(PREVIEW_MESSAGE_SOURCE)};
	const dataEl = document.getElementById("mdx-preview-data");
	const theme = document.getElementById("mdx-preview-theme");
	const root = document.getElementById("mdx-preview-root");
	if (!dataEl || !theme || !root) {
		return;
	}
	const data = JSON.parse(dataEl.textContent || "{}");
	theme.textContent = data.css || "";
	root.innerHTML = data.html || "";

	const sendHeight = () => {
		const height = Math.max(
			root.scrollHeight,
			document.documentElement.scrollHeight,
			document.body.scrollHeight,
		);
		parent.postMessage({ source, type: "height", height }, "*");
	};

	document.addEventListener("click", (event) => {
		const target = event.target;
		if (!(target instanceof Element)) {
			return;
		}
		const anchor = target.closest("a");
		if (!(anchor instanceof HTMLAnchorElement)) {
			return;
		}
		const href = anchor.getAttribute("href");
		if (!href || href.startsWith("#")) {
			return;
		}
		event.preventDefault();
		parent.postMessage({ source, type: "open", href: anchor.href }, "*");
	});

	document.addEventListener("load", sendHeight, true);
	document.fonts?.addEventListener("loadingdone", sendHeight);
	const observer = new ResizeObserver(sendHeight);
	observer.observe(root);
	observer.observe(document.body);
	sendHeight();
})();
`;

type PreviewHeightMessage = {
	source: typeof PREVIEW_MESSAGE_SOURCE;
	type: "height";
	height: number;
};

type PreviewOpenMessage = {
	source: typeof PREVIEW_MESSAGE_SOURCE;
	type: "open";
	href: string;
};

type PreviewMessage = PreviewHeightMessage | PreviewOpenMessage;

function isPreviewMessage(data: unknown): data is PreviewMessage {
	if (!data || typeof data !== "object") {
		return false;
	}
	const message = data as { source?: unknown; type?: unknown; height?: unknown; href?: unknown };
	if (message.source !== PREVIEW_MESSAGE_SOURCE) {
		return false;
	}
	if (
		message.type === "height" &&
		typeof message.height === "number" &&
		Number.isFinite(message.height)
	) {
		return true;
	}
	return message.type === "open" && typeof message.href === "string";
}

function embedJson(value: unknown): string {
	return JSON.stringify(value).replaceAll("<", "\\u003c");
}

function blobToDataUrl(blob: Blob): Promise<string> {
	return new Promise((resolve, reject) => {
		const reader = new FileReader();
		reader.onload = () => {
			if (typeof reader.result === "string") {
				resolve(reader.result);
				return;
			}
			reject(new Error("Failed to read blob."));
		};
		reader.onerror = () => {
			reject(reader.error ?? new Error("Failed to read blob."));
		};
		reader.readAsDataURL(blob);
	});
}

async function inlineBlobUrls(html: string): Promise<string> {
	const urls = [...new Set(html.match(/blob:[^\s"'<>]+/g) ?? [])];
	if (urls.length === 0) {
		return html;
	}
	const replacements = await Promise.all(
		urls.map(async (url) => {
			try {
				const response = await fetch(url);
				const dataUrl = await blobToDataUrl(await response.blob());
				return [url, dataUrl] as const;
			} catch {
				return [url, url] as const;
			}
		}),
	);
	let result = html;
	for (const [url, dataUrl] of replacements) {
		result = result.split(url).join(dataUrl);
	}
	return result;
}

async function buildPreviewSrcdoc(html: string, css: string): Promise<string> {
	const inlined = await inlineBlobUrls(html);
	const payload = embedJson({ html: inlined, css });
	return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<style>${PREVIEW_BASE_CSS}</style>
<style id="mdx-preview-theme"></style>
</head>
<body>
<article class="markdown-preview" id="mdx-preview-root"></article>
<script type="application/json" id="mdx-preview-data">${payload}</script>
<script>${PREVIEW_BOOTSTRAP}</script>
</body>
</html>`;
}

export function MarkdownPreview({ html, css, error }: MarkdownPreviewProps) {
	const containerRef = useRef<HTMLDivElement>(null);
	const iframeRef = useRef<HTMLIFrameElement>(null);
	const contentHeightRef = useRef(0);
	const [srcDoc, setSrcDoc] = useState("");

	useLayoutEffect(() => {
		if (error) {
			return;
		}
		let cancelled = false;
		void buildPreviewSrcdoc(html, css ?? "").then((documentSource) => {
			if (!cancelled) {
				setSrcDoc(documentSource);
			}
		});
		return () => {
			cancelled = true;
		};
	}, [css, error, html]);

	useLayoutEffect(() => {
		if (error) {
			return;
		}

		const iframe = iframeRef.current;
		const container = containerRef.current;
		if (!iframe) {
			return;
		}

		const applyHeight = (contentHeight: number) => {
			contentHeightRef.current = contentHeight;
			const minHeight = container?.clientHeight ?? 0;
			iframe.style.height = `${String(Math.max(contentHeight, minHeight))}px`;
		};

		const onMessage = (event: MessageEvent) => {
			if (event.source !== iframe.contentWindow || !isPreviewMessage(event.data)) {
				return;
			}
			if (event.data.type === "height") {
				applyHeight(event.data.height);
				return;
			}
			try {
				const url = new URL(event.data.href);
				if (url.protocol === "http:" || url.protocol === "https:") {
					window.open(url.href, "_blank", "noopener,noreferrer");
				}
			} catch {
				// Ignore malformed URLs rather than navigating the preview frame.
			}
		};

		const resizeObserver = container
			? new ResizeObserver(() => {
					applyHeight(contentHeightRef.current);
				})
			: null;
		if (container && resizeObserver) {
			resizeObserver.observe(container);
		}
		window.addEventListener("message", onMessage);

		return () => {
			window.removeEventListener("message", onMessage);
			resizeObserver?.disconnect();
		};
	}, [error, srcDoc]);

	if (error) {
		return (
			<div className="p-4">
				<Alert variant="destructive">
					<AlertTitle>预览失败</AlertTitle>
					<AlertDescription>{error}</AlertDescription>
				</Alert>
			</div>
		);
	}

	return (
		<div ref={containerRef} className="h-full min-h-0 overflow-auto bg-background">
			<iframe
				ref={iframeRef}
				title="文章预览"
				sandbox="allow-scripts"
				srcDoc={srcDoc}
				className="block min-h-full w-full border-0 bg-white"
			/>
		</div>
	);
}
