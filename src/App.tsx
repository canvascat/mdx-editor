import { useCallback, useEffect, useRef, useState } from "react";
import { AppSidebar } from "@/components/app-sidebar";
import { EditorTabs } from "@/components/editor-tabs";
import { MarkdownEditor } from "@/components/markdown-editor";
import { MarkdownPreview } from "@/components/markdown-preview";
import { PwaToasts } from "@/components/pwa-toasts";
import { SettingsPage } from "@/components/settings-page";
import { StatusBar } from "@/components/status-bar";
import { useGlobalShortcuts } from "@/hooks/use-global-shortcuts";
import { formatCurrentDocumentAndNotify } from "@/lib/format-document";
import { WorkspaceDialogs } from "@/components/workspace-dialogs";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import { useArticleStyle } from "@/hooks/use-article-style";
import { OPEN_IMAGE_HOST_SETTINGS_EVENT } from "@/hooks/use-image-host";
import { useSidebarNav } from "@/hooks/use-sidebar-nav";
import { useSyncScroll } from "@/hooks/use-sync-scroll";
import { useWorkspace } from "@/hooks/use-workspace";
import { BUILTIN_COMPONENT_EXAMPLES } from "@/lib/builtin-component-examples";
import { compileMarkdown } from "@/lib/compile-markdown";
import type { EditorDocument } from "@/lib/editor-document";
import {
	HELP_DOCS,
	getEditorDocumentContent,
	getEditorDocumentHint,
	getEditorDocumentLabel,
	getPreviewSource,
	isHelpDocument,
} from "@/lib/editor-document";
import {
	documentFromLibraryTab,
	getComponentLibraryTabs,
	getHelpLibraryTabs,
	getLibraryTabId,
	getThemeLibraryTabs,
} from "@/lib/library-tabs";
import { revokeObjectUrls, rewriteLocalMedia } from "@/lib/rewrite-local-media";

type PreviewState =
	| { status: "loading" }
	| { status: "ready"; html: string }
	| { status: "error"; message: string };

function App() {
	const workspace = useWorkspace();
	useGlobalShortcuts({
		save: () => {
			void workspace.save();
		},
		openWorkspace: () => {
			if (workspace.capabilities.directory) {
				void workspace.openFolder();
			} else {
				void workspace.openFile();
			}
		},
		format: () => {
			void formatCurrentDocumentAndNotify();
		},
	});
	const articleStyle = useArticleStyle();
	const sidebar = useSidebarNav();
	const { source, setSource, directoryHandle, currentFile } = workspace;
	const [preview, setPreview] = useState<PreviewState>({ status: "loading" });
	const [editorDocument, setEditorDocument] = useState<EditorDocument>({ kind: "article" });
	const articlePath = currentFile?.path ?? null;
	const [syncedArticlePath, setSyncedArticlePath] = useState(articlePath);
	const objectUrlsRef = useRef<string[]>([]);
	const syncScroll = useSyncScroll();

	const inSettings = sidebar.page === "settings";
	const settingsSection = sidebar.settingsSection;
	const showSettingsForm =
		inSettings &&
		(settingsSection === "appearance" ||
			settingsSection === "about" ||
			settingsSection === "imageHost" ||
			settingsSection === "shortcuts");
	const showThemeTabs = inSettings && settingsSection === "themes";
	const showComponentTabs = inSettings && settingsSection === "components";
	const showHelpTabs = inSettings && settingsSection === "help";
	const showLibraryTabs = showThemeTabs || showComponentTabs || showHelpTabs;

	if (syncedArticlePath !== articlePath) {
		setSyncedArticlePath(articlePath);
		setEditorDocument({ kind: "article" });
	} else if (
		inSettings &&
		settingsSection === "themes" &&
		editorDocument.kind !== "theme" &&
		editorDocument.kind !== "custom-css"
	) {
		setEditorDocument({ kind: "theme", id: articleStyle.themeId });
	} else if (
		inSettings &&
		settingsSection === "components" &&
		editorDocument.kind !== "component"
	) {
		setEditorDocument({ kind: "component", id: BUILTIN_COMPONENT_EXAMPLES[0].id });
	} else if (inSettings && settingsSection === "help" && !isHelpDocument(editorDocument)) {
		setEditorDocument({ kind: HELP_DOCS[0].kind });
	}

	const showArticle = useCallback(() => {
		setEditorDocument({ kind: "article" });
	}, []);

	const previewSource = getPreviewSource(editorDocument, source);
	const fromWorkspace = editorDocument.kind !== "component" && !isHelpDocument(editorDocument);

	useEffect(() => {
		const controller = new AbortController();
		const timer = window.setTimeout(() => {
			void compileMarkdown(previewSource)
				.then(async (result) => {
					const rewritten = await rewriteLocalMedia(
						result.html,
						fromWorkspace ? directoryHandle : null,
						fromWorkspace ? (currentFile?.path ?? null) : null,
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
	}, [currentFile?.path, directoryHandle, fromWorkspace, previewSource]);

	useEffect(() => {
		return () => {
			revokeObjectUrls(objectUrlsRef.current);
		};
	}, []);

	useEffect(() => {
		const onOpen = () => {
			sidebar.selectSettingsSection("imageHost");
		};
		window.addEventListener(OPEN_IMAGE_HOST_SETTINGS_EVENT, onOpen);
		return () => {
			window.removeEventListener(OPEN_IMAGE_HOST_SETTINGS_EVENT, onOpen);
		};
	}, [sidebar]);

	const editorContent = getEditorDocumentContent(editorDocument, source, articleStyle.customCss);
	const documentLabel = getEditorDocumentLabel(editorDocument);
	const documentHint = getEditorDocumentHint(editorDocument);

	return (
		<div className="flex h-svh min-h-0 flex-col bg-background">
			<PwaToasts />
			<WorkspaceDialogs
				confirmRequest={workspace.confirmRequest}
				nameRequest={workspace.nameRequest}
			/>
			<div className="flex min-h-0 flex-1">
				<AppSidebar sidebar={sidebar} workspace={workspace} onActivateDocument={showArticle} />
				{showSettingsForm ? (
					<div className="min-w-0 flex-1">
						<SettingsPage
							section={
								settingsSection === "about" ||
								settingsSection === "imageHost" ||
								settingsSection === "shortcuts"
									? settingsSection
									: "appearance"
							}
						/>
					</div>
				) : (
					<div className="flex min-h-0 min-w-0 flex-1 flex-col">
						<div className="min-h-0 flex-1">
							<ResizablePanelGroup orientation="horizontal" className="h-full">
								<ResizablePanel defaultSize="50" minSize="20">
									<div className="flex h-full min-h-0 flex-col">
										{showLibraryTabs ? (
											<EditorTabs
												label={
													showThemeTabs
														? "文档主题文件"
														: showComponentTabs
															? "组件文件"
															: "帮助文档"
												}
												items={
													showThemeTabs
														? getThemeLibraryTabs()
														: showComponentTabs
															? getComponentLibraryTabs()
															: getHelpLibraryTabs()
												}
												activeId={getLibraryTabId(editorDocument)}
												onSelect={(tab) => {
													setEditorDocument(documentFromLibraryTab(tab));
												}}
											/>
										) : documentLabel && documentHint ? (
											<div className="flex h-7 shrink-0 items-center border-b border-border px-3 text-[11px] text-muted-foreground">
												<span className="font-medium text-foreground">{documentLabel}</span>
												<span className="mx-1 text-border">·</span>
												<span>{documentHint}</span>
											</div>
										) : null}
										<div className="min-h-0 flex-1">
											<MarkdownEditor
												value={editorContent.value}
												language={editorContent.language}
												readOnly={editorContent.readOnly}
												onScrollElement={syncScroll.setFirstElement}
												onChange={(value) => {
													if (editorDocument.kind === "article") {
														setSource(value);
														return;
													}
													if (editorDocument.kind === "custom-css") {
														articleStyle.setCustomCss(value);
													}
												}}
											/>
										</div>
									</div>
								</ResizablePanel>
								<ResizableHandle withHandle />
								<ResizablePanel defaultSize="50" minSize="20">
									<MarkdownPreview
										html={preview.status === "ready" ? preview.html : ""}
										css={articleStyle.previewCss}
										error={preview.status === "error" ? preview.message : null}
										onScrollElement={syncScroll.setSecondElement}
									/>
								</ResizablePanel>
							</ResizablePanelGroup>
						</div>
						<StatusBar
							workspace={workspace}
							articleStyle={articleStyle}
							previewStatus={preview.status}
							previewHtml={preview.status === "ready" ? preview.html : ""}
							editorDocument={editorDocument}
							onShowArticle={showArticle}
						/>
					</div>
				)}
			</div>
		</div>
	);
}

export default App;
