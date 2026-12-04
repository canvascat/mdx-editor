import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import {
	THEME_STORAGE_KEY,
	ThemeContext,
	applyThemeClass,
	getSystemTheme,
	isTheme,
	readStoredTheme,
} from "@/hooks/use-theme";

export function ThemeProvider({ children }: { children: ReactNode }) {
	const [theme, setThemeState] = useState(readStoredTheme);
	const [systemTheme, setSystemTheme] = useState(getSystemTheme);
	const resolvedTheme = theme === "system" ? systemTheme : theme;

	useEffect(() => {
		applyThemeClass(resolvedTheme);
	}, [resolvedTheme]);

	useEffect(() => {
		const media = window.matchMedia("(prefers-color-scheme: dark)");
		const onChange = () => {
			setSystemTheme(media.matches ? "dark" : "light");
		};
		media.addEventListener("change", onChange);
		return () => {
			media.removeEventListener("change", onChange);
		};
	}, []);

	useEffect(() => {
		const onStorage = (event: StorageEvent) => {
			if (event.key === THEME_STORAGE_KEY && isTheme(event.newValue)) {
				setThemeState(event.newValue);
			}
		};
		window.addEventListener("storage", onStorage);
		return () => {
			window.removeEventListener("storage", onStorage);
		};
	}, []);

	const setTheme = useCallback((next: typeof theme) => {
		setThemeState(next);
		try {
			localStorage.setItem(THEME_STORAGE_KEY, next);
		} catch {
			// Private mode or disabled storage can throw.
		}
	}, []);

	const value = useMemo(
		() => ({ theme, setTheme, resolvedTheme }),
		[resolvedTheme, setTheme, theme],
	);

	return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
