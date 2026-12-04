import type { ReactNode } from "react";
import {
	CARD_QR_SIZE,
	clamp,
	DEFAULT_QR_SIZE,
	MAX_QR_SIZE,
	MIN_QR_SIZE,
	renderQrDataUrl,
} from "@/lib/qr";
import { diffLineKind } from "@/lib/diff-lines";

function textFromNode(node: ReactNode): string {
	if (node == null || typeof node === "boolean") {
		return "";
	}
	if (typeof node === "string" || typeof node === "number") {
		return String(node);
	}
	if (Array.isArray(node)) {
		return node.map((child) => textFromNode(child)).join("");
	}
	return "";
}

function parseSize(size: number | string | undefined, fallback: number): number {
	if (size == null || size === "") {
		return fallback;
	}
	const value = typeof size === "number" ? size : Number(size);
	if (!Number.isFinite(value)) {
		return fallback;
	}
	return clamp(value, MIN_QR_SIZE, MAX_QR_SIZE);
}

function truthyFlag(value: boolean | string | undefined): boolean {
	if (value === true) {
		return true;
	}
	if (typeof value === "string") {
		return /^(1|true|yes)$/i.test(value);
	}
	return false;
}

export type QRCodeProps = {
	url?: string;
	value?: string;
	text?: string;
	title?: string;
	size?: number | string;
	card?: boolean | string;
	children?: ReactNode;
};

export function QRCode({ url, value, text, title, size, card, children }: QRCodeProps) {
	const payload = (value ?? url ?? textFromNode(children)).trim();
	const heading = (title ?? text ?? "").trim();
	const asCard = truthyFlag(card) || heading.length > 0;
	if (!payload) {
		return <p className="mdx-qr-empty">二维码内容为空</p>;
	}

	const resolvedSize = parseSize(size, asCard ? CARD_QR_SIZE : DEFAULT_QR_SIZE);
	let dataUrl: string;
	try {
		dataUrl = renderQrDataUrl(payload, resolvedSize);
	} catch {
		return <p className="mdx-qr-empty">二维码生成失败</p>;
	}

	if (asCard) {
		return (
			<section className="mdx-qr-card">
				<div className="mdx-qr-card-text">
					<div className="mdx-qr-card-title">{heading || "扫码查看"}</div>
					<div className="mdx-qr-card-url">{payload}</div>
				</div>
				<img src={dataUrl} alt={heading || "二维码"} width={resolvedSize} height={resolvedSize} />
			</section>
		);
	}

	return (
		<figure className="mdx-qr">
			<img src={dataUrl} alt="二维码" width={resolvedSize} height={resolvedSize} />
			<figcaption>{payload}</figcaption>
		</figure>
	);
}

export function QRCodeBlock(props: QRCodeProps) {
	return <QRCode {...props} card />;
}

export type CodeDiffProps = {
	code?: string;
	value?: string;
	children?: ReactNode;
};

export function CodeDiff({ code, value, children }: CodeDiffProps) {
	const text = (code ?? value ?? textFromNode(children)).replace(/\n$/, "");
	const lines = text.split("\n");
	return (
		<div className="mdx-diff">
			{lines.map((line, index) => (
				<div key={index} className={`mdx-diff-line mdx-diff-${diffLineKind(line)}`}>
					{line.length > 0 ? line : " "}
				</div>
			))}
		</div>
	);
}
