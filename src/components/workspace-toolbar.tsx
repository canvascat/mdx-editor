import {
	DownloadIcon,
	FolderOpenIcon,
	FolderPlusIcon,
	FolderSyncIcon,
	MoreHorizontalIcon,
	SaveIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Workspace } from "@/hooks/use-workspace";

type WorkspaceToolbarProps = {
	workspace: Workspace;
};

export function WorkspaceToolbar({ workspace }: WorkspaceToolbarProps) {
	const {
		capabilities,
		directoryHandle,
		currentFile,
		dirty,
		saving,
		restorePending,
		directoryName,
		openFolder,
		restoreFolder,
		closeFolder,
		openFile,
		save,
		saveAs,
		createFile,
		createFolder,
	} = workspace;

	const status = saving
		? "正在保存"
		: dirty
			? "未保存"
			: currentFile?.handle
				? "已保存"
				: "未关联文件";

	return (
		<div className="flex min-w-0 items-center gap-2">
			<div className="min-w-0">
				<p className="truncate text-xs">
					{currentFile?.path ?? "欢迎.md"}
					{dirty ? " •" : ""}
				</p>
				<p className="truncate text-[11px] text-muted-foreground">{status}</p>
			</div>
			<div className="flex shrink-0 items-center gap-1">
				{capabilities.directory ? (
					<Button
						variant="outline"
						size="xs"
						onClick={() => {
							void openFolder();
						}}
					>
						<FolderOpenIcon data-icon="inline-start" />
						打开文件夹
					</Button>
				) : null}
				{restorePending ? (
					<Button
						variant="default"
						size="xs"
						onClick={() => {
							void restoreFolder();
						}}
					>
						<FolderSyncIcon data-icon="inline-start" />
						恢复{directoryName ? `「${directoryName}」` : "上次文件夹"}
					</Button>
				) : null}
				<Button
					variant="outline"
					size="xs"
					onClick={() => {
						void openFile();
					}}
				>
					打开文件
				</Button>
				<Button
					size="xs"
					disabled={saving || (!dirty && Boolean(currentFile?.handle))}
					onClick={() => {
						void save();
					}}
				>
					<SaveIcon data-icon="inline-start" />
					保存
				</Button>
				<DropdownMenu>
					<DropdownMenuTrigger
						render={<Button variant="ghost" size="icon-xs" aria-label="更多文件操作" />}
					>
						<MoreHorizontalIcon />
					</DropdownMenuTrigger>
					<DropdownMenuContent align="end">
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
								<DropdownMenuItem
									onClick={() => {
										void createFile(directoryHandle, "");
									}}
								>
									<FolderPlusIcon />
									新建文件
								</DropdownMenuItem>
								<DropdownMenuItem
									onClick={() => {
										void createFolder(directoryHandle, "");
									}}
								>
									新建文件夹
								</DropdownMenuItem>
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
		</div>
	);
}
