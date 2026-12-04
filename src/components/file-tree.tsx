import { useState } from "react";
import {
	ChevronDownIcon,
	ChevronRightIcon,
	FileIcon,
	FolderIcon,
	FolderOpenIcon,
} from "lucide-react";
import {
	ContextMenu,
	ContextMenuContent,
	ContextMenuItem,
	ContextMenuSeparator,
	ContextMenuTrigger,
} from "@/components/ui/context-menu";
import { ScrollArea } from "@/components/ui/scroll-area";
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
	showHeader?: boolean;
	onActivateDocument?: () => void;
};

export function FileTree({
	tree,
	directoryHandle,
	directoryName,
	currentFile,
	workspace,
	showHeader = true,
	onActivateDocument,
}: FileTreeProps) {
	return (
		<div className="flex h-full min-h-0 flex-col">
			{showHeader ? (
				<ContextMenu>
					<ContextMenuTrigger className="flex h-9 shrink-0 items-center px-3 text-xs font-medium">
						<span className="truncate" title={directoryName}>
							{directoryName}
						</span>
					</ContextMenuTrigger>
					<ContextMenuContent>
						<ContextMenuItem
							onClick={() => {
								void workspace.createFile(directoryHandle, "");
							}}
						>
							新建文件
						</ContextMenuItem>
						<ContextMenuItem
							onClick={() => {
								void workspace.createFolder(directoryHandle, "");
							}}
						>
							新建文件夹
						</ContextMenuItem>
						<ContextMenuSeparator />
						<ContextMenuItem
							onClick={() => {
								void workspace.closeFolder();
							}}
						>
							关闭文件夹
						</ContextMenuItem>
					</ContextMenuContent>
				</ContextMenu>
			) : null}
			<ScrollArea className="min-h-0 flex-1">
				<div className="px-1 pb-3">
					{tree.length === 0 ? (
						<p className="px-2 py-3 text-xs text-muted-foreground">
							这个文件夹还是空的，右键可以新建文件。
						</p>
					) : (
						tree.map((node) => (
							<TreeItem
								key={node.path}
								node={node}
								depth={0}
								currentPath={currentFile?.path ?? null}
								workspace={workspace}
								onActivateDocument={onActivateDocument}
							/>
						))
					)}
				</div>
			</ScrollArea>
		</div>
	);
}

type TreeItemProps = {
	node: TreeNode;
	depth: number;
	currentPath: string | null;
	workspace: Workspace;
	onActivateDocument?: () => void;
};

function TreeItem({ node, depth, currentPath, workspace, onActivateDocument }: TreeItemProps) {
	const [open, setOpen] = useState(depth < 2);
	const isCurrent = currentPath === node.path;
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
								"flex w-full items-center gap-1 rounded-md px-2 py-1 text-left text-xs hover:bg-muted",
								isCurrent && "bg-muted font-medium",
								!isDirectory && !canOpen && "text-muted-foreground",
							)}
							style={{ paddingLeft: 8 + depth * 12 }}
							onClick={() => {
								if (isDirectory) {
									setOpen((value) => !value);
									return;
								}
								if (currentPath === node.path) {
									onActivateDocument?.();
									return;
								}
								void workspace.openTreeFile(node);
							}}
						/>
					}
				>
					{isDirectory ? (
						open ? (
							<ChevronDownIcon className="size-3 shrink-0" />
						) : (
							<ChevronRightIcon className="size-3 shrink-0" />
						)
					) : (
						<span className="size-3 shrink-0" />
					)}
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
									void workspace.createFile(node.handle as FileSystemDirectoryHandle, node.path);
								}}
							>
								新建文件
							</ContextMenuItem>
							<ContextMenuItem
								onClick={() => {
									void workspace.createFolder(node.handle as FileSystemDirectoryHandle, node.path);
								}}
							>
								新建文件夹
							</ContextMenuItem>
							<ContextMenuSeparator />
						</>
					) : null}
					<ContextMenuItem
						onClick={() => {
							void workspace.renameNode(node);
						}}
					>
						重命名
					</ContextMenuItem>
					<ContextMenuItem
						variant="destructive"
						onClick={() => {
							void workspace.deleteNode(node);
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
							workspace={workspace}
							onActivateDocument={onActivateDocument}
						/>
					))
				: null}
		</div>
	);
}
