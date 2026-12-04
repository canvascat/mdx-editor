import { encode } from "uqr";

const DEFAULT_QR_SIZE = 192;
const CARD_QR_SIZE = 96;
const MIN_QR_SIZE = 80;
const MAX_QR_SIZE = 400;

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

export function rewriteBuiltinTags(source: string): string {
	return transformOutsideCodeFences(source, (chunk) => {
		let next = chunk.replace(/<QRCodeBlock\b([^>]*)\/>/gi, (_match, attrs: string) =>
			qrFenceFromAttrs(attrs, "", true),
		);
		next = next.replace(
			/<QRCodeBlock\b([^>]*)>([\s\S]*?)<\/QRCodeBlock>/gi,
			(_match, attrs: string, body: string) => qrFenceFromAttrs(attrs, body, true),
		);
		next = next.replace(/<QRCode\b([^>]*)\/>/gi, (_match, attrs: string) =>
			qrFenceFromAttrs(attrs),
		);
		next = next.replace(
			/<QRCode\b([^>]*)>([\s\S]*?)<\/QRCode>/gi,
			(_match, attrs: string, body: string) => qrFenceFromAttrs(attrs, body),
		);
		next = next.replace(
			/<CodeDiff\b[^>]*>([\s\S]*?)<\/CodeDiff>/gi,
			(_match, body: string) => `\n\`\`\`diff\n${String(body).trim()}\n\`\`\`\n`,
		);
		return next;
	});
}

export async function renderBuiltinBlocks(html: string): Promise<string> {
	const document = new DOMParser().parseFromString(
		`<div id="mdx-builtin-root">${html}</div>`,
		"text/html",
	);
	const root = document.getElementById("mdx-builtin-root");
	if (!root) {
		return html;
	}

	for (const code of [...root.querySelectorAll("pre > code")]) {
		const lang = fenceLanguage(code);
		if (lang === "qr") {
			replaceQrBlock(code);
			continue;
		}
		if (lang === "diff") {
			replaceDiffBlock(code);
		}
	}

	decorateCodeBlocks(root);
	upgradeCallouts(root);
	upgradeImages(root);

	return root.innerHTML;
}

function qrFenceFromAttrs(attrs: string, body = "", card = false): string {
	const parsed = parseAttrs(attrs);
	const value = parsed.value ?? parsed.url ?? parsed.text ?? body.trim();
	const lines: string[] = [];
	if (card || parsed.title || parsed.text) {
		lines.push("card=1");
	}
	if (parsed.title || parsed.text) {
		lines.push(`title=${parsed.title ?? parsed.text}`);
	}
	if (parsed.size) {
		lines.push(`size=${parsed.size}`);
	}
	if (value && value !== parsed.title && value !== parsed.text) {
		lines.push(value);
	} else if (parsed.url) {
		lines.push(parsed.url);
	}
	return `\n\`\`\`qr\n${lines.join("\n")}\n\`\`\`\n`;
}

function parseAttrs(attrs: string): Record<string, string> {
	const result: Record<string, string> = {};
	const pattern = /([:@]?[\w-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|\{([^}]*)\}|(\S+))/g;
	for (const match of attrs.matchAll(pattern)) {
		const key = (match[1] ?? "").replace(/^:/, "");
		result[key] = (match[2] ?? match[3] ?? match[4] ?? match[5] ?? "")
			.trim()
			.replace(/^['"]|['"]$/g, "");
	}
	return result;
}

function fenceLanguage(code: Element): string {
	for (const className of code.classList) {
		if (className.startsWith("language-")) {
			return className.slice("language-".length).split(/\s+/)[0] ?? "";
		}
	}
	return "";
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

function parseQrPayload(text: string): {
	value: string;
	size: number;
	title: string;
	card: boolean;
} {
	const lines = text.trim().split(/\r?\n/);
	let size = DEFAULT_QR_SIZE;
	let title = "";
	let card = false;
	const body: string[] = [];
	for (const line of lines) {
		const trimmed = line.trim();
		const sizeMatch = /^(?:size\s*=\s*|@size\s+)(\d+)/i.exec(trimmed);
		if (sizeMatch) {
			size = clamp(Number(sizeMatch[1]), MIN_QR_SIZE, MAX_QR_SIZE);
			continue;
		}
		const titleMatch = /^(?:title|text)\s*=\s*(.*)$/i.exec(trimmed);
		if (titleMatch) {
			title = titleMatch[1]?.trim() ?? "";
			continue;
		}
		if (/^card\s*=\s*(1|true|yes)$/i.test(trimmed)) {
			card = true;
			continue;
		}
		body.push(line);
	}
	return { value: body.join("\n").trim(), size, title, card };
}

function renderQrDataUrl(text: string, size: number): string {
	const qr = encode(text, { ecc: "M", border: 2 });
	const canvas = document.createElement("canvas");
	const scale = Math.max(2, Math.round(size / qr.size));
	const pixels = qr.size * scale;
	canvas.width = pixels;
	canvas.height = pixels;
	const context = canvas.getContext("2d");
	if (!context) {
		throw new Error("无法生成二维码");
	}
	context.fillStyle = "#ffffff";
	context.fillRect(0, 0, pixels, pixels);
	context.fillStyle = "#000000";
	for (let y = 0; y < qr.size; y += 1) {
		const row = qr.data[y];
		if (!row) {
			continue;
		}
		for (let x = 0; x < qr.size; x += 1) {
			if (row[x]) {
				context.fillRect(x * scale, y * scale, scale, scale);
			}
		}
	}
	return canvas.toDataURL("image/png");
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

function diffLineKind(line: string): "add" | "del" | "hunk" | "file" | "ctx" {
	if (
		line.startsWith("+++") ||
		line.startsWith("---") ||
		line.startsWith("diff ") ||
		line.startsWith("index ")
	) {
		return "file";
	}
	if (line.startsWith("@@")) {
		return "hunk";
	}
	if (line.startsWith("+")) {
		return "add";
	}
	if (line.startsWith("-")) {
		return "del";
	}
	return "ctx";
}

function decorateCodeBlocks(root: HTMLElement): void {
	for (const pre of root.querySelectorAll("pre")) {
		if (pre.classList.contains("mdx-code") || pre.querySelector(".mdx-code-tools")) {
			continue;
		}
		if (pre.querySelector("code.language-qr, code.language-diff")) {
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

function clamp(value: number, min: number, max: number): number {
	return Math.min(max, Math.max(min, value));
}

function transformOutsideCodeFences(source: string, rewrite: (chunk: string) => string): string {
	const fence = /(^|\n)(```+|~~~+)[^\n]*\n[\s\S]*?\2[ \t]*(?=\n|$)/g;
	let last = 0;
	let output = "";
	for (const match of source.matchAll(fence)) {
		const start = match.index ?? 0;
		output += rewrite(source.slice(last, start));
		output += match[0];
		last = start + match[0].length;
	}
	output += rewrite(source.slice(last));
	return output;
}
