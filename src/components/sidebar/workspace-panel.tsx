import { FileIcon, FolderIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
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
		const canOpenFolder = workspace.capabilities.directory;
		return (
			<div className="flex min-h-full flex-col items-center justify-center px-4 py-8 text-center">
				<FolderIcon className="size-10 text-muted-foreground/40" strokeWidth={1.25} />
				<p className="mt-3 text-sm font-medium">
					{canOpenFolder ? "没有打开的文件夹" : "没有打开的文件"}
				</p>
				<p className="mt-1 max-w-44 text-[11px] leading-relaxed text-muted-foreground">
					{canOpenFolder
						? "打开一个文件夹，即可在这里浏览其中的文件。"
						: "打开一个文件，即可在这里编辑。当前浏览器不能打开整个文件夹。"}
				</p>
				<Button
					type="button"
					size="sm"
					className="mt-4"
					onClick={() => {
						void (canOpenFolder ? workspace.openFolder() : workspace.openFile());
					}}
				>
					{canOpenFolder ? "打开文件夹" : "打开文件"}
				</Button>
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
