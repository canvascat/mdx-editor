import { FileIcon, FolderIcon } from "lucide-react";
import { FileTree } from "@/components/file-tree";
import {
	ContextMenu,
	ContextMenuContent,
	ContextMenuItem,
	ContextMenuTrigger,
} from "@/components/ui/context-menu";
import type { Workspace } from "@/hooks/use-workspace";
import { cn } from "@/lib/utils";

type WorkspacePanelProps = {
	workspace: Workspace;
	onActivateDocument?: () => void;
};

export function WorkspacePanel({ workspace, onActivateDocument }: WorkspacePanelProps) {
	const { activeWorkspace, treesById, currentFile } = workspace;

	if (!activeWorkspace) {
		return (
			<div className="px-3 py-2 text-xs leading-relaxed text-muted-foreground">
				<p>还没有工作区。点左上角可以打开一个本地文件夹或文件。</p>
				{workspace.capabilities.directory ? null : (
					<p className="mt-1.5">当前浏览器不能打开整个文件夹，可以先打开单个文件。</p>
				)}
			</div>
		);
	}

	if (activeWorkspace.restorePending) {
		return (
			<button
				type="button"
				className="flex w-full items-center gap-1.5 rounded-md px-2 py-1 text-left text-xs text-muted-foreground hover:bg-sidebar-accent"
				onClick={() => {
					void workspace.restoreWorkspace(activeWorkspace.id);
				}}
			>
				{activeWorkspace.kind === "directory" ? (
					<FolderIcon className="size-3.5 shrink-0" />
				) : (
					<FileIcon className="size-3.5 shrink-0" />
				)}
				<span className="min-w-0 flex-1 truncate">{activeWorkspace.name}</span>
				<span className="shrink-0 text-[11px]">需要重新授权</span>
			</button>
		);
	}

	if (activeWorkspace.kind === "file") {
		const isCurrent = currentFile?.workspaceId === activeWorkspace.id;
		return (
			<ContextMenu>
				<ContextMenuTrigger
					render={
						<button
							type="button"
							className={cn(
								"flex w-full items-center gap-1.5 rounded-md px-2 py-1 text-left text-xs hover:bg-sidebar-accent",
								isCurrent && "bg-sidebar-accent font-medium",
							)}
							onClick={() => {
								if (isCurrent) {
									onActivateDocument?.();
									return;
								}
								void workspace.restoreWorkspace(activeWorkspace.id);
							}}
						/>
					}
				>
					<FileIcon className="size-3.5 shrink-0 text-muted-foreground" />
					<span className="min-w-0 flex-1 truncate">{activeWorkspace.name}</span>
				</ContextMenuTrigger>
				<ContextMenuContent>
					<ContextMenuItem
						onClick={() => {
							void workspace.removeWorkspace(activeWorkspace.id);
						}}
					>
						关闭工作区
					</ContextMenuItem>
				</ContextMenuContent>
			</ContextMenu>
		);
	}

	const directoryHandle = activeWorkspace.handle as FileSystemDirectoryHandle | null;
	if (!directoryHandle) {
		return <p className="px-3 py-2 text-xs text-muted-foreground">这个文件夹还无法打开。</p>;
	}

	return (
		<FileTree
			tree={treesById[activeWorkspace.id] ?? []}
			directoryHandle={directoryHandle}
			directoryName={activeWorkspace.name}
			currentFile={currentFile}
			workspace={workspace}
			workspaceId={activeWorkspace.id}
			showRoot
			onActivateDocument={onActivateDocument}
		/>
	);
}
