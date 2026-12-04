import { encode } from "uqr";

export const DEFAULT_QR_SIZE = 192;
export const CARD_QR_SIZE = 96;
export const MIN_QR_SIZE = 80;
export const MAX_QR_SIZE = 400;

export function clamp(value: number, min: number, max: number): number {
	return Math.min(max, Math.max(min, value));
}

export function parseQrPayload(text: string): {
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

export function renderQrDataUrl(text: string, size: number): string {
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
