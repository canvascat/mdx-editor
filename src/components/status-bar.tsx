import { ChevronsUpDownIcon } from "lucide-react";
import { CopyWeChatButton } from "@/components/copy-wechat-button";
import { ExportMenu } from "@/components/export-menu";
import { FormatDocumentButton } from "@/components/format-document-button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuRadioGroup,
	DropdownMenuRadioItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { ArticleStyleState } from "@/hooks/use-article-style";
import {
	getImageHostStatusLabel,
	getImageHostStatusTitle,
	requestOpenImageHostSettings,
	useImageHost,
} from "@/hooks/use-image-host";
import type { Workspace } from "@/hooks/use-workspace";
import type { EditorDocument } from "@/lib/editor-document";
import {
	getEditorDocumentContent,
	getEditorDocumentLabel,
	getEditorDocumentStatus,
	isViewingArticle,
} from "@/lib/editor-document";
import { cn } from "@/lib/utils";

type PreviewStatus = "loading" | "ready" | "error";

type StatusBarProps = {
	workspace: Workspace;
	articleStyle: ArticleStyleState;
	previewStatus: PreviewStatus;
	previewHtml: string;
	editorDocument: EditorDocument;
	onShowArticle: () => void;
};

export function StatusBar({
	workspace,
	articleStyle,
	previewStatus,
	previewHtml,
	editorDocument,
	onShowArticle,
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
	const overlayLabel = getEditorDocumentLabel(editorDocument);
	const overlayStatus = getEditorDocumentStatus(editorDocument);
	const viewingArticle = isViewingArticle(editorDocument);
	const editorContent = getEditorDocumentContent(
		editorDocument,
		workspace.source,
		articleStyle.customCss,
	);
	const sourceName = viewingArticle ? (currentFile?.path ?? "欢迎.md") : (overlayLabel ?? "未命名");

	return (
		<footer className="flex h-7 shrink-0 items-center gap-2 border-t border-border bg-background px-2 text-[11px] text-muted-foreground">
			<button
				type="button"
				className={cn(
					"min-w-0 truncate rounded-sm px-1.5 py-0.5 text-left hover:bg-muted hover:text-foreground",
					viewingArticle && dirty && "text-amber-600 dark:text-amber-400",
					!viewingArticle && "text-muted-foreground",
				)}
				title={!viewingArticle ? "返回文章" : dirty ? "保存当前文件" : fileLabel}
				onClick={() => {
					if (!viewingArticle) {
						onShowArticle();
						return;
					}
					if (dirty || saving) {
						void save();
					}
				}}
			>
				<span className={cn("font-medium", viewingArticle && "text-foreground")}>{fileLabel}</span>
				<span className="mx-1 text-border">·</span>
				<span>{saveLabel}</span>
			</button>
			{overlayLabel ? (
				<span
					className="min-w-0 truncate rounded-sm px-1.5 py-0.5 text-foreground"
					title={overlayLabel}
				>
					<span className="font-medium">{overlayLabel}</span>
					<span className="mx-1 text-border">·</span>
					<span className="text-muted-foreground">{overlayStatus}</span>
				</span>
			) : null}
			<div className="ml-auto flex min-w-0 items-center gap-1">
				<span className={cn("px-1.5 py-0.5", previewStatus === "error" && "text-destructive")}>
					{previewLabel}
				</span>
				<ImageHostStatusButton />
				<CopyWeChatButton
					html={previewHtml}
					extraCss={articleStyle.wechatCss}
					disabled={previewStatus !== "ready"}
				/>
				<ExportMenu
					source={editorContent.value}
					sourceName={sourceName}
					sourceLanguage={editorContent.language}
					previewHtml={previewHtml}
					previewCss={articleStyle.previewCss}
					previewReady={previewStatus === "ready"}
				/>
				<FormatDocumentButton disabled={editorContent.readOnly} />
				<DropdownMenu>
					<DropdownMenuTrigger
						render={
							<button
								type="button"
								className="inline-flex max-w-48 min-w-0 items-center gap-0.5 truncate rounded-sm px-1.5 py-0.5 hover:bg-muted hover:text-foreground"
								title="切换预览主题"
							/>
						}
					>
						<span className="truncate">预览主题：{themeName}</span>
						<ChevronsUpDownIcon className="size-3 shrink-0 opacity-70" />
					</DropdownMenuTrigger>
					<DropdownMenuContent align="end" side="top" sideOffset={6} className="w-44 min-w-44">
						<DropdownMenuRadioGroup
							value={articleStyle.themeId}
							onValueChange={(value) => {
								if (typeof value === "string") {
									articleStyle.setThemeId(value);
								}
							}}
						>
							{articleStyle.themes.map((theme) => (
								<DropdownMenuRadioItem key={theme.id} value={theme.id} className="text-xs">
									{theme.name}
								</DropdownMenuRadioItem>
							))}
						</DropdownMenuRadioGroup>
					</DropdownMenuContent>
				</DropdownMenu>
			</div>
		</footer>
	);
}

function ImageHostStatusButton() {
	const imageHost = useImageHost();
	const configured = imageHost.configured;

	return (
		<button
			type="button"
			className={cn(
				"inline-flex max-w-52 min-w-0 items-center truncate rounded-sm px-1.5 py-0.5 hover:bg-muted hover:text-foreground",
				!configured && "text-amber-600 dark:text-amber-400",
			)}
			title={getImageHostStatusTitle(imageHost)}
			onClick={() => {
				requestOpenImageHostSettings();
			}}
		>
			<span className="truncate">{getImageHostStatusLabel(imageHost)}</span>
		</button>
	);
}
