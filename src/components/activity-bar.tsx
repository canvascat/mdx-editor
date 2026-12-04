import { BookOpenIcon, BlocksIcon, FolderTreeIcon, PaletteIcon, SettingsIcon } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { SIDEBAR_LABELS, type SidebarView } from "@/hooks/use-sidebar-nav";
import { cn } from "@/lib/utils";

type ActivityBarProps = {
	view: SidebarView;
	open: boolean;
	onSelect: (view: SidebarView) => void;
};

const TOP_ITEMS: { id: SidebarView; icon: LucideIcon }[] = [
	{ id: "welcome", icon: BookOpenIcon },
	{ id: "components", icon: BlocksIcon },
	{ id: "themes", icon: PaletteIcon },
	{ id: "workspace", icon: FolderTreeIcon },
];

export function ActivityBar({ view, open, onSelect }: ActivityBarProps) {
	return (
		<nav
			aria-label="侧边栏"
			className="flex w-12 shrink-0 flex-col items-center border-r border-sidebar-border bg-sidebar py-2 text-sidebar-foreground"
		>
			<div className="flex flex-col items-center gap-1">
				{TOP_ITEMS.map((item) => (
					<ActivityButton
						key={item.id}
						id={item.id}
						icon={item.icon}
						active={open && view === item.id}
						onSelect={onSelect}
					/>
				))}
			</div>
			<div className="mt-auto flex flex-col items-center">
				<ActivityButton
					id="settings"
					icon={SettingsIcon}
					active={open && view === "settings"}
					onSelect={onSelect}
				/>
			</div>
		</nav>
	);
}

type ActivityButtonProps = {
	id: SidebarView;
	icon: LucideIcon;
	active: boolean;
	onSelect: (view: SidebarView) => void;
};

function ActivityButton({ id, icon: Icon, active, onSelect }: ActivityButtonProps) {
	const label = SIDEBAR_LABELS[id];
	return (
		<Tooltip>
			<TooltipTrigger
				render={
					<Button
						type="button"
						variant="ghost"
						size="icon"
						aria-label={label}
						aria-pressed={active}
						className={cn(
							"relative size-9 rounded-lg text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
							active && "bg-sidebar-accent text-sidebar-accent-foreground",
						)}
						onClick={() => {
							onSelect(id);
						}}
					/>
				}
			>
				{active ? (
					<span className="absolute inset-y-1.5 left-0 w-0.5 rounded-full bg-sidebar-foreground" />
				) : null}
				<Icon className="size-4" />
			</TooltipTrigger>
			<TooltipContent side="right">{label}</TooltipContent>
		</Tooltip>
	);
}
