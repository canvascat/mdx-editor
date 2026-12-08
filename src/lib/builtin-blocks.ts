import { parseQrPayload, renderQrDataUrl, CARD_QR_SIZE } from "@/lib/qr";
import { fenceLanguage, highlightCodeElement } from "@/lib/highlight-code";
import { diffLineKind } from "@/lib/diff-lines";
import { isMathCodeElement, renderMathInRoot } from "@/lib/render-math";
import { isMermaidCodeElement, renderMermaidInRoot } from "@/lib/render-mermaid";

const CALLOUT_TITLES: Record<string, string> = {
	note: "备注",
	abstract: "摘要",
	summary: "摘要",
	info: "说明",
	todo: "待办",
	tip: "提示",
	hint: "提示",
	important: "重要",
	success: "成功",
	check: "完成",
	done: "完成",
	question: "问题",
	help: "帮助",
	faq: "问答",
	warning: "注意",
	attention: "注意",
	caution: "小心",
	failure: "失败",
	missing: "缺失",
	fail: "失败",
	danger: "危险",
	error: "错误",
	bug: "缺陷",
	example: "示例",
	quote: "引用",
	cite: "引用",
};

const CALLOUT_ALIASES: Record<string, string> = {
	hint: "tip",
	important: "tip",
	attention: "warning",
	caution: "warning",
	failure: "error",
	missing: "error",
	fail: "error",
	bug: "error",
	danger: "error",
	check: "success",
	done: "success",
	abstract: "success",
	summary: "success",
	help: "question",
	faq: "question",
	todo: "info",
	cite: "note",
	quote: "note",
	example: "info",
};

export async function renderBuiltinBlocks(html: string): Promise<string> {
	const document = new DOMParser().parseFromString(
		`<div id="mdx-builtin-root">${html}</div>`,
		"text/html",
	);
	const root = document.getElementById("mdx-builtin-root");
	if (!root) {
		return html;
	}

	for (const node of [
		...root.querySelectorAll(
			'script, link[rel="preload"], link[rel="prefetch"], link[rel="modulepreload"]',
		),
	]) {
		node.remove();
	}

	for (const code of [...root.querySelectorAll("pre > code")]) {
		const lang = fenceLanguage(code);
		if (isMathCodeElement(code) || isMermaidCodeElement(code)) {
			continue;
		}
		if (lang === "qr") {
			replaceQrBlock(code);
			continue;
		}
		if (lang === "diff") {
			replaceDiffBlock(code);
		}
	}

	renderMathInRoot(root);
	await renderMermaidInRoot(root);
	await decorateCodeBlocks(root);
	upgradeCallouts(root);
	upgradeImages(root);

	return root.innerHTML;
}

function replaceQrBlock(code: Element): void {
	const pre = code.parentElement;
	if (!(pre instanceof HTMLElement) || !code.textContent) {
		return;
	}
	const payload = parseQrPayload(code.textContent);
	const doc = pre.ownerDocument;
	if (!payload.value) {
		const note = doc.createElement("p");
		note.className = "mdx-qr-empty";
		note.textContent = "二维码内容为空";
		pre.replaceWith(note);
		return;
	}

	try {
		const size = payload.card ? payload.size || CARD_QR_SIZE : payload.size;
		const dataUrl = renderQrDataUrl(payload.value, size);
		if (payload.card || payload.title) {
			const card = doc.createElement("section");
			card.className = "mdx-qr-card";
			const text = doc.createElement("div");
			text.className = "mdx-qr-card-text";
			const title = doc.createElement("div");
			title.className = "mdx-qr-card-title";
			title.textContent = payload.title || "扫码查看";
			const url = doc.createElement("div");
			url.className = "mdx-qr-card-url";
			url.textContent = payload.value;
			text.append(title, url);
			const image = doc.createElement("img");
			image.src = dataUrl;
			image.alt = payload.title || "二维码";
			image.width = size;
			image.height = size;
			card.append(text, image);
			pre.replaceWith(card);
			return;
		}

		const figure = doc.createElement("figure");
		figure.className = "mdx-qr";
		const image = doc.createElement("img");
		image.src = dataUrl;
		image.alt = "二维码";
		image.width = size;
		image.height = size;
		const caption = doc.createElement("figcaption");
		caption.textContent = payload.value;
		figure.append(image, caption);
		pre.replaceWith(figure);
	} catch {
		const note = doc.createElement("p");
		note.className = "mdx-qr-empty";
		note.textContent = "二维码生成失败";
		pre.replaceWith(note);
	}
}

function replaceDiffBlock(code: Element): void {
	const pre = code.parentElement;
	if (!(pre instanceof HTMLElement)) {
		return;
	}
	const doc = pre.ownerDocument;
	const wrap = doc.createElement("div");
	wrap.className = "mdx-diff";
	const lines = (code.textContent ?? "").replace(/\n$/, "").split("\n");
	for (const line of lines) {
		const row = doc.createElement("div");
		row.className = `mdx-diff-line mdx-diff-${diffLineKind(line)}`;
		row.textContent = line.length > 0 ? line : " ";
		wrap.append(row);
	}
	pre.replaceWith(wrap);
}

async function decorateCodeBlocks(root: HTMLElement): Promise<void> {
	const codes = [...root.querySelectorAll("pre > code")].filter((code) => {
		const lang = fenceLanguage(code);
		return (
			lang !== "qr" &&
			lang !== "diff" &&
			lang !== "mermaid" &&
			!isMathCodeElement(code) &&
			!isMermaidCodeElement(code)
		);
	});
	await Promise.all(codes.map((code) => highlightCodeElement(code)));

	for (const pre of root.querySelectorAll("pre")) {
		if (pre.classList.contains("mdx-code") || pre.querySelector(".mdx-code-tools")) {
			continue;
		}
		if (
			pre.querySelector(
				"code.language-qr, code.language-diff, code.language-math, code.language-mermaid",
			)
		) {
			continue;
		}
		pre.classList.add("mdx-code");
		const tools = root.ownerDocument.createElement("span");
		tools.className = "mdx-code-tools";
		tools.setAttribute("aria-hidden", "true");
		for (const color of ["red", "yellow", "green"]) {
			const dot = root.ownerDocument.createElement("span");
			dot.className = `mdx-code-dot mdx-code-dot-${color}`;
			tools.append(dot);
		}
		pre.prepend(tools);
	}
}

function upgradeCallouts(root: HTMLElement): void {
	const pattern = /^\s*\[!(\w+)\][ \t]*(.*)$/;
	for (const quote of [...root.querySelectorAll("blockquote")]) {
		const first = firstParagraph(quote);
		if (!first) {
			continue;
		}
		const text = first.textContent ?? "";
		const match = pattern.exec(text.split("\n", 1)[0] ?? "");
		if (!match) {
			continue;
		}
		const rawType = (match[1] ?? "note").toLowerCase();
		const kind = CALLOUT_ALIASES[rawType] ?? rawType;
		const titleFromLine = (match[2] ?? "").trim();
		const restLines = text.split("\n").slice(1).join("\n").trim();

		if (restLines) {
			first.textContent = restLines;
		} else {
			first.remove();
		}

		const doc = quote.ownerDocument;
		const section = doc.createElement("section");
		section.className = `mdx-callout mdx-callout-${kind}`;
		const title = doc.createElement("section");
		title.className = "mdx-callout-title";
		title.textContent = titleFromLine || CALLOUT_TITLES[rawType] || rawType;
		const content = doc.createElement("div");
		content.className = "mdx-callout-content";
		content.append(...quote.childNodes);
		section.append(title, content);
		quote.replaceWith(section);
	}
}

function firstParagraph(quote: Element): HTMLParagraphElement | null {
	for (const child of quote.children) {
		if (child.tagName === "P") {
			return child as HTMLParagraphElement;
		}
	}
	return null;
}

function upgradeImages(root: HTMLElement): void {
	for (const img of [...root.querySelectorAll("img")]) {
		if (img.closest(".mdx-qr, .mdx-qr-card, .mdx-figure")) {
			continue;
		}
		const alt = img.getAttribute("alt") ?? "";
		if (!alt.includes("|")) {
			continue;
		}
		const divider = alt.lastIndexOf("|");
		const desc = alt.slice(0, divider).trim();
		const size = alt.slice(divider + 1).trim();
		const sizeMatch = /^(\d+)\s*[x×]\s*(\d+)?$/i.exec(size);
		if (sizeMatch) {
			img.setAttribute("width", sizeMatch[1] ?? "");
			if (sizeMatch[2]) {
				img.setAttribute("height", sizeMatch[2]);
			}
		}
		img.setAttribute("alt", desc);
		if (!desc) {
			continue;
		}
		const figure = root.ownerDocument.createElement("figure");
		figure.className = "mdx-figure";
		img.replaceWith(figure);
		figure.append(img);
		const caption = root.ownerDocument.createElement("figcaption");
		caption.textContent = desc;
		figure.append(caption);
	}
}
