import type { ReactNode } from "react";
import { SIDEBAR_LABELS, type SidebarView } from "@/hooks/use-sidebar-nav";

type SidebarFrameProps = {
	view: SidebarView;
	children: ReactNode;
};

export function SidebarFrame({ view, children }: SidebarFrameProps) {
	return (
		<aside className="flex w-64 shrink-0 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground">
			<div className="flex h-9 shrink-0 items-center border-b border-sidebar-border px-3">
				<h2 className="text-xs font-medium">{SIDEBAR_LABELS[view]}</h2>
			</div>
			<div className="min-h-0 flex-1">{children}</div>
		</aside>
	);
}
