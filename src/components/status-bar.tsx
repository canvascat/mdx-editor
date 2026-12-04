import { CopyWeChatButton } from "@/components/copy-wechat-button";
import type { ArticleStyleState } from "@/hooks/use-article-style";
import type { Workspace } from "@/hooks/use-workspace";
import { cn } from "@/lib/utils";

type PreviewStatus = "loading" | "ready" | "error";

type StatusBarProps = {
	workspace: Workspace;
	articleStyle: ArticleStyleState;
	previewStatus: PreviewStatus;
	previewHtml: string;
	onShowThemes: () => void;
};

export function StatusBar({
	workspace,
	articleStyle,
	previewStatus,
	previewHtml,
	onShowThemes,
}: StatusBarProps) {
	const { currentFile, dirty, saving, save } = workspace;
	const fileLabel = currentFile?.path ?? "欢迎.md";
	const saveLabel = saving
		? "正在保存"
		: dirty
			? "未保存"
			: currentFile?.handle
				? "已保存"
				: "未关联文件";
	const previewLabel =
		previewStatus === "loading" ? "编译中" : previewStatus === "error" ? "预览出错" : "预览已更新";
	const themeName =
		articleStyle.themes.find((theme) => theme.id === articleStyle.themeId)?.name ?? "默认";

	return (
		<footer className="flex h-7 shrink-0 items-center gap-2 border-t border-border bg-background px-2 text-[11px] text-muted-foreground">
			<button
				type="button"
				className={cn(
					"min-w-0 truncate rounded-sm px-1.5 py-0.5 text-left hover:bg-muted hover:text-foreground",
					dirty && "text-amber-600 dark:text-amber-400",
				)}
				title={dirty ? "保存当前文件" : fileLabel}
				onClick={() => {
					if (dirty || saving) {
						void save();
					}
				}}
			>
				<span className="font-medium text-foreground">{fileLabel}</span>
				<span className="mx-1 text-border">·</span>
				<span>{saveLabel}</span>
			</button>
			<div className="ml-auto flex min-w-0 items-center gap-1">
				<button
					type="button"
					className="truncate rounded-sm px-1.5 py-0.5 hover:bg-muted hover:text-foreground"
					title="选择预览主题"
					onClick={onShowThemes}
				>
					预览主题：{themeName}
				</button>
				<span className={cn("px-1.5 py-0.5", previewStatus === "error" && "text-destructive")}>
					{previewLabel}
				</span>
				<CopyWeChatButton
					html={previewHtml}
					extraCss={articleStyle.wechatCss}
					disabled={previewStatus !== "ready"}
				/>
			</div>
		</footer>
	);
}
