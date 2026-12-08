import { getKatexCss } from "@/lib/render-math";
import { getMermaidCss } from "@/lib/render-mermaid";

export const ARTICLE_BASE_CSS = `
	html, body {
		margin: 0;
		padding: 0;
		background: #ffffff;
		color: #3f3f3f;
		color-scheme: light;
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

const IFRAME_OVERFLOW_CSS = `
	body {
		overflow: hidden;
	}
`;

const STANDALONE_OVERFLOW_CSS = `
	body {
		overflow: auto;
	}
`;

const PRINT_CSS = `
	@page {
		margin: 16mm;
	}
	@media print {
		html, body {
			background: #ffffff;
		}
		.markdown-preview {
			max-width: none;
			margin: 0;
			padding: 0;
		}
	}
`;

export function getPreviewFrameCss(): string {
	return `${ARTICLE_BASE_CSS}${IFRAME_OVERFLOW_CSS}${getKatexCss()}${getMermaidCss()}`;
}

export function embedJson(value: unknown): string {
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

export async function inlineBlobUrls(html: string): Promise<string> {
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

export function sanitizeFileName(name: string): string {
	const trimmed = name.trim() || "未命名";
	const base = trimmed.split(/[/\\]/).pop() ?? trimmed;
	let result = "";
	for (const char of base) {
		const code = char.codePointAt(0) ?? 0;
		if (code < 32 || '<>:"/\\|?*'.includes(char)) {
			result += "_";
		} else {
			result += char;
		}
	}
	return result || "未命名";
}

export function getExportFileName(name: string, extension: string): string {
	const sanitized = sanitizeFileName(name);
	const stem = sanitized.replace(/\.[^.]+$/, "") || "未命名";
	return `${stem}.${extension}`;
}

export function downloadBlob(filename: string, blob: Blob): void {
	const url = URL.createObjectURL(blob);
	const link = document.createElement("a");
	link.href = url;
	link.download = filename;
	link.rel = "noopener";
	document.body.append(link);
	link.click();
	link.remove();
	window.setTimeout(() => {
		URL.revokeObjectURL(url);
	}, 1_000);
}

export function downloadTextFile(filename: string, content: string, mime: string): void {
	downloadBlob(filename, new Blob([content], { type: `${mime};charset=utf-8` }));
}

export async function buildStandaloneArticleHtml(options: {
	html: string;
	css: string;
	title: string;
}): Promise<string> {
	const inlined = await inlineBlobUrls(options.html);
	const title = escapeHtml(options.title.trim() || "未命名");
	return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<title>${title}</title>
<style>${ARTICLE_BASE_CSS}${STANDALONE_OVERFLOW_CSS}${getKatexCss()}${getMermaidCss()}${options.css}${PRINT_CSS}</style>
</head>
<body>
<article class="markdown-preview">${inlined}</article>
</body>
</html>`;
}

export async function printArticleAsPdf(options: {
	html: string;
	css: string;
	title: string;
}): Promise<void> {
	const documentSource = await buildStandaloneArticleHtml(options);
	await new Promise<void>((resolve, reject) => {
		const iframe = document.createElement("iframe");
		iframe.title = options.title.trim() || "导出 PDF";
		iframe.style.position = "fixed";
		iframe.style.right = "0";
		iframe.style.bottom = "0";
		iframe.style.width = "0";
		iframe.style.height = "0";
		iframe.style.border = "0";
		const cleanup = () => {
			iframe.remove();
		};
		iframe.addEventListener(
			"load",
			() => {
				const frameWindow = iframe.contentWindow;
				if (!frameWindow) {
					cleanup();
					reject(new Error("无法打开打印预览。"));
					return;
				}
				let settled = false;
				const finish = () => {
					if (settled) {
						return;
					}
					settled = true;
					frameWindow.removeEventListener("afterprint", finish);
					cleanup();
					resolve();
				};
				frameWindow.addEventListener("afterprint", finish);
				window.setTimeout(finish, 60_000);
				try {
					frameWindow.focus();
					frameWindow.print();
				} catch (error) {
					frameWindow.removeEventListener("afterprint", finish);
					cleanup();
					reject(error instanceof Error ? error : new Error("无法打开打印预览。"));
				}
			},
			{ once: true },
		);
		iframe.srcdoc = documentSource;
		document.body.append(iframe);
	});
}

function escapeHtml(value: string): string {
	return value
		.replaceAll("&", "&amp;")
		.replaceAll("<", "&lt;")
		.replaceAll(">", "&gt;")
		.replaceAll('"', "&quot;");
}
