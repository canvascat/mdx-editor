import { replaceMathWithImages } from "@/lib/render-math";
import { prepareMermaidForWeChat } from "@/lib/render-mermaid";
import { WECHAT_ARTICLE_CSS } from "@/lib/wechat-article-css";

const MAX_DATA_URL_BYTES = 800 * 1024;

export type WeChatArticleOptions = {
	includeToc?: boolean;
	convertExternalLinks?: boolean;
	extraCss?: string;
};

export type WeChatArticle = {
	html: string;
	plain: string;
	skippedImages: number;
};

export async function buildWeChatArticle(
	sourceHtml: string,
	options: WeChatArticleOptions = {},
): Promise<WeChatArticle> {
	const includeToc = options.includeToc ?? true;
	const convertExternalLinks = options.convertExternalLinks ?? true;
	const extraCss = options.extraCss?.trim() ?? "";

	const document = new DOMParser().parseFromString(
		`<div class="wechat-article">${sourceHtml}</div>`,
		"text/html",
	);
	const article = document.body.firstElementChild;
	if (!(article instanceof HTMLElement)) {
		throw new Error("无法解析预览 HTML");
	}

	const skippedImages = await inlineImages(article);
	await replaceMathWithImages(article);
	await prepareMermaidForWeChat(article);
	assignHeadingIds(article);
	if (includeToc) {
		insertToc(article);
	}
	if (convertExternalLinks) {
		convertExternalLinksToFootnotes(article);
	}
	preservePreformattedSpaces(article);
	wrapTables(article);
	inlineCss(article, WECHAT_ARTICLE_CSS);
	if (extraCss) {
		inlineCss(article, extraCss);
	}

	return {
		html: article.outerHTML,
		plain: article.innerText.trim(),
		skippedImages,
	};
}

async function inlineImages(article: HTMLElement): Promise<number> {
	let skipped = 0;
	const images = [...article.querySelectorAll("img")];
	await Promise.all(
		images.map(async (img) => {
			const src = img.getAttribute("src")?.trim() ?? "";
			if (!src || src.startsWith("data:")) {
				return;
			}
			try {
				const dataUrl = await toDataUrl(src);
				if (!dataUrl) {
					skipped += 1;
					return;
				}
				img.setAttribute("src", dataUrl);
			} catch {
				skipped += 1;
			}
		}),
	);
	return skipped;
}

async function toDataUrl(src: string): Promise<string | null> {
	const response = await fetch(src);
	if (!response.ok) {
		return null;
	}
	const blob = await response.blob();
	if (blob.size > MAX_DATA_URL_BYTES) {
		return null;
	}
	return await new Promise((resolve, reject) => {
		const reader = new FileReader();
		reader.onload = () => {
			resolve(typeof reader.result === "string" ? reader.result : null);
		};
		reader.onerror = () => {
			reject(reader.error ?? new Error("读取图片失败"));
		};
		reader.readAsDataURL(blob);
	});
}

function assignHeadingIds(article: HTMLElement): void {
	const used = new Set<string>();
	for (const element of article.querySelectorAll("[id]")) {
		if (element.id) {
			used.add(element.id);
		}
	}
	for (const heading of article.querySelectorAll("h1, h2, h3, h4, h5, h6")) {
		if (heading.id) {
			continue;
		}
		heading.id = uniqueId(slugify(heading.textContent ?? ""), used);
	}
}

function insertToc(article: HTMLElement): void {
	const headings = collectHeadings(article).filter(
		(heading) => heading.level === 2 || heading.level === 3,
	);
	if (headings.length < 2) {
		return;
	}

	const doc = article.ownerDocument;
	const nav = doc.createElement("section");
	nav.className = "wechat-toc";

	const title = doc.createElement("h2");
	title.textContent = "目录";

	const list = doc.createElement("ul");
	for (const heading of headings) {
		const item = doc.createElement("li");
		item.className = heading.level === 3 ? "wechat-toc-h3" : "wechat-toc-h2";
		const link = doc.createElement("a");
		link.href = `#${heading.id}`;
		link.textContent = heading.text;
		item.append(link);
		list.append(item);
	}

	nav.append(title, list);

	const first = article.firstElementChild;
	if (first?.tagName === "H1") {
		first.after(nav);
	} else {
		article.prepend(nav);
	}
}

function collectHeadings(article: HTMLElement): { level: number; id: string; text: string }[] {
	const headings: { level: number; id: string; text: string }[] = [];
	for (const element of article.querySelectorAll("h1, h2, h3")) {
		if (element.closest(".wechat-toc, .wechat-footnotes, .footnotes")) {
			continue;
		}
		const text = element.textContent?.trim() ?? "";
		if (!text) {
			continue;
		}
		headings.push({
			level: Number(element.tagName.slice(1)),
			id: element.id,
			text,
		});
	}
	return headings;
}

function convertExternalLinksToFootnotes(article: HTMLElement): void {
	const anchors = [...article.querySelectorAll("a[href]")] as HTMLAnchorElement[];
	const footnotes: string[] = [];
	const indexByHref = new Map<string, number>();

	for (const anchor of anchors) {
		if (anchor.closest(".wechat-toc, .wechat-footnotes, .footnotes")) {
			continue;
		}

		const href = anchor.getAttribute("href")?.trim() ?? "";
		if (!href || href.startsWith("#") || isWeChatOfficialUrl(href)) {
			continue;
		}

		if (!isHttpUrl(href)) {
			replaceWithSpan(anchor);
			continue;
		}

		let index = indexByHref.get(href);
		if (index === undefined) {
			index = footnotes.length + 1;
			footnotes.push(href);
			indexByHref.set(href, index);
		}

		const doc = article.ownerDocument;
		const text = doc.createElement("span");
		text.className = "wechat-link";
		text.append(...anchor.childNodes);
		const mark = doc.createElement("sup");
		mark.className = "wechat-fn";
		mark.textContent = String(index);
		text.append(mark);
		anchor.replaceWith(text);
	}

	if (footnotes.length === 0) {
		return;
	}

	const doc = article.ownerDocument;
	const section = doc.createElement("section");
	section.className = "wechat-footnotes";
	const heading = doc.createElement("h3");
	heading.textContent = "参考链接";
	const list = doc.createElement("ol");
	for (const href of footnotes) {
		const item = doc.createElement("li");
		item.textContent = href;
		list.append(item);
	}
	section.append(heading, list);
	article.append(section);
}

function isHttpUrl(href: string): boolean {
	try {
		const url = new URL(href);
		return url.protocol === "http:" || url.protocol === "https:";
	} catch {
		return false;
	}
}

function isWeChatOfficialUrl(href: string): boolean {
	try {
		return new URL(href).hostname === "mp.weixin.qq.com";
	} catch {
		return false;
	}
}

function replaceWithSpan(anchor: HTMLAnchorElement): void {
	const span = anchor.ownerDocument.createElement("span");
	span.append(...anchor.childNodes);
	anchor.replaceWith(span);
}

function preservePreformattedSpaces(article: HTMLElement): void {
	for (const pre of article.querySelectorAll("pre")) {
		const walker = article.ownerDocument.createTreeWalker(pre, NodeFilter.SHOW_TEXT);
		const nodes: Text[] = [];
		while (walker.nextNode()) {
			nodes.push(walker.currentNode as Text);
		}
		for (const node of nodes) {
			node.data = node.data.replaceAll("	", "    ").replaceAll(" ", " ");
		}
	}
}

function wrapTables(article: HTMLElement): void {
	for (const table of article.querySelectorAll("table")) {
		if (table.parentElement?.classList.contains("wechat-table-wrap")) {
			continue;
		}
		const wrap = article.ownerDocument.createElement("section");
		wrap.className = "wechat-table-wrap";
		table.replaceWith(wrap);
		wrap.append(table);
	}
}

function inlineCss(root: HTMLElement, cssText: string): void {
	const scope = root.parentElement ?? root;
	for (const rule of parseCssRules(cssText)) {
		let matches: Element[] = [];
		try {
			matches = [...scope.querySelectorAll(rule.selector)];
		} catch {
			continue;
		}
		if (root.matches(rule.selector) && !matches.includes(root)) {
			matches.unshift(root);
		}
		for (const element of matches) {
			if (element instanceof HTMLElement) {
				appendStyle(element, rule.declarations);
			}
		}
	}
}

function parseCssRules(cssText: string): { selector: string; declarations: string }[] {
	const cleaned = cssText.replace(/\/\*[\s\S]*?\*\//g, "");
	const rules: { selector: string; declarations: string }[] = [];
	for (const block of cleaned.split("}")) {
		const divider = block.indexOf("{");
		if (divider === -1) {
			continue;
		}
		const declarations = block
			.slice(divider + 1)
			.trim()
			.replace(/\s+/g, " ")
			.replace(/;+\s*$/, "");
		if (!declarations) {
			continue;
		}
		for (const rawSelector of block.slice(0, divider).split(",")) {
			const selector = rawSelector.trim();
			if (selector) {
				rules.push({ selector, declarations });
			}
		}
	}
	return rules;
}

function appendStyle(element: HTMLElement, declarations: string): void {
	const next = declarations.trim();
	if (!next) {
		return;
	}
	const previous = element.getAttribute("style")?.trim() ?? "";
	if (!previous) {
		element.setAttribute("style", next);
		return;
	}
	element.setAttribute(
		"style",
		previous.endsWith(";") ? `${previous}${next}` : `${previous};${next}`,
	);
}

function slugify(text: string): string {
	const slim = text
		.trim()
		.toLowerCase()
		.replace(/\s+/g, "-")
		.replace(/[^\w一-鿿-]+/g, "");
	return slim || "section";
}

function uniqueId(base: string, used: Set<string>): string {
	let id = base;
	let n = 2;
	while (used.has(id)) {
		id = `${base}-${n}`;
		n += 1;
	}
	used.add(id);
	return id;
}
