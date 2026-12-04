import { useState } from "react";
import { FileIcon, FolderIcon, FolderOpenIcon } from "lucide-react";
import {
	ContextMenu,
	ContextMenuContent,
	ContextMenuItem,
	ContextMenuSeparator,
	ContextMenuTrigger,
} from "@/components/ui/context-menu";
import { cn } from "@/lib/utils";
import { isMarkdownFileName } from "@/lib/file-system";
import type { TreeNode } from "@/lib/workspace-tree";
import type { OpenDocument, Workspace } from "@/hooks/use-workspace";

type FileTreeProps = {
	tree: TreeNode[];
	directoryHandle: FileSystemDirectoryHandle;
	directoryName: string;
	currentFile: OpenDocument | null;
	workspace: Workspace;
	workspaceId?: string;
	showRoot?: boolean;
	onActivateDocument?: () => void;
};

export function FileTree({
	tree,
	directoryHandle,
	directoryName,
	currentFile,
	workspace,
	workspaceId,
	showRoot = false,
	onActivateDocument,
}: FileTreeProps) {
	const [rootOpen, setRootOpen] = useState(true);

	return (
		<div className="flex min-h-0 flex-col pb-1">
			{showRoot ? (
				<ContextMenu>
					<ContextMenuTrigger
						render={
							<button
								type="button"
								title={directoryName}
								className="flex w-full items-center gap-1.5 rounded-md px-2 py-1 text-left text-xs hover:bg-sidebar-accent"
								style={{ paddingLeft: 8 }}
								onClick={() => {
									setRootOpen((value) => !value);
								}}
							/>
						}
					>
						{rootOpen ? (
							<FolderOpenIcon className="size-3.5 shrink-0 text-muted-foreground" />
						) : (
							<FolderIcon className="size-3.5 shrink-0 text-muted-foreground" />
						)}
						<span className="truncate font-medium">{directoryName}</span>
					</ContextMenuTrigger>
					<ContextMenuContent>
						<ContextMenuItem
							onClick={() => {
								void workspace.createFile(directoryHandle, "", workspaceId);
							}}
						>
							新建文件
						</ContextMenuItem>
						<ContextMenuItem
							onClick={() => {
								void workspace.createFolder(directoryHandle, "", workspaceId);
							}}
						>
							新建文件夹
						</ContextMenuItem>
						<ContextMenuSeparator />
						<ContextMenuItem
							onClick={() => {
								if (workspaceId) {
									void workspace.removeWorkspace(workspaceId);
									return;
								}
								void workspace.closeFolder();
							}}
						>
							关闭工作区
						</ContextMenuItem>
					</ContextMenuContent>
				</ContextMenu>
			) : null}
			{!showRoot || rootOpen ? (
				tree.length === 0 ? (
					<p className="px-2 py-2 text-xs text-muted-foreground">
						这个文件夹还是空的，右键可以新建文件。
					</p>
				) : (
					tree.map((node) => (
						<TreeItem
							key={node.path}
							node={node}
							depth={showRoot ? 1 : 0}
							currentPath={currentFile?.path ?? null}
							currentWorkspaceId={currentFile?.workspaceId ?? null}
							workspace={workspace}
							workspaceId={workspaceId}
							onActivateDocument={onActivateDocument}
						/>
					))
				)
			) : null}
		</div>
	);
}

type TreeItemProps = {
	node: TreeNode;
	depth: number;
	currentPath: string | null;
	currentWorkspaceId: string | null;
	workspace: Workspace;
	workspaceId?: string;
	onActivateDocument?: () => void;
};

function TreeItem({
	node,
	depth,
	currentPath,
	currentWorkspaceId,
	workspace,
	workspaceId,
	onActivateDocument,
}: TreeItemProps) {
	const [open, setOpen] = useState(depth < 2);
	const isCurrent =
		currentPath === node.path && (workspaceId == null || currentWorkspaceId === workspaceId);
	const isDirectory = node.kind === "directory";
	const canOpen = !isDirectory && isMarkdownFileName(node.name);

	return (
		<div>
			<ContextMenu>
				<ContextMenuTrigger
					render={
						<button
							type="button"
							className={cn(
								"flex w-full items-center gap-1.5 rounded-md py-1 text-left text-xs hover:bg-sidebar-accent",
								isCurrent && "bg-sidebar-accent font-medium",
								!isDirectory && !canOpen && "text-muted-foreground",
							)}
							style={{ paddingLeft: 8 + depth * 12 }}
							onClick={() => {
								if (isDirectory) {
									setOpen((value) => !value);
									return;
								}
								if (isCurrent) {
									onActivateDocument?.();
									return;
								}
								void workspace.openTreeFile(node, workspaceId);
							}}
						/>
					}
				>
					{isDirectory ? (
						open ? (
							<FolderOpenIcon className="size-3.5 shrink-0 text-muted-foreground" />
						) : (
							<FolderIcon className="size-3.5 shrink-0 text-muted-foreground" />
						)
					) : (
						<FileIcon className="size-3.5 shrink-0 text-muted-foreground" />
					)}
					<span className="truncate">{node.name}</span>
				</ContextMenuTrigger>
				<ContextMenuContent>
					{isDirectory ? (
						<>
							<ContextMenuItem
								onClick={() => {
									void workspace.createFile(
										node.handle as FileSystemDirectoryHandle,
										node.path,
										workspaceId,
									);
								}}
							>
								新建文件
							</ContextMenuItem>
							<ContextMenuItem
								onClick={() => {
									void workspace.createFolder(
										node.handle as FileSystemDirectoryHandle,
										node.path,
										workspaceId,
									);
								}}
							>
								新建文件夹
							</ContextMenuItem>
							<ContextMenuSeparator />
						</>
					) : null}
					<ContextMenuItem
						onClick={() => {
							void workspace.renameNode(node, workspaceId);
						}}
					>
						重命名
					</ContextMenuItem>
					<ContextMenuItem
						variant="destructive"
						onClick={() => {
							void workspace.deleteNode(node, workspaceId);
						}}
					>
						删除
					</ContextMenuItem>
				</ContextMenuContent>
			</ContextMenu>
			{isDirectory && open
				? node.children?.map((child) => (
						<TreeItem
							key={child.path}
							node={child}
							depth={depth + 1}
							currentPath={currentPath}
							currentWorkspaceId={currentWorkspaceId}
							workspace={workspace}
							workspaceId={workspaceId}
							onActivateDocument={onActivateDocument}
						/>
					))
				: null}
		</div>
	);
}
