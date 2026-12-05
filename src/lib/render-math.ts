import katex from "katex";
import katexCss from "katex/dist/katex.min.css?raw";

const katexFonts = import.meta.glob("../../node_modules/katex/dist/fonts/*.woff2", {
	eager: true,
	query: "?inline",
	import: "default",
}) as Record<string, string>;

const MATH_CODE_SELECTOR = "code.language-math, code.math-inline, code.math-display";

let cachedCss: string | null = null;

export function isMathCodeElement(code: Element): boolean {
	return (
		code.classList.contains("math-inline") ||
		code.classList.contains("math-display") ||
		code.classList.contains("language-math")
	);
}

export function getKatexCss(): string {
	cachedCss ??= `${rewriteKatexFontUrls(katexCss)}\n${MATH_LAYOUT_CSS}`;
	return cachedCss;
}

export function renderMathInRoot(root: ParentNode): void {
	const codes = uniqueElements([...root.querySelectorAll(MATH_CODE_SELECTOR)]);
	for (const code of codes) {
		if (code.closest(".mdx-math")) {
			continue;
		}
		renderMathCode(code);
	}
}

function renderMathCode(code: Element): void {
	const tex = (code.textContent ?? "").trim();
	const display = isDisplayMath(code);
	const doc = code.ownerDocument;
	const wrapper = doc.createElement(display ? "div" : "span");
	wrapper.className = display ? "mdx-math mdx-math-display" : "mdx-math mdx-math-inline";
	if (tex) {
		wrapper.setAttribute("data-latex", tex);
	}
	try {
		wrapper.innerHTML = katex.renderToString(tex, {
			throwOnError: false,
			displayMode: display,
			output: "html",
			strict: "ignore",
			trust: false,
		});
	} catch {
		wrapper.textContent = tex || "公式渲染失败";
		wrapper.classList.add("mdx-math-error");
	}

	const pre = code.parentElement;
	if (display && pre?.tagName === "PRE") {
		pre.replaceWith(wrapper);
		return;
	}
	code.replaceWith(wrapper);
}

function isDisplayMath(code: Element): boolean {
	if (code.classList.contains("math-inline")) {
		return false;
	}
	return code.classList.contains("math-display") || code.parentElement?.tagName === "PRE";
}

function rewriteKatexFontUrls(css: string): string {
	const byFile = new Map<string, string>();
	for (const [path, dataUrl] of Object.entries(katexFonts)) {
		const file = path.split("/").pop();
		if (file) {
			byFile.set(file, dataUrl);
		}
	}

	// Drop woff/ttf fallbacks so inlined CSS only needs the woff2 faces.
	const withoutLegacy = css.replace(
		/,\s*url\((['"]?)fonts\/[^)'"]+\.(?:woff|ttf)\1\)\s*format\((['"]?)(?:woff|truetype)\2\)/g,
		"",
	);
	return withoutLegacy.replace(
		/url\((['"]?)([^)'"]+)\1\)/g,
		(match, _quote: string, url: string) => {
			const file = url.split("/").pop()?.split("?")[0];
			if (!file) {
				return match;
			}
			const dataUrl = byFile.get(file);
			return dataUrl ? `url(${dataUrl})` : match;
		},
	);
}

function uniqueElements(elements: Element[]): Element[] {
	return [...new Set(elements)];
}

const MATH_LAYOUT_CSS = `
.mdx-math-display {
	margin: 1em 0;
	overflow-x: auto;
	text-align: center;
}
.mdx-math-inline {
	display: inline;
	vertical-align: middle;
}
.mdx-math-display .katex-display {
	margin: 0;
}
.mdx-math-error {
	color: #cc0000;
}
`.trim();

export async function replaceMathWithImages(article: HTMLElement): Promise<void> {
	const nodes = [...article.querySelectorAll(".mdx-math")];
	if (nodes.length === 0) {
		return;
	}
	for (const node of nodes) {
		try {
			const dataUrl = await renderMathElementToPng(node);
			const image = article.ownerDocument.createElement("img");
			image.src = dataUrl;
			image.alt = node.getAttribute("data-latex") ?? "公式";
			image.className = node.className;
			if (node.classList.contains("mdx-math-inline")) {
				image.style.display = "inline";
				image.style.verticalAlign = "middle";
				image.style.margin = "0 0.15em";
			} else {
				image.style.display = "block";
				image.style.margin = "1em auto";
				image.style.maxWidth = "100%";
				image.style.height = "auto";
			}
			node.replaceWith(image);
		} catch {
			// Keep the KaTeX HTML if the snapshot fails.
		}
	}
}

async function renderMathElementToPng(node: Element): Promise<string> {
	const host = ensureMathCaptureHost();
	const clone = document.importNode(node, true) as HTMLElement;
	host.replaceChildren(clone);
	await document.fonts.ready;
	await nextFrame();
	const rect = clone.getBoundingClientRect();
	const width = Math.max(1, Math.ceil(rect.width));
	const height = Math.max(1, Math.ceil(rect.height));
	const svg =
		`<svg xmlns="http://www.w3.org/2000/svg" width="${String(width)}" height="${String(height)}">` +
		`<foreignObject width="100%" height="100%">` +
		`<div xmlns="http://www.w3.org/1999/xhtml" style="display:inline-block;color:#3f3f3f;background:transparent;">` +
		`<style>${getKatexCss()}</style>${clone.outerHTML}</div></foreignObject></svg>`;
	const image = await loadSvgImage(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`);
	const scale = Math.min(3, Math.max(2, window.devicePixelRatio || 2));
	const canvas = document.createElement("canvas");
	canvas.width = Math.max(1, Math.round(width * scale));
	canvas.height = Math.max(1, Math.round(height * scale));
	const context = canvas.getContext("2d");
	if (!context) {
		throw new Error("无法导出公式图片");
	}
	context.scale(scale, scale);
	context.drawImage(image, 0, 0, width, height);
	host.replaceChildren();
	return canvas.toDataURL("image/png");
}

let mathCaptureHost: HTMLElement | null = null;

function ensureMathCaptureHost(): HTMLElement {
	if (mathCaptureHost?.isConnected) {
		return mathCaptureHost;
	}
	let style = document.getElementById("mdx-math-capture-style");
	if (!style) {
		style = document.createElement("style");
		style.id = "mdx-math-capture-style";
		style.textContent = getKatexCss();
		document.head.append(style);
	}
	const host = document.createElement("div");
	host.id = "mdx-math-capture-host";
	host.setAttribute("aria-hidden", "true");
	host.style.cssText =
		"position:fixed;left:0;top:0;opacity:0;pointer-events:none;z-index:-1;color:#3f3f3f;";
	document.body.append(host);
	mathCaptureHost = host;
	return host;
}

function loadSvgImage(url: string): Promise<HTMLImageElement> {
	return new Promise((resolve, reject) => {
		const image = new Image();
		image.onload = () => {
			resolve(image);
		};
		image.onerror = () => {
			reject(new Error("公式图片生成失败"));
		};
		image.src = url;
	});
}

function nextFrame(): Promise<void> {
	return new Promise((resolve) => {
		requestAnimationFrame(() => {
			requestAnimationFrame(() => {
				resolve();
			});
		});
	});
}
