import {
	bundledLanguages,
	getSingletonHighlighter,
	type BundledLanguage,
	type Highlighter,
	type TokensResult,
} from "shiki";

const HIGHLIGHT_THEME = "github-light";

const FONT_STYLE_ITALIC = 1;
const FONT_STYLE_BOLD = 2;
const FONT_STYLE_UNDERLINE = 4;
const FONT_STYLE_STRIKETHROUGH = 8;

let highlighterPromise: Promise<Highlighter> | null = null;

export function canHighlightLanguage(lang: string): lang is BundledLanguage {
	return lang in bundledLanguages;
}

export async function highlightCodeElement(code: Element): Promise<void> {
	const language = fenceLanguage(code);
	if (!canHighlightLanguage(language)) {
		return;
	}
	const source = code.textContent ?? "";
	if (!source) {
		return;
	}

	try {
		const highlighter = await getHighlighter();
		await highlighter.loadLanguage(language);
		const result = highlighter.codeToTokens(source, {
			lang: language,
			theme: HIGHLIGHT_THEME,
		});
		applyTokens(code, result);
		code.classList.add("mdx-code-highlighted");
	} catch {
		// Leave the original plain text if the grammar fails to load.
	}
}

export function fenceLanguage(code: Element): string {
	for (const name of code.classList) {
		if (name.startsWith("language-")) {
			return name.slice("language-".length).toLowerCase();
		}
	}
	return "";
}

function getHighlighter(): Promise<Highlighter> {
	highlighterPromise ??= getSingletonHighlighter({
		themes: [HIGHLIGHT_THEME],
		langs: [],
	});
	return highlighterPromise;
}

function applyTokens(code: Element, result: TokensResult): void {
	const document = code.ownerDocument;
	const fragment = document.createDocumentFragment();
	for (const [index, line] of result.tokens.entries()) {
		for (const token of line) {
			fragment.append(tokenNode(document, token));
		}
		if (index < result.tokens.length - 1) {
			fragment.append(document.createTextNode("\n"));
		}
	}
	code.replaceChildren(fragment);
	if (result.fg) {
		(code as HTMLElement).style.color = result.fg;
	}
}

function tokenNode(document: Document, token: TokensResult["tokens"][number][number]): Node {
	if (!token.color && token.fontStyle == null && !token.bgColor && !token.htmlStyle) {
		return document.createTextNode(token.content);
	}
	const span = document.createElement("span");
	span.textContent = token.content;
	applyTokenStyle(span, token);
	return span;
}

function applyTokenStyle(span: HTMLElement, token: TokensResult["tokens"][number][number]): void {
	if (token.htmlStyle) {
		for (const [property, value] of Object.entries(token.htmlStyle)) {
			span.style.setProperty(property, value);
		}
		return;
	}
	if (token.color) {
		span.style.color = token.color;
	}
	if (token.bgColor) {
		span.style.backgroundColor = token.bgColor;
	}
	const fontStyle = token.fontStyle ?? 0;
	if (fontStyle & FONT_STYLE_ITALIC) {
		span.style.fontStyle = "italic";
	}
	if (fontStyle & FONT_STYLE_BOLD) {
		span.style.fontWeight = "bold";
	}
	const decorations: string[] = [];
	if (fontStyle & FONT_STYLE_UNDERLINE) {
		decorations.push("underline");
	}
	if (fontStyle & FONT_STYLE_STRIKETHROUGH) {
		decorations.push("line-through");
	}
	if (decorations.length > 0) {
		span.style.textDecoration = decorations.join(" ");
	}
}
