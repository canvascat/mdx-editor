import type { Mermaid } from "mermaid";

const MERMAID_LAYOUT_CSS = `
.mdx-mermaid {
	margin: 1.25em 0;
	overflow-x: auto;
	text-align: center;
}
.mdx-mermaid svg {
	max-width: 100%;
	height: auto;
}
.mdx-mermaid-error {
	margin: 1.25em 0;
	padding: 0.75em 1em;
	border-radius: 8px;
	border: 1px solid #f0c2c2;
	background: #fff5f5;
	color: #9b1c1c;
	font-size: 0.9em;
	white-space: pre-wrap;
}
.mdx-mermaid-image {
	margin: 1.25em 0;
	text-align: center;
}
.mdx-mermaid-image img {
	max-width: 100%;
	height: auto;
}
`;

let mermaidPromise: Promise<Mermaid> | null = null;
let renderSeq = 0;

async function getMermaid(): Promise<Mermaid> {
	mermaidPromise ??= (async () => {
		const mod = await import("mermaid");
		const mermaid = mod.default;
		mermaid.initialize({
			startOnLoad: false,
			theme: "default",
			securityLevel: "strict",
			fontFamily: "system-ui, -apple-system, sans-serif",
			flowchart: { htmlLabels: false },
		});
		return mermaid;
	})();
	return mermaidPromise;
}

export function isMermaidCodeElement(code: Element): boolean {
	return fenceHasLanguage(code, "mermaid");
}

function fenceHasLanguage(code: Element, language: string): boolean {
	return [...code.classList].some((name) => name.toLowerCase() === `language-${language}`);
}

export function getMermaidCss(): string {
	return MERMAID_LAYOUT_CSS;
}

export async function renderMermaidInRoot(root: ParentNode): Promise<void> {
	const codes = [...root.querySelectorAll("pre > code")].filter(isMermaidCodeElement);
	if (codes.length === 0) {
		return;
	}
	const mermaid = await getMermaid();
	for (const code of codes) {
		await replaceMermaidBlock(code, mermaid);
	}
}

async function replaceMermaidBlock(code: Element, mermaid: Mermaid): Promise<void> {
	const pre = code.parentElement;
	if (!(pre instanceof HTMLElement)) {
		return;
	}
	const source = (code.textContent ?? "").trim();
	const doc = pre.ownerDocument;
	if (!source) {
		const note = doc.createElement("p");
		note.className = "mdx-mermaid-error";
		note.textContent = "Mermaid 内容为空";
		pre.replaceWith(note);
		return;
	}

	const id = `mdx-mermaid-${String(++renderSeq)}`;
	try {
		const { svg } = await mermaid.render(id, source);
		const wrapper = doc.createElement("div");
		wrapper.className = "mdx-mermaid";
		wrapper.setAttribute("data-mermaid", source);
		wrapper.innerHTML = svg;
		const svgEl = wrapper.querySelector("svg");
		if (svgEl) {
			svgEl.removeAttribute("height");
			if (!svgEl.getAttribute("role")) {
				svgEl.setAttribute("role", "img");
			}
			svgEl.setAttribute("aria-label", "Mermaid 图表");
		}
		pre.replaceWith(wrapper);
	} catch (error) {
		const note = doc.createElement("p");
		note.className = "mdx-mermaid-error";
		const message = error instanceof Error ? error.message : "Mermaid 渲染失败";
		note.textContent = message;
		pre.replaceWith(note);
	}
}

/** Prefer inline SVG for WeChat; convert a diagram to PNG only when SVG handling fails. */
export async function prepareMermaidForWeChat(article: HTMLElement): Promise<void> {
	const nodes = [...article.querySelectorAll(".mdx-mermaid")];
	for (const node of nodes) {
		if (!(node instanceof HTMLElement)) {
			continue;
		}
		const svg = node.querySelector("svg");
		if (!svg) {
			continue;
		}
		try {
			// Keep SVG when it serializes cleanly.
			const serialized = new XMLSerializer().serializeToString(svg);
			if (!serialized.includes("<svg")) {
				throw new Error("invalid svg");
			}
			// Strip interactive handlers Mermaid may attach; WeChat does not need them.
			for (const el of svg.querySelectorAll("[onclick], [onmouseover], [onmouseout]")) {
				el.removeAttribute("onclick");
				el.removeAttribute("onmouseover");
				el.removeAttribute("onmouseout");
			}
		} catch {
			try {
				const dataUrl = await renderSvgElementToPng(svg);
				const figure = article.ownerDocument.createElement("div");
				figure.className = "mdx-mermaid-image";
				const image = article.ownerDocument.createElement("img");
				image.src = dataUrl;
				image.alt = "Mermaid 图表";
				figure.append(image);
				node.replaceWith(figure);
			} catch {
				// Leave the original node so the article still copies something.
			}
		}
	}
}

async function renderSvgElementToPng(svg: SVGElement): Promise<string> {
	const clone = svg.cloneNode(true) as SVGElement;
	if (!clone.getAttribute("xmlns")) {
		clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
	}
	const box = svg.getBoundingClientRect();
	const width = Math.max(1, Math.ceil(Number(svg.getAttribute("width")) || box.width || 640));
	const height = Math.max(1, Math.ceil(Number(svg.getAttribute("height")) || box.height || 360));
	clone.setAttribute("width", String(width));
	clone.setAttribute("height", String(height));
	const serialized = new XMLSerializer().serializeToString(clone);
	const dataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(serialized)}`;
	const image = await loadImage(dataUrl);
	const scale = Math.min(2, window.devicePixelRatio || 1);
	const canvas = document.createElement("canvas");
	canvas.width = Math.max(1, Math.round(width * scale));
	canvas.height = Math.max(1, Math.round(height * scale));
	const context = canvas.getContext("2d");
	if (!context) {
		throw new Error("无法创建画布");
	}
	context.fillStyle = "#ffffff";
	context.fillRect(0, 0, canvas.width, canvas.height);
	context.drawImage(image, 0, 0, canvas.width, canvas.height);
	return canvas.toDataURL("image/png");
}

function loadImage(src: string): Promise<HTMLImageElement> {
	return new Promise((resolve, reject) => {
		const image = new Image();
		image.onload = () => resolve(image);
		image.onerror = () => reject(new Error("SVG 转图片失败"));
		image.src = src;
	});
}
