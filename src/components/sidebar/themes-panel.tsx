import type { ArticleStyleState } from "@/hooks/use-article-style";
import type { EditorDocument } from "@/lib/editor-document";
import { isEditorDocumentOpen } from "@/lib/editor-document";
import { SidebarNameItem } from "@/components/sidebar/sidebar-name-item";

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
		<div className="flex flex-col gap-0.5 px-1 pb-1">
			{themes.map((theme) => {
				const open = isEditorDocumentOpen(editorDocument, theme.id);
				const previewing = theme.id === themeId;
				const description = previewing ? `${theme.description}（当前预览主题）` : theme.description;
				return (
					<SidebarNameItem
						key={theme.id}
						label={theme.name}
						description={description}
						selected={open}
						onClick={() => {
							onOpenTheme(theme.id);
						}}
					/>
				);
			})}
			<SidebarNameItem
				label="自定义 CSS"
				description="叠加在当前预览主题上，可在编辑器中修改"
				selected={customOpen}
				onClick={onOpenCustomCss}
			/>
		</div>
	);
}
