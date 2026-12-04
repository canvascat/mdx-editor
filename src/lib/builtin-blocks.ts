import { encode } from "uqr";

const DEFAULT_QR_SIZE = 192;
const MIN_QR_SIZE = 80;
const MAX_QR_SIZE = 400;

export function rewriteBuiltinTags(source: string): string {
	return transformOutsideCodeFences(source, (chunk) => {
		let next = chunk.replace(/<QRCode\b([^>]*)\/>/gi, (_match, attrs: string) =>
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

	return root.innerHTML;
}

function qrFenceFromAttrs(attrs: string, body = ""): string {
	const parsed = parseAttrs(attrs);
	const value = parsed.value ?? parsed.url ?? parsed.text ?? body.trim();
	const lines = [value];
	if (parsed.size) {
		lines.unshift(`size=${parsed.size}`);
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
	const { value, size } = parseQrPayload(code.textContent);
	const doc = pre.ownerDocument;
	if (!value) {
		const note = doc.createElement("p");
		note.className = "mdx-qr-empty";
		note.textContent = "二维码内容为空";
		pre.replaceWith(note);
		return;
	}

	try {
		const figure = doc.createElement("figure");
		figure.className = "mdx-qr";
		const image = doc.createElement("img");
		const dataUrl = renderQrDataUrl(value, size);
		image.src = dataUrl;
		image.alt = "二维码";
		image.width = size;
		image.height = size;
		const caption = doc.createElement("figcaption");
		caption.textContent = value;
		figure.append(image, caption);
		pre.replaceWith(figure);
	} catch {
		const note = doc.createElement("p");
		note.className = "mdx-qr-empty";
		note.textContent = "二维码生成失败";
		pre.replaceWith(note);
	}
}

function parseQrPayload(text: string): { value: string; size: number } {
	const lines = text.trim().split(/\r?\n/);
	let size = DEFAULT_QR_SIZE;
	while (lines[0] && /^(?:size\s*=\s*|@size\s+)\d+/i.test(lines[0].trim())) {
		const match = lines.shift()?.match(/\d+/);
		if (match) {
			size = clamp(Number(match[0]), MIN_QR_SIZE, MAX_QR_SIZE);
		}
	}
	return { value: lines.join("\n").trim(), size };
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
