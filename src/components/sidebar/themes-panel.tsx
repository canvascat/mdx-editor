import { ScrollArea } from "@/components/ui/scroll-area";
import type { ArticleStyleState } from "@/hooks/use-article-style";
import type { EditorDocument } from "@/lib/editor-document";
import { isEditorDocumentOpen } from "@/lib/editor-document";
import { cn } from "@/lib/utils";

type ThemesPanelProps = {
	style: ArticleStyleState;
	editorDocument: EditorDocument;
	onOpenTheme: (id: string) => void;
	onOpenCustomCss: () => void;
};

export function ThemesPanel({
	style,
	editorDocument,
	onOpenTheme,
	onOpenCustomCss,
}: ThemesPanelProps) {
	const { themeId, themes } = style;
	const customOpen = editorDocument.kind === "custom-css";

	return (
		<ScrollArea className="h-full">
			<div className="flex flex-col gap-3 px-3 py-3">
				<p className="text-xs text-muted-foreground">
					点击主题后，会在编辑器里打开它的
					CSS。内置主题只能查看，不能修改。预览使用哪一套，请在右下角切换。
				</p>
				<div className="grid grid-cols-1 gap-1.5">
					{themes.map((theme) => {
						const open = isEditorDocumentOpen(editorDocument, theme.id);
						const previewing = theme.id === themeId;
						return (
							<button
								key={theme.id}
								type="button"
								aria-pressed={open}
								className={cn(
									"rounded-lg border border-sidebar-border p-2.5 text-left transition-colors hover:bg-sidebar-accent",
									open && "border-ring bg-sidebar-accent ring-3 ring-ring/50",
								)}
								onClick={() => {
									onOpenTheme(theme.id);
								}}
							>
								<p className="flex items-center gap-1.5 text-xs font-medium">
									<span>{theme.name}</span>
									{previewing ? (
										<span className="rounded-sm bg-muted px-1 py-px text-[10px] font-normal text-muted-foreground">
											预览中
										</span>
									) : null}
								</p>
								<p className="mt-0.5 text-[11px] text-muted-foreground">{theme.description}</p>
							</button>
						);
					})}
					<button
						type="button"
						aria-pressed={customOpen}
						className={cn(
							"rounded-lg border border-sidebar-border p-2.5 text-left transition-colors hover:bg-sidebar-accent",
							customOpen && "border-ring bg-sidebar-accent ring-3 ring-ring/50",
						)}
						onClick={onOpenCustomCss}
					>
						<p className="text-xs font-medium">自定义 CSS</p>
						<p className="mt-0.5 text-[11px] text-muted-foreground">
							叠加在当前预览主题上，可在编辑器中修改
						</p>
					</button>
				</div>
			</div>
		</ScrollArea>
	);
}
