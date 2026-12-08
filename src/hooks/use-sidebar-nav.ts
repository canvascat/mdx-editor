import { useEffect, useState } from "react";

export type SidebarPage = "main" | "settings";
export type SettingsSection =
	| "appearance"
	| "shortcuts"
	| "imageHost"
	| "themes"
	| "components"
	| "help"
	| "about";

const OPEN_KEY = "mdx-editor.sidebar-open";
const PAGE_KEY = "mdx-editor.sidebar-page";
const WIDTH_KEY = "mdx-editor.sidebar-width";
const SECTION_KEY = "mdx-editor.settings-section";

export const SETTINGS_SECTION_LABELS: Record<SettingsSection, string> = {
	appearance: "外观",
	shortcuts: "快捷键",
	imageHost: "图床",
	themes: "文档主题",
	components: "组件",
	help: "帮助",
	about: "关于",
};

export const SIDEBAR_PAGE_LABELS: Record<SidebarPage, string> = {
	main: "侧边栏",
	settings: "设置",
};

export const GUIDE_LABEL = "使用指南";

export const SIDEBAR_DEFAULT_WIDTH = 256;
export const SIDEBAR_MIN_WIDTH = 180;
export const SIDEBAR_MAX_WIDTH = 480;
export const SIDEBAR_COLLAPSED_WIDTH = 40;

export function useSidebarNav() {
	const [open, setOpen] = useState(readOpen);
	const [page, setPage] = useState<SidebarPage>(readPage);
	const [width, setWidth] = useState(readWidth);
	const [settingsSection, setSettingsSection] = useState<SettingsSection>(readSettingsSection);

	useEffect(() => {
		window.localStorage.setItem(OPEN_KEY, open ? "1" : "0");
	}, [open]);

	useEffect(() => {
		window.localStorage.setItem(PAGE_KEY, page);
	}, [page]);

	useEffect(() => {
		window.localStorage.setItem(WIDTH_KEY, String(width));
	}, [width]);

	useEffect(() => {
		window.localStorage.setItem(SECTION_KEY, settingsSection);
	}, [settingsSection]);

	function toggle() {
		setOpen((value) => !value);
	}

	function selectPage(next: SidebarPage) {
		if (open && page === next) {
			if (next !== "main") {
				setPage("main");
			}
			return;
		}
		setPage(next);
		setOpen(true);
	}

	function selectSettingsSection(next: SettingsSection) {
		setSettingsSection(next);
		setPage("settings");
		setOpen(true);
	}

	function resizeTo(pixels: number) {
		if (pixels < SIDEBAR_MIN_WIDTH) {
			setOpen(false);
			return;
		}
		setOpen(true);
		setWidth(clampSidebarWidth(pixels));
	}

	function nudge(delta: number) {
		if (!open) {
			if (delta > 0) {
				setOpen(true);
			}
			return;
		}
		resizeTo(width + delta);
	}

	return {
		open,
		toggle,
		page,
		selectPage,
		settingsSection,
		selectSettingsSection,
		width,
		resizeTo,
		nudge,
	};
}

export function clampSidebarWidth(value: number): number {
	return Math.round(Math.min(SIDEBAR_MAX_WIDTH, Math.max(SIDEBAR_MIN_WIDTH, value)));
}

function readOpen(): boolean {
	try {
		const value = window.localStorage.getItem(OPEN_KEY);
		if (value === "0") {
			return false;
		}
	} catch {
		// Ignore unavailable storage.
	}
	return true;
}

function readPage(): SidebarPage {
	try {
		const value = window.localStorage.getItem(PAGE_KEY);
		if (value === "settings" || value === "main") {
			return value;
		}
	} catch {
		// Ignore unavailable storage.
	}
	return "main";
}

function readWidth(): number {
	try {
		const raw = window.localStorage.getItem(WIDTH_KEY);
		if (raw) {
			const parsed = Number.parseInt(raw, 10);
			if (Number.isFinite(parsed)) {
				return clampSidebarWidth(parsed);
			}
		}
	} catch {
		// Ignore unavailable storage.
	}
	return SIDEBAR_DEFAULT_WIDTH;
}

function readSettingsSection(): SettingsSection {
	try {
		const value = window.localStorage.getItem(SECTION_KEY);
		if (
			value === "appearance" ||
			value === "shortcuts" ||
			value === "imageHost" ||
			value === "themes" ||
			value === "components" ||
			value === "help" ||
			value === "about"
		) {
			return value;
		}
	} catch {
		// Ignore unavailable storage.
	}
	return "appearance";
}
