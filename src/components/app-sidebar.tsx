import { useRef, useState, type PointerEvent, type ReactNode, type RefObject } from "react";
import { BookOpenIcon, PanelLeftIcon, SettingsIcon } from "lucide-react";
import { SettingsPanel } from "@/components/sidebar/settings-panel";
import { WorkspacePanel } from "@/components/sidebar/workspace-panel";
import { WorkspaceSwitcher } from "@/components/sidebar/workspace-switcher";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { ArticleStyleState } from "@/hooks/use-article-style";
import {
	GUIDE_LABEL,
	SIDEBAR_COLLAPSED_WIDTH,
	SIDEBAR_MAX_WIDTH,
	SIDEBAR_MIN_WIDTH,
	SIDEBAR_PAGE_LABELS,
	type useSidebarNav,
} from "@/hooks/use-sidebar-nav";
import type { Workspace } from "@/hooks/use-workspace";
import type { EditorDocument } from "@/lib/editor-document";
import { isGuideOpen } from "@/lib/editor-document";
import { cn } from "@/lib/utils";

type AppSidebarProps = {
	sidebar: ReturnType<typeof useSidebarNav>;
	workspace: Workspace;
	articleStyle: ArticleStyleState;
	editorDocument: EditorDocument;
	onOpenTheme: (id: string) => void;
	onOpenCustomCss: () => void;
	onOpenComponent: (id: string) => void;
	onOpenGuide: () => void;
	onInsertComponent: (snippet: string) => void;
	onActivateDocument?: () => void;
};

export function AppSidebar({
	sidebar,
	workspace,
	articleStyle,
	editorDocument,
	onOpenTheme,
	onOpenCustomCss,
	onOpenComponent,
	onOpenGuide,
	onInsertComponent,
	onActivateDocument,
}: AppSidebarProps) {
	const { open, toggle, page, selectPage, width, resizeTo, nudge } = sidebar;
	const guideOpen = isGuideOpen(editorDocument);
	const rootRef = useRef<HTMLElement>(null);
	const widthStyle = { width: open ? width : SIDEBAR_COLLAPSED_WIDTH };
	const resizeHandle = (
		<SidebarResizeHandle
			open={open}
			width={width}
			sidebarRef={rootRef}
			onResize={resizeTo}
			onNudge={nudge}
		/>
	);

	function handleOpenGuide() {
		if (page === "settings") {
			selectPage("main");
			if (!guideOpen) {
				onOpenGuide();
			}
			return;
		}
		if (guideOpen) {
			onActivateDocument?.();
			return;
		}
		selectPage("main");
		onOpenGuide();
	}

	if (!open) {
		return (
			<nav
				ref={rootRef}
				aria-label="侧边栏"
				style={widthStyle}
				className="relative flex shrink-0 flex-col items-center border-r border-sidebar-border bg-sidebar py-2 text-sidebar-foreground"
			>
				<IconButton label="打开侧边栏" onClick={toggle}>
					<PanelLeftIcon />
				</IconButton>
				<div className="mt-auto flex flex-col items-center gap-1">
					<IconButton label={GUIDE_LABEL} active={guideOpen} onClick={handleOpenGuide}>
						<BookOpenIcon />
					</IconButton>
					<IconButton
						label={SIDEBAR_PAGE_LABELS.settings}
						active={false}
						onClick={() => {
							selectPage("settings");
						}}
					>
						<SettingsIcon />
					</IconButton>
				</div>
				{resizeHandle}
			</nav>
		);
	}

	return (
		<aside
			ref={rootRef}
			style={widthStyle}
			className="relative flex shrink-0 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground"
		>
			<div className="flex h-9 shrink-0 items-center gap-1 border-b border-sidebar-border px-2">
				{page === "main" ? (
					<WorkspaceSwitcher workspace={workspace} />
				) : (
					<button
						type="button"
						className="min-w-0 flex-1 truncate rounded-md px-1 text-left text-xs font-medium hover:bg-sidebar-accent"
						onClick={() => {
							selectPage("main");
						}}
					>
						{SIDEBAR_PAGE_LABELS[page]}
					</button>
				)}
				<IconButton label="折叠侧边栏" onClick={toggle}>
					<PanelLeftIcon />
				</IconButton>
			</div>
			{page === "settings" ? (
				<div className="min-h-0 flex-1">
					<SettingsPanel
						articleStyle={articleStyle}
						editorDocument={editorDocument}
						onOpenTheme={onOpenTheme}
						onOpenCustomCss={onOpenCustomCss}
						onOpenComponent={onOpenComponent}
						onInsertComponent={onInsertComponent}
					/>
				</div>
			) : (
				<ScrollArea className="min-h-0 flex-1">
					<div className="flex min-h-full flex-col pt-1">
						<WorkspacePanel workspace={workspace} onActivateDocument={onActivateDocument} />
					</div>
				</ScrollArea>
			)}
			<div className="flex shrink-0 items-center gap-1 border-t border-sidebar-border px-2 py-1.5">
				<FooterButton
					label={GUIDE_LABEL}
					icon={<BookOpenIcon />}
					active={guideOpen}
					onClick={handleOpenGuide}
				/>
				<FooterButton
					label={SIDEBAR_PAGE_LABELS.settings}
					icon={<SettingsIcon />}
					active={page === "settings"}
					className="ml-auto"
					onClick={() => {
						selectPage("settings");
					}}
				/>
			</div>
			{resizeHandle}
		</aside>
	);
}

type IconButtonProps = {
	label: string;
	active?: boolean;
	onClick: () => void;
	children: ReactNode;
};

function IconButton({ label, active, onClick, children }: IconButtonProps) {
	return (
		<Tooltip>
			<TooltipTrigger
				render={
					<Button
						type="button"
						variant="ghost"
						size="icon-xs"
						aria-label={label}
						aria-pressed={active}
						className={cn(active && "bg-sidebar-accent text-sidebar-accent-foreground")}
						onClick={onClick}
					/>
				}
			>
				{children}
			</TooltipTrigger>
			<TooltipContent side="right">{label}</TooltipContent>
		</Tooltip>
	);
}

type FooterButtonProps = {
	label: string;
	icon: ReactNode;
	active: boolean;
	className?: string;
	onClick: () => void;
};

function FooterButton({ label, icon, active, className, onClick }: FooterButtonProps) {
	return (
		<Button
			type="button"
			variant="ghost"
			size="xs"
			aria-pressed={active}
			className={cn(
				"text-muted-foreground hover:text-sidebar-foreground",
				active && "bg-sidebar-accent text-sidebar-foreground",
				className,
			)}
			onClick={onClick}
		>
			{icon}
			{label}
		</Button>
	);
}

type SidebarResizeHandleProps = {
	open: boolean;
	width: number;
	sidebarRef: RefObject<HTMLElement | null>;
	onResize: (width: number) => void;
	onNudge: (delta: number) => void;
};

function SidebarResizeHandle({
	open,
	width,
	sidebarRef,
	onResize,
	onNudge,
}: SidebarResizeHandleProps) {
	const [dragging, setDragging] = useState(false);

	function updateFromPointer(event: PointerEvent<HTMLDivElement>) {
		const left = sidebarRef.current?.getBoundingClientRect().left ?? 0;
		onResize(event.clientX - left);
	}

	return (
		<div
			role="separator"
			aria-label="调整侧边栏宽度"
			aria-orientation="vertical"
			aria-valuemin={SIDEBAR_MIN_WIDTH}
			aria-valuemax={SIDEBAR_MAX_WIDTH}
			aria-valuenow={open ? width : SIDEBAR_COLLAPSED_WIDTH}
			tabIndex={0}
			className={cn(
				"absolute inset-y-0 right-0 z-20 w-2 translate-x-1/2 cursor-col-resize touch-none",
				"after:absolute after:inset-y-0 after:left-1/2 after:w-px after:-translate-x-1/2 after:bg-transparent",
				"hover:after:bg-sidebar-border",
				dragging && "after:bg-ring",
			)}
			onPointerDown={(event) => {
				if (event.button !== 0) {
					return;
				}
				event.preventDefault();
				setDragging(true);
				event.currentTarget.setPointerCapture(event.pointerId);
				updateFromPointer(event);
			}}
			onPointerMove={(event) => {
				if (!event.currentTarget.hasPointerCapture(event.pointerId)) {
					return;
				}
				updateFromPointer(event);
			}}
			onPointerUp={(event) => {
				if (event.currentTarget.hasPointerCapture(event.pointerId)) {
					event.currentTarget.releasePointerCapture(event.pointerId);
				}
				setDragging(false);
			}}
			onPointerCancel={() => {
				setDragging(false);
			}}
			onKeyDown={(event) => {
				if (event.key === "ArrowLeft") {
					event.preventDefault();
					onNudge(-16);
				} else if (event.key === "ArrowRight") {
					event.preventDefault();
					onNudge(16);
				} else if (event.key === "Home") {
					event.preventDefault();
					onResize(SIDEBAR_MIN_WIDTH);
				} else if (event.key === "End") {
					event.preventDefault();
					onResize(SIDEBAR_MAX_WIDTH);
				} else if (event.key === "Enter" || event.key === " ") {
					event.preventDefault();
					onNudge(open ? -SIDEBAR_MAX_WIDTH : SIDEBAR_MIN_WIDTH);
				}
			}}
		/>
	);
}
