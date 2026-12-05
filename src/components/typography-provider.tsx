import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import {
	TypographyContext,
	TYPOGRAPHY_STORAGE_KEY,
	DEFAULT_CODE_FONT_SIZE,
	applyTypography,
	clampCodeFontSize,
	persistTypography,
	readStoredTypography,
	type TypographySettings,
} from "@/hooks/use-typography";

export function TypographyProvider({ children }: { children: ReactNode }) {
	const [settings, setSettings] = useState(readStoredTypography);

	useEffect(() => {
		applyTypography(settings);
	}, [settings]);

	useEffect(() => {
		const onStorage = (event: StorageEvent) => {
			if (event.key === TYPOGRAPHY_STORAGE_KEY) {
				setSettings(readStoredTypography());
			}
		};
		window.addEventListener("storage", onStorage);
		return () => {
			window.removeEventListener("storage", onStorage);
		};
	}, []);

	const update = useCallback((patch: Partial<TypographySettings>) => {
		setSettings((current) => {
			const next = { ...current, ...patch };
			if (patch.codeFontSize !== undefined) {
				next.codeFontSize = clampCodeFontSize(patch.codeFontSize);
			}
			applyTypography(next);
			persistTypography(next);
			return next;
		});
	}, []);

	const setUiFont = useCallback(
		(font: string | null) => {
			update({ uiFont: font });
		},
		[update],
	);
	const setCodeFont = useCallback(
		(font: string | null) => {
			update({ codeFont: font });
		},
		[update],
	);
	const setCodeFontSize = useCallback(
		(size: number) => {
			update({ codeFontSize: size });
		},
		[update],
	);
	const setCodeWordWrap = useCallback(
		(wrap: boolean) => {
			update({ codeWordWrap: wrap });
		},
		[update],
	);
	const setFontSmoothing = useCallback(
		(enabled: boolean) => {
			update({ fontSmoothing: enabled });
		},
		[update],
	);
	const resetCodeTypography = useCallback(() => {
		update({ codeFont: null, codeFontSize: DEFAULT_CODE_FONT_SIZE });
	}, [update]);

	const value = useMemo(
		() => ({
			...settings,
			setUiFont,
			setCodeFont,
			setCodeFontSize,
			setCodeWordWrap,
			setFontSmoothing,
			resetCodeTypography,
		}),
		[
			resetCodeTypography,
			setCodeFont,
			setCodeFontSize,
			setCodeWordWrap,
			setFontSmoothing,
			setUiFont,
			settings,
		],
	);

	return <TypographyContext.Provider value={value}>{children}</TypographyContext.Provider>;
}
