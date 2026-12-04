import type { ReactNode } from "react";
import {
	DownloadIcon,
	FilePlusIcon,
	FolderOpenIcon,
	FolderPlusIcon,
	FolderSyncIcon,
	MoreHorizontalIcon,
} from "lucide-react";
import { FileTree } from "@/components/file-tree";
import { Button } from "@/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { Workspace } from "@/hooks/use-workspace";

type WorkspacePanelProps = {
	workspace: Workspace;
	onActivateDocument?: () => void;
};

export function WorkspacePanel({ workspace, onActivateDocument }: WorkspacePanelProps) {
	const {
		capabilities,
		directoryHandle,
		directoryName,
		tree,
		currentFile,
		restorePending,
		openFolder,
		restoreFolder,
		closeFolder,
		openFile,
		saveAs,
		createFile,
		createFolder,
	} = workspace;

	return (
		<div className="flex h-full min-h-0 flex-col">
			<div className="flex shrink-0 items-center gap-1 px-2 py-1.5">
				{capabilities.directory ? (
					<IconAction
						label="添加文件夹"
						onClick={() => {
							void openFolder();
						}}
					>
						<FolderOpenIcon />
					</IconAction>
				) : null}
				<IconAction
					label={directoryHandle ? "新建文件" : "添加文件"}
					onClick={() => {
						if (directoryHandle) {
							void createFile(directoryHandle, "");
							return;
						}
						void openFile();
					}}
				>
					<FilePlusIcon />
				</IconAction>
				{directoryHandle ? (
					<IconAction
						label="新建文件夹"
						onClick={() => {
							void createFolder(directoryHandle, "");
						}}
					>
						<FolderPlusIcon />
					</IconAction>
				) : null}
				{restorePending ? (
					<IconAction
						label={directoryName ? `恢复「${directoryName}」` : "恢复上次文件夹"}
						onClick={() => {
							void restoreFolder();
						}}
					>
						<FolderSyncIcon />
					</IconAction>
				) : null}
				<DropdownMenu>
					<DropdownMenuTrigger
						render={
							<Button
								type="button"
								variant="ghost"
								size="icon-xs"
								aria-label="更多工作区操作"
								className="ml-auto"
							/>
						}
					>
						<MoreHorizontalIcon />
					</DropdownMenuTrigger>
					<DropdownMenuContent align="end">
						<DropdownMenuItem
							onClick={() => {
								void openFile();
							}}
						>
							打开文件
						</DropdownMenuItem>
						<DropdownMenuItem
							onClick={() => {
								void saveAs();
							}}
						>
							<DownloadIcon />
							{capabilities.saveFile ? "另存为" : "下载 Markdown"}
						</DropdownMenuItem>
						{directoryHandle ? (
							<>
								<DropdownMenuSeparator />
								<DropdownMenuItem
									onClick={() => {
										void closeFolder();
									}}
								>
									关闭文件夹
								</DropdownMenuItem>
							</>
						) : null}
					</DropdownMenuContent>
				</DropdownMenu>
			</div>
			{directoryHandle && directoryName ? (
				<>
					<p className="truncate px-3 pb-1 text-[11px] text-muted-foreground" title={directoryName}>
						{directoryName}
					</p>
					<div className="min-h-0 flex-1">
						<FileTree
							tree={tree}
							directoryHandle={directoryHandle}
							directoryName={directoryName}
							currentFile={currentFile}
							workspace={workspace}
							onActivateDocument={onActivateDocument}
							showHeader={false}
						/>
					</div>
				</>
			) : (
				<div className="flex flex-col gap-3 px-3 py-2 text-xs leading-relaxed text-muted-foreground">
					{restorePending ? (
						<p>上次打开的{directoryName ? `「${directoryName}」` : "文件夹"}还可以恢复。</p>
					) : (
						<p>还没有打开工作区。可以添加一个本地文件夹，或先添加单个文件开始编辑。</p>
					)}
					<div className="flex flex-col gap-1.5">
						{capabilities.directory ? (
							<Button
								type="button"
								size="sm"
								onClick={() => {
									void openFolder();
								}}
							>
								<FolderOpenIcon data-icon="inline-start" />
								添加文件夹
							</Button>
						) : null}
						{restorePending ? (
							<Button
								type="button"
								variant="outline"
								size="sm"
								onClick={() => {
									void restoreFolder();
								}}
							>
								<FolderSyncIcon data-icon="inline-start" />
								恢复{directoryName ? `「${directoryName}」` : "上次文件夹"}
							</Button>
						) : null}
						<Button
							type="button"
							variant="outline"
							size="sm"
							onClick={() => {
								void openFile();
							}}
						>
							<FilePlusIcon data-icon="inline-start" />
							添加文件
						</Button>
					</div>
					{capabilities.directory ? null : (
						<p>当前浏览器不能打开整个文件夹，已降级为打开单个文件，保存时会下载 Markdown。</p>
					)}
				</div>
			)}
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
