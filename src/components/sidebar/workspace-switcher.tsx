import {
	CheckIcon,
	ChevronsUpDownIcon,
	FileIcon,
	FolderIcon,
	HistoryIcon,
	XIcon,
} from "lucide-react";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuShortcut,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useShortcuts } from "@/hooks/use-shortcuts";
import type { Workspace } from "@/hooks/use-workspace";
import { formatShortcutLabel } from "@/lib/shortcuts";
import { cn } from "@/lib/utils";

type WorkspaceSwitcherProps = {
	workspace: Workspace;
};

export function WorkspaceSwitcher({ workspace }: WorkspaceSwitcherProps) {
	const { workspaces, activeWorkspace, capabilities } = workspace;
	const { bindings } = useShortcuts();
	const title = activeWorkspace?.name ?? (capabilities.directory ? "未打开文件夹" : "未打开文件");
	const openShortcut = formatShortcutLabel(bindings.openWorkspace);

	return (
		<DropdownMenu>
			<DropdownMenuTrigger
				render={
					<button
						type="button"
						title="切换工作区"
						className="flex min-w-0 flex-1 items-center gap-1 rounded-md px-1 text-left text-xs font-medium hover:bg-sidebar-accent"
					/>
				}
			>
				<span className="min-w-0 flex-1 truncate">{title}</span>
				<ChevronsUpDownIcon className="size-3 shrink-0 opacity-70" />
			</DropdownMenuTrigger>
			<DropdownMenuContent align="start" side="bottom" sideOffset={6} className="w-72">
				<DropdownMenuGroup>
					<DropdownMenuLabel className="flex items-center gap-1.5">
						<HistoryIcon className="size-3.5" />
						最近工作区
					</DropdownMenuLabel>
					{workspaces.length === 0 ? (
						<div className="px-1.5 py-1.5 text-xs text-muted-foreground">
							{capabilities.directory
								? "打开过的文件夹会显示在这里。"
								: "打开过的文件会显示在这里。"}
						</div>
					) : (
						workspaces.map((entry) => {
							const active = entry.id === activeWorkspace?.id;
							return (
								<DropdownMenuItem
									key={entry.id}
									className={cn("text-xs", active && "bg-accent")}
									onClick={() => {
										void workspace.activateWorkspace(entry.id);
									}}
								>
									{active ? (
										<CheckIcon className="size-3.5" />
									) : entry.kind === "directory" ? (
										<FolderIcon className="size-3.5" />
									) : (
										<FileIcon className="size-3.5" />
									)}
									<span className="min-w-0 flex-1 truncate">{entry.name}</span>
									{entry.restorePending ? (
										<span className="shrink-0 text-[11px] text-muted-foreground">需授权</span>
									) : null}
									{active ? (
										<span className="shrink-0 text-[11px] text-muted-foreground">当前</span>
									) : null}
								</DropdownMenuItem>
							);
						})
					)}
				</DropdownMenuGroup>
				<DropdownMenuSeparator />
				<DropdownMenuGroup>
					{capabilities.directory ? (
						<DropdownMenuItem
							className="text-xs"
							onClick={() => {
								void workspace.openFolder();
							}}
						>
							<FolderIcon className="size-3.5" />
							打开文件夹...
							<DropdownMenuShortcut>{openShortcut}</DropdownMenuShortcut>
						</DropdownMenuItem>
					) : null}
					<DropdownMenuItem
						className="text-xs"
						onClick={() => {
							void workspace.openFile();
						}}
					>
						<FileIcon className="size-3.5" />
						打开文件...
						{capabilities.directory ? null : (
							<DropdownMenuShortcut>{openShortcut}</DropdownMenuShortcut>
						)}
					</DropdownMenuItem>
					{activeWorkspace ? (
						<DropdownMenuItem
							className="text-xs"
							onClick={() => {
								void workspace.closeFolder();
							}}
						>
							<XIcon className="size-3.5" />
							关闭工作区
						</DropdownMenuItem>
					) : null}
				</DropdownMenuGroup>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
