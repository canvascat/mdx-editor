import { useEffect, useRef, useState } from "react";
import { ActivityBar } from "@/components/activity-bar";
import { MarkdownEditor, type MarkdownEditorHandle } from "@/components/markdown-editor";
import { MarkdownPreview } from "@/components/markdown-preview";
import { PwaToasts } from "@/components/pwa-toasts";
import { ComponentsPanel } from "@/components/sidebar/components-panel";
import { SettingsPanel } from "@/components/sidebar/settings-panel";
import { SidebarFrame } from "@/components/sidebar/sidebar-frame";
import { ThemesPanel } from "@/components/sidebar/themes-panel";
import { WelcomePanel } from "@/components/sidebar/welcome-panel";
import { WorkspacePanel } from "@/components/sidebar/workspace-panel";
import { StatusBar } from "@/components/status-bar";
import { WorkspaceDialogs } from "@/components/workspace-dialogs";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import { useArticleStyle } from "@/hooks/use-article-style";
import { useSidebarNav } from "@/hooks/use-sidebar-nav";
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
	const sidebar = useSidebarNav();
	const editorRef = useRef<MarkdownEditorHandle>(null);
	const { source, setSource, directoryHandle, currentFile } = workspace;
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

	return (
		<div className="flex h-svh min-h-0 flex-col bg-background">
			<PwaToasts />
			<WorkspaceDialogs
				confirmRequest={workspace.confirmRequest}
				nameRequest={workspace.nameRequest}
			/>
			<div className="flex min-h-0 flex-1">
				<ActivityBar view={sidebar.view} open={sidebar.open} onSelect={sidebar.select} />
				{sidebar.open ? (
					<SidebarFrame view={sidebar.view}>
						{sidebar.view === "welcome" ? <WelcomePanel /> : null}
						{sidebar.view === "components" ? (
							<ComponentsPanel
								onInsert={(snippet) => {
									editorRef.current?.insertSnippet(snippet);
								}}
							/>
						) : null}
						{sidebar.view === "themes" ? <ThemesPanel style={articleStyle} /> : null}
						{sidebar.view === "workspace" ? <WorkspacePanel workspace={workspace} /> : null}
						{sidebar.view === "settings" ? <SettingsPanel /> : null}
					</SidebarFrame>
				) : null}
				<div className="flex min-h-0 min-w-0 flex-1 flex-col">
					<div className="min-h-0 flex-1">
						<ResizablePanelGroup orientation="horizontal" className="h-full">
							<ResizablePanel defaultSize="50" minSize="20">
								<MarkdownEditor ref={editorRef} value={source} onChange={setSource} />
							</ResizablePanel>
							<ResizableHandle withHandle />
							<ResizablePanel defaultSize="50" minSize="20">
								<MarkdownPreview
									html={preview.status === "ready" ? preview.html : ""}
									css={articleStyle.previewCss}
									error={preview.status === "error" ? preview.message : null}
								/>
							</ResizablePanel>
						</ResizablePanelGroup>
					</div>
					<StatusBar
						workspace={workspace}
						articleStyle={articleStyle}
						previewStatus={preview.status}
						previewHtml={preview.status === "ready" ? preview.html : ""}
						onShowThemes={() => {
							sidebar.show("themes");
						}}
					/>
				</div>
			</div>
		</div>
	);
}

export default App;
