import { useEffect, useRef, useState } from "react";
import { ArticleStyleDialog } from "@/components/article-style-dialog";
import { CopyWeChatButton } from "@/components/copy-wechat-button";
import { FileTree } from "@/components/file-tree";
import { MarkdownEditor } from "@/components/markdown-editor";
import { MarkdownPreview } from "@/components/markdown-preview";
import { PwaToasts } from "@/components/pwa-toasts";
import { ThemeToggle } from "@/components/theme-toggle";
import { WorkspaceDialogs } from "@/components/workspace-dialogs";
import { WorkspaceToolbar } from "@/components/workspace-toolbar";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import { Separator } from "@/components/ui/separator";
import { useArticleStyle } from "@/hooks/use-article-style";
import { useWorkspace } from "@/hooks/use-workspace";
import { compileMarkdown } from "@/lib/compile-markdown";
import { revokeObjectUrls, rewriteLocalMedia } from "@/lib/rewrite-local-media";

type PreviewState =
	| { status: "loading" }
	| { status: "ready"; html: string }
	| { status: "error"; message: string };

function App() {
	const workspace = useWorkspace();
	const articleStyle = useArticleStyle();
	const { source, setSource, directoryHandle, directoryName, tree, currentFile, capabilities } =
		workspace;
	const [preview, setPreview] = useState<PreviewState>({ status: "loading" });
	const objectUrlsRef = useRef<string[]>([]);

	useEffect(() => {
		const controller = new AbortController();
		const timer = window.setTimeout(() => {
			void compileMarkdown(source)
				.then(async (result) => {
					const rewritten = await rewriteLocalMedia(
						result.html,
						directoryHandle,
						currentFile?.path ?? null,
					);
					if (controller.signal.aborted) {
						revokeObjectUrls(rewritten.objectUrls);
						return;
					}
					revokeObjectUrls(objectUrlsRef.current);
					objectUrlsRef.current = rewritten.objectUrls;
					setPreview({ status: "ready", html: rewritten.html });
				})
				.catch((error: unknown) => {
					if (!controller.signal.aborted) {
						const message = error instanceof Error ? error.message : "未知错误";
						setPreview({ status: "error", message });
					}
				});
		}, 200);

		return () => {
			controller.abort();
			window.clearTimeout(timer);
		};
	}, [currentFile?.path, directoryHandle, source]);

	useEffect(() => {
		return () => {
			revokeObjectUrls(objectUrlsRef.current);
		};
	}, []);

	const showFallbackNotice = !capabilities.directory;

	return (
		<div className="flex h-svh min-h-0 flex-col bg-background">
			<PwaToasts />
			<WorkspaceDialogs
				confirmRequest={workspace.confirmRequest}
				nameRequest={workspace.nameRequest}
			/>
			<header className="flex h-12 shrink-0 items-center justify-between gap-3 px-3">
				<div className="flex min-w-0 items-center gap-3">
					<div className="flex shrink-0 items-center gap-2">
						<h1 className="text-sm font-medium">mdx-editor</h1>
						<Badge variant="secondary">
							{preview.status === "loading"
								? "编译中"
								: preview.status === "error"
									? "出错"
									: "预览已更新"}
						</Badge>
					</div>
					<WorkspaceToolbar workspace={workspace} />
				</div>
				<div className="flex shrink-0 items-center gap-2">
					<ArticleStyleDialog style={articleStyle} />
					<CopyWeChatButton
						html={preview.status === "ready" ? preview.html : ""}
						extraCss={articleStyle.wechatCss}
						disabled={preview.status !== "ready"}
					/>
					<ThemeToggle />
				</div>
			</header>
			<Separator />
			{showFallbackNotice ? (
				<div className="px-3 py-2">
					<Alert>
						<AlertTitle>当前浏览器不能打开整个文件夹</AlertTitle>
						<AlertDescription>
							已降级为打开单个文件，保存时会下载 Markdown。桌面版 Chrome 或 Edge
							可以授权后打开本地目录、浏览目录树，并自动保存。
						</AlertDescription>
					</Alert>
				</div>
			) : null}
			<div className="min-h-0 flex-1">
				<ResizablePanelGroup orientation="horizontal" className="h-full">
					{directoryHandle && directoryName ? (
						<>
							<ResizablePanel defaultSize="20" minSize="14" maxSize="40">
								<FileTree
									tree={tree}
									directoryHandle={directoryHandle}
									directoryName={directoryName}
									currentFile={currentFile}
									workspace={workspace}
								/>
							</ResizablePanel>
							<ResizableHandle withHandle />
						</>
					) : null}
					<ResizablePanel defaultSize={directoryHandle ? "40" : "50"} minSize="20">
						<MarkdownEditor value={source} onChange={setSource} />
					</ResizablePanel>
					<ResizableHandle withHandle />
					<ResizablePanel defaultSize={directoryHandle ? "40" : "50"} minSize="20">
						<MarkdownPreview
							html={preview.status === "ready" ? preview.html : ""}
							css={articleStyle.previewCss}
							error={preview.status === "error" ? preview.message : null}
						/>
					</ResizablePanel>
				</ResizablePanelGroup>
			</div>
		</div>
	);
}

export default App;
