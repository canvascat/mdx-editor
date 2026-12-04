import { createContext, useContext } from "react";

export type AppTheme = "light" | "dark" | "system";

export type ThemeContextValue = {
	theme: AppTheme;
	setTheme: (theme: AppTheme) => void;
	resolvedTheme: "light" | "dark";
};

export const THEME_STORAGE_KEY = "theme";

export const ThemeContext = createContext<ThemeContextValue | null>(null);

export function isTheme(value: string | null): value is AppTheme {
	return value === "light" || value === "dark" || value === "system";
}

export function getSystemTheme(): "light" | "dark" {
	if (typeof window === "undefined") {
		return "light";
	}
	return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function readStoredTheme(): AppTheme {
	try {
		const value = localStorage.getItem(THEME_STORAGE_KEY);
		if (isTheme(value)) {
			return value;
		}
	} catch {
		// Private mode or disabled storage can throw.
	}
	return "system";
}

export function applyThemeClass(resolved: "light" | "dark"): void {
	const root = document.documentElement;
	root.classList.remove("light", "dark");
	root.classList.add(resolved);
	root.style.colorScheme = resolved;
}

export function useTheme(): ThemeContextValue {
	const value = useContext(ThemeContext);
	if (!value) {
		throw new Error("useTheme must be used within ThemeProvider");
	}
	return value;
}
