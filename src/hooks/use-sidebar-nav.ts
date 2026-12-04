import { useEffect, useState } from "react";

export type SidebarPage = "main" | "settings";

const OPEN_KEY = "mdx-editor.sidebar-open";
const PAGE_KEY = "mdx-editor.sidebar-page";

export const SIDEBAR_PAGE_LABELS: Record<SidebarPage, string> = {
	main: "侧边栏",
	settings: "设置",
};

export const GUIDE_LABEL = "使用指南";
export const WORKSPACE_LABEL = "工作区";

export function useSidebarNav() {
	const [open, setOpen] = useState(readOpen);
	const [page, setPage] = useState<SidebarPage>(readPage);

	useEffect(() => {
		window.localStorage.setItem(OPEN_KEY, open ? "1" : "0");
	}, [open]);

	useEffect(() => {
		window.localStorage.setItem(PAGE_KEY, page);
	}, [page]);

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

	return { open, toggle, page, selectPage };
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
