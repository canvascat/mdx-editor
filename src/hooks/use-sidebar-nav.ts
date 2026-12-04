import { useEffect, useState } from "react";

export const SIDEBAR_SECTIONS = ["themes", "components", "workspace"] as const;

export type SidebarSection = (typeof SIDEBAR_SECTIONS)[number];

export type SidebarPage = "main" | "welcome" | "settings";

const OPEN_KEY = "mdx-editor.sidebar-open";
const SECTIONS_KEY = "mdx-editor.sidebar-sections";
const PAGE_KEY = "mdx-editor.sidebar-page";

export const SIDEBAR_SECTION_LABELS: Record<SidebarSection, string> = {
	themes: "主题",
	components: "组件",
	workspace: "工作区",
};

export const SIDEBAR_PAGE_LABELS: Record<SidebarPage, string> = {
	main: "侧边栏",
	welcome: "使用指南",
	settings: "设置",
};

const DEFAULT_SECTIONS: Record<SidebarSection, boolean> = {
	themes: false,
	components: false,
	workspace: true,
};

export function useSidebarNav() {
	const [open, setOpen] = useState(readOpen);
	const [sections, setSections] = useState<Record<SidebarSection, boolean>>(readSections);
	const [page, setPage] = useState<SidebarPage>(readPage);

	useEffect(() => {
		window.localStorage.setItem(OPEN_KEY, open ? "1" : "0");
	}, [open]);

	useEffect(() => {
		window.localStorage.setItem(SECTIONS_KEY, JSON.stringify(sections));
	}, [sections]);

	useEffect(() => {
		window.localStorage.setItem(PAGE_KEY, page);
	}, [page]);

	function toggle() {
		setOpen((value) => !value);
	}

	function toggleSection(id: SidebarSection) {
		setSections((current) => ({ ...current, [id]: !current[id] }));
		setPage("main");
		if (!open) {
			setOpen(true);
		}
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

	return { open, toggle, sections, toggleSection, page, selectPage };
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

function readSections(): Record<SidebarSection, boolean> {
	try {
		const value = window.localStorage.getItem(SECTIONS_KEY);
		if (value) {
			const parsed = JSON.parse(value) as Partial<Record<SidebarSection, boolean>>;
			return {
				themes: parsed.themes ?? DEFAULT_SECTIONS.themes,
				components: parsed.components ?? DEFAULT_SECTIONS.components,
				workspace: parsed.workspace ?? DEFAULT_SECTIONS.workspace,
			};
		}
	} catch {
		// Ignore unavailable or invalid storage.
	}
	return { ...DEFAULT_SECTIONS };
}

function readPage(): SidebarPage {
	try {
		const value = window.localStorage.getItem(PAGE_KEY);
		if (value === "welcome" || value === "settings" || value === "main") {
			return value;
		}
	} catch {
		// Ignore unavailable storage.
	}
	return "main";
}
