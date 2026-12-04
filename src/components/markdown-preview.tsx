import { useLayoutEffect, useRef } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

type MarkdownPreviewProps = {
	html: string;
	css?: string;
	error: string | null;
};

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

function ensurePreviewShell(doc: Document): void {
	if (doc.getElementById("mdx-preview-root")) {
		return;
	}

	doc.documentElement.lang = "zh-CN";

	const viewport = doc.createElement("meta");
	viewport.name = "viewport";
	viewport.content = "width=device-width, initial-scale=1";
	doc.head.appendChild(viewport);

	const colorScheme = doc.createElement("meta");
	colorScheme.name = "color-scheme";
	colorScheme.content = "light";
	doc.head.appendChild(colorScheme);

	const baseStyle = doc.createElement("style");
	baseStyle.textContent = PREVIEW_BASE_CSS;
	doc.head.appendChild(baseStyle);

	const themeStyle = doc.createElement("style");
	themeStyle.id = "mdx-preview-theme";
	doc.head.appendChild(themeStyle);

	const article = doc.createElement("article");
	article.className = "markdown-preview";
	article.id = "mdx-preview-root";
	doc.body.appendChild(article);
}

export function MarkdownPreview({ html, css, error }: MarkdownPreviewProps) {
	const containerRef = useRef<HTMLDivElement>(null);
	const iframeRef = useRef<HTMLIFrameElement>(null);

	useLayoutEffect(() => {
		if (error) {
			return;
		}

		const iframe = iframeRef.current;
		const container = containerRef.current;
		if (!iframe) {
			return;
		}

		const observers: ResizeObserver[] = [];

		const syncHeight = () => {
			const doc = iframe.contentDocument;
			const root = doc?.getElementById("mdx-preview-root");
			if (!doc || !root) {
				return;
			}
			const contentHeight = Math.max(root.scrollHeight, doc.documentElement.scrollHeight);
			const minHeight = container?.clientHeight ?? 0;
			iframe.style.height = `${String(Math.max(contentHeight, minHeight))}px`;
		};

		const applyContent = () => {
			const doc = iframe.contentDocument;
			if (!doc) {
				return;
			}
			ensurePreviewShell(doc);
			const theme = doc.getElementById("mdx-preview-theme");
			if (theme) {
				theme.textContent = css ?? "";
			}
			const root = doc.getElementById("mdx-preview-root");
			if (root) {
				root.innerHTML = html;
			}
			syncHeight();
		};

		const handlePreviewClick = (event: MouseEvent) => {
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
			try {
				const url = new URL(anchor.href, window.location.href);
				if (url.protocol === "http:" || url.protocol === "https:") {
					window.open(url.href, "_blank", "noopener,noreferrer");
				}
			} catch {
				// Ignore malformed URLs rather than navigating the preview frame.
			}
		};

		const disconnectObservers = () => {
			for (const observer of observers.splice(0)) {
				observer.disconnect();
			}
		};

		const bindDocument = () => {
			const doc = iframe.contentDocument;
			if (!doc) {
				return;
			}
			ensurePreviewShell(doc);
			const root = doc.getElementById("mdx-preview-root");
			if (!root) {
				return;
			}

			disconnectObservers();
			doc.removeEventListener("click", handlePreviewClick);
			doc.addEventListener("click", handlePreviewClick);
			doc.addEventListener("load", syncHeight, true);
			doc.fonts?.addEventListener("loadingdone", syncHeight);

			const resizeObserver = new ResizeObserver(() => {
				syncHeight();
			});
			resizeObserver.observe(root);
			resizeObserver.observe(doc.body);
			if (container) {
				resizeObserver.observe(container);
			}
			observers.push(resizeObserver);
			applyContent();
		};

		const handleLoad = () => {
			bindDocument();
		};

		iframe.addEventListener("load", handleLoad);
		if (iframe.contentDocument?.readyState === "complete") {
			bindDocument();
		}

		return () => {
			iframe.removeEventListener("load", handleLoad);
			const doc = iframe.contentDocument;
			doc?.removeEventListener("click", handlePreviewClick);
			doc?.removeEventListener("load", syncHeight, true);
			doc?.fonts?.removeEventListener("loadingdone", syncHeight);
			disconnectObservers();
		};
	}, [css, error, html]);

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
				sandbox="allow-same-origin"
				src="about:blank"
				className="block min-h-full w-full border-0 bg-white"
			/>
		</div>
	);
}
