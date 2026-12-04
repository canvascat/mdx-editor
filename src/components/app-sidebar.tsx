import type { ReactNode } from "react";
import {
	BookOpenIcon,
	ChevronDownIcon,
	ChevronRightIcon,
	PanelLeftIcon,
	SettingsIcon,
} from "lucide-react";
import { ComponentsPanel } from "@/components/sidebar/components-panel";
import { SettingsPanel } from "@/components/sidebar/settings-panel";
import { ThemesPanel } from "@/components/sidebar/themes-panel";
import { WorkspacePanel, WorkspaceSectionActions } from "@/components/sidebar/workspace-panel";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { ArticleStyleState } from "@/hooks/use-article-style";
import {
	GUIDE_LABEL,
	SIDEBAR_PAGE_LABELS,
	SIDEBAR_SECTION_LABELS,
	type SidebarSection,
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
	const { open, toggle, sections, toggleSection, page, selectPage } = sidebar;
	const guideOpen = isGuideOpen(editorDocument);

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
				aria-label="侧边栏"
				className="flex w-10 shrink-0 flex-col items-center border-r border-sidebar-border bg-sidebar py-2 text-sidebar-foreground"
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
			</nav>
		);
	}

	return (
		<aside className="flex w-64 shrink-0 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground">
			<div className="flex h-9 shrink-0 items-center gap-1 border-b border-sidebar-border px-2">
				{page === "main" ? (
					<span className="min-w-0 flex-1 truncate px-1 text-xs font-medium">mdx-editor</span>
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
					<SettingsPanel />
				</div>
			) : (
				<ScrollArea className="min-h-0 flex-1">
					<SidebarSection
						id="themes"
						open={sections.themes}
						onToggle={() => {
							toggleSection("themes");
						}}
					>
						<ThemesPanel
							style={articleStyle}
							editorDocument={editorDocument}
							onOpenTheme={onOpenTheme}
							onOpenCustomCss={onOpenCustomCss}
						/>
					</SidebarSection>
					<SidebarSection
						id="components"
						open={sections.components}
						onToggle={() => {
							toggleSection("components");
						}}
					>
						<ComponentsPanel
							editorDocument={editorDocument}
							onOpen={onOpenComponent}
							onInsert={onInsertComponent}
						/>
					</SidebarSection>
					<SidebarSection
						id="workspace"
						open={sections.workspace}
						onToggle={() => {
							toggleSection("workspace");
						}}
						actions={<WorkspaceSectionActions workspace={workspace} />}
					>
						<WorkspacePanel workspace={workspace} onActivateDocument={onActivateDocument} />
					</SidebarSection>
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
		</aside>
	);
}

type SidebarSectionProps = {
	id: SidebarSection;
	open: boolean;
	onToggle: () => void;
	actions?: ReactNode;
	children: ReactNode;
};

function SidebarSection({ id, open, onToggle, actions, children }: SidebarSectionProps) {
	const label = SIDEBAR_SECTION_LABELS[id];
	return (
		<section className="pt-1">
			<div className="flex h-7 items-center gap-0.5 px-2">
				<button
					type="button"
					aria-expanded={open}
					className="flex min-w-0 flex-1 items-center gap-1 rounded-md px-1 text-[11px] font-medium text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground"
					onClick={onToggle}
				>
					{open ? (
						<ChevronDownIcon className="size-3 shrink-0" />
					) : (
						<ChevronRightIcon className="size-3 shrink-0" />
					)}
					<span className="truncate">{label}</span>
				</button>
				{actions}
			</div>
			{open ? children : null}
		</section>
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
