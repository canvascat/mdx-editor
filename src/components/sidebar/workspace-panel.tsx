import { useState, type ReactNode } from "react";
import {
	ChevronDownIcon,
	ChevronRightIcon,
	FileIcon,
	FilePlusIcon,
	FolderIcon,
	FolderOpenIcon,
	FolderPlusIcon,
} from "lucide-react";
import { FileTree } from "@/components/file-tree";
import { Button } from "@/components/ui/button";
import {
	ContextMenu,
	ContextMenuContent,
	ContextMenuItem,
	ContextMenuSeparator,
	ContextMenuTrigger,
} from "@/components/ui/context-menu";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { Workspace, WorkspaceEntry } from "@/hooks/use-workspace";
import { cn } from "@/lib/utils";

type WorkspacePanelProps = {
	workspace: Workspace;
	onActivateDocument?: () => void;
};

export function WorkspaceSectionActions({ workspace }: { workspace: Workspace }) {
	return (
		<div className="flex items-center">
			{workspace.capabilities.directory ? (
				<IconAction
					label="添加文件夹"
					onClick={() => {
						void workspace.openFolder();
					}}
				>
					<FolderPlusIcon />
				</IconAction>
			) : null}
			<IconAction
				label="添加文件"
				onClick={() => {
					void workspace.openFile();
				}}
			>
				<FilePlusIcon />
			</IconAction>
		</div>
	);
}

export function WorkspacePanel({ workspace, onActivateDocument }: WorkspacePanelProps) {
	const { workspaces, activeWorkspaceId, capabilities } = workspace;

	if (workspaces.length === 0) {
		return (
			<div className="px-3 pb-2 text-xs leading-relaxed text-muted-foreground">
				<p>还没有工作区。一个工作区是一个本地文件夹或文件。</p>
				{capabilities.directory ? null : (
					<p className="mt-1.5">当前浏览器不能打开整个文件夹，可以先添加单个文件。</p>
				)}
			</div>
		);
	}

	return (
		<div className="flex flex-col gap-0.5 px-1 pb-1">
			{workspaces.map((entry) => (
				<WorkspaceItem
					key={entry.id}
					entry={entry}
					active={entry.id === activeWorkspaceId}
					workspace={workspace}
					onActivateDocument={onActivateDocument}
				/>
			))}
		</div>
	);
}

type WorkspaceItemProps = {
	entry: WorkspaceEntry;
	active: boolean;
	workspace: Workspace;
	onActivateDocument?: () => void;
};

function WorkspaceItem({ entry, active, workspace, onActivateDocument }: WorkspaceItemProps) {
	const [expanded, setExpanded] = useState(entry.kind === "directory" && !entry.restorePending);

	const isDirectory = entry.kind === "directory";
	const directoryHandle = isDirectory ? (entry.handle as FileSystemDirectoryHandle | null) : null;
	const tree = workspace.treesById[entry.id] ?? [];
	const description = entry.restorePending
		? "需要重新授权后才能打开"
		: isDirectory
			? "文件夹工作区"
			: "文件工作区";

	function onSelect() {
		if (entry.restorePending) {
			void workspace.restoreWorkspace(entry.id);
			return;
		}
		if (isDirectory) {
			setExpanded((value) => !value);
			return;
		}
		if (workspace.currentFile?.workspaceId === entry.id) {
			onActivateDocument?.();
			return;
		}
		if (entry.handle) {
			void workspace.restoreWorkspace(entry.id);
		}
	}

	return (
		<div>
			<ContextMenu>
				<ContextMenuTrigger
					render={
						<button
							type="button"
							title={description}
							className={cn(
								"flex w-full items-center gap-1.5 rounded-md px-2 py-1 text-left text-xs hover:bg-sidebar-accent",
								active && "bg-sidebar-accent font-medium",
								entry.restorePending && "text-muted-foreground",
							)}
							onClick={onSelect}
						/>
					}
				>
					{isDirectory ? (
						expanded ? (
							<ChevronDownIcon className="size-3 shrink-0" />
						) : (
							<ChevronRightIcon className="size-3 shrink-0" />
						)
					) : (
						<span className="size-3 shrink-0" />
					)}
					{isDirectory ? (
						expanded ? (
							<FolderOpenIcon className="size-3.5 shrink-0 text-muted-foreground" />
						) : (
							<FolderIcon className="size-3.5 shrink-0 text-muted-foreground" />
						)
					) : (
						<FileIcon className="size-3.5 shrink-0 text-muted-foreground" />
					)}
					<span className="min-w-0 flex-1 truncate">{entry.name}</span>
				</ContextMenuTrigger>
				<ContextMenuContent>
					{isDirectory && directoryHandle && !entry.restorePending ? (
						<>
							<ContextMenuItem
								onClick={() => {
									void workspace.createFile(directoryHandle, "", entry.id);
								}}
							>
								新建文件
							</ContextMenuItem>
							<ContextMenuItem
								onClick={() => {
									void workspace.createFolder(directoryHandle, "", entry.id);
								}}
							>
								新建文件夹
							</ContextMenuItem>
							<ContextMenuSeparator />
						</>
					) : null}
					{entry.restorePending ? (
						<ContextMenuItem
							onClick={() => {
								void workspace.restoreWorkspace(entry.id);
							}}
						>
							恢复授权
						</ContextMenuItem>
					) : null}
					<ContextMenuItem
						onClick={() => {
							void workspace.removeWorkspace(entry.id);
						}}
					>
						关闭工作区
					</ContextMenuItem>
				</ContextMenuContent>
			</ContextMenu>
			{isDirectory && expanded && directoryHandle && !entry.restorePending ? (
				<FileTree
					tree={tree}
					directoryHandle={directoryHandle}
					directoryName={entry.name}
					currentFile={workspace.currentFile}
					workspace={workspace}
					workspaceId={entry.id}
					showHeader={false}
					onActivateDocument={onActivateDocument}
				/>
			) : null}
		</div>
	);
}

type IconActionProps = {
	label: string;
	onClick: () => void;
	children: ReactNode;
};

function IconAction({ label, onClick, children }: IconActionProps) {
	return (
		<Tooltip>
			<TooltipTrigger
				render={
					<Button
						type="button"
						variant="ghost"
						size="icon-xs"
						aria-label={label}
						onClick={onClick}
					/>
				}
			>
				{children}
			</TooltipTrigger>
			<TooltipContent side="bottom">{label}</TooltipContent>
		</Tooltip>
	);
}
