import { useEffect, useState } from "react";

export const SIDEBAR_VIEWS = ["welcome", "components", "themes", "workspace", "settings"] as const;

export type SidebarView = (typeof SIDEBAR_VIEWS)[number];

const VIEW_KEY = "mdx-editor.sidebar-view";
const OPEN_KEY = "mdx-editor.sidebar-open";

export const SIDEBAR_LABELS: Record<SidebarView, string> = {
	welcome: "欢迎",
	components: "组件",
	themes: "主题",
	workspace: "工作区",
	settings: "设置",
};

export function useSidebarNav() {
	const [view, setView] = useState<SidebarView>(readView);
	const [open, setOpen] = useState(readOpen);

	useEffect(() => {
		window.localStorage.setItem(VIEW_KEY, view);
		window.localStorage.setItem(OPEN_KEY, open ? "1" : "0");
	}, [open, view]);

	function select(next: SidebarView) {
		if (open && view === next) {
			setOpen(false);
			return;
		}
		setView(next);
		setOpen(true);
	}

	function show(next: SidebarView) {
		setView(next);
		setOpen(true);
	}

	return { view, open, select, show };
}

function readView(): SidebarView {
	try {
		const value = window.localStorage.getItem(VIEW_KEY);
		if (value && (SIDEBAR_VIEWS as readonly string[]).includes(value)) {
			return value as SidebarView;
		}
	} catch {
		// Ignore unavailable storage.
	}
	return "welcome";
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
