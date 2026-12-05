import { createContext, useContext } from "react";
import { quoteFontFamily } from "@/lib/local-fonts";

export const TYPOGRAPHY_STORAGE_KEY = "mdx-editor.typography";

export const DEFAULT_UI_FONT_STACK = '"Geist Variable", sans-serif';
export const DEFAULT_CODE_FONT_STACK = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
export const DEFAULT_CODE_FONT_SIZE = 14;
export const MIN_CODE_FONT_SIZE = 10;
export const MAX_CODE_FONT_SIZE = 24;

export type TypographySettings = {
	uiFont: string | null;
	codeFont: string | null;
	codeFontSize: number;
	codeWordWrap: boolean;
	fontSmoothing: boolean;
};

export type TypographyContextValue = TypographySettings & {
	setUiFont: (font: string | null) => void;
	setCodeFont: (font: string | null) => void;
	setCodeFontSize: (size: number) => void;
	setCodeWordWrap: (wrap: boolean) => void;
	setFontSmoothing: (enabled: boolean) => void;
	resetCodeTypography: () => void;
};

export const DEFAULT_TYPOGRAPHY: TypographySettings = {
	uiFont: null,
	codeFont: null,
	codeFontSize: DEFAULT_CODE_FONT_SIZE,
	codeWordWrap: true,
	fontSmoothing: true,
};

export const TypographyContext = createContext<TypographyContextValue | null>(null);

export function clampCodeFontSize(size: number): number {
	if (!Number.isFinite(size)) {
		return DEFAULT_CODE_FONT_SIZE;
	}
	return Math.min(MAX_CODE_FONT_SIZE, Math.max(MIN_CODE_FONT_SIZE, Math.round(size)));
}

export function readStoredTypography(): TypographySettings {
	try {
		const raw = localStorage.getItem(TYPOGRAPHY_STORAGE_KEY);
		if (!raw) {
			return DEFAULT_TYPOGRAPHY;
		}
		const value: unknown = JSON.parse(raw);
		if (!value || typeof value !== "object") {
			return DEFAULT_TYPOGRAPHY;
		}
		const record = value as Record<string, unknown>;
		return {
			uiFont: readFontName(record.uiFont),
			codeFont: readFontName(record.codeFont),
			codeFontSize:
				typeof record.codeFontSize === "number"
					? clampCodeFontSize(record.codeFontSize)
					: DEFAULT_CODE_FONT_SIZE,
			codeWordWrap:
				typeof record.codeWordWrap === "boolean"
					? record.codeWordWrap
					: DEFAULT_TYPOGRAPHY.codeWordWrap,
			fontSmoothing:
				typeof record.fontSmoothing === "boolean"
					? record.fontSmoothing
					: DEFAULT_TYPOGRAPHY.fontSmoothing,
		};
	} catch {
		return DEFAULT_TYPOGRAPHY;
	}
}

export function persistTypography(settings: TypographySettings): void {
	try {
		localStorage.setItem(TYPOGRAPHY_STORAGE_KEY, JSON.stringify(settings));
	} catch {
		// Private mode or disabled storage can throw.
	}
}

export function applyTypography(settings: TypographySettings): void {
	const root = document.documentElement;
	const uiStack = settings.uiFont
		? `${quoteFontFamily(settings.uiFont)}, ${DEFAULT_UI_FONT_STACK}`
		: DEFAULT_UI_FONT_STACK;
	const codeStack = settings.codeFont
		? `${quoteFontFamily(settings.codeFont)}, ${DEFAULT_CODE_FONT_STACK}`
		: DEFAULT_CODE_FONT_STACK;
	root.style.setProperty("--app-ui-font", uiStack);
	root.style.setProperty("--font-sans", uiStack);
	root.style.setProperty("--app-code-font", codeStack);
	root.style.setProperty("--app-code-font-size", `${clampCodeFontSize(settings.codeFontSize)}px`);
	if (settings.fontSmoothing) {
		root.removeAttribute("data-font-smoothing");
	} else {
		root.setAttribute("data-font-smoothing", "off");
	}
}

export function useTypography(): TypographyContextValue {
	const value = useContext(TypographyContext);
	if (!value) {
		throw new Error("useTypography must be used within TypographyProvider");
	}
	return value;
}

function readFontName(value: unknown): string | null {
	if (typeof value !== "string") {
		return null;
	}
	const name = value.trim();
	if (!name || name.length > 100) {
		return null;
	}
	return name;
}
