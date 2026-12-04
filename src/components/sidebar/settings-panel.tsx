import { useTheme } from "@/hooks/use-theme";
import { ComponentsPanel } from "@/components/sidebar/components-panel";
import { ThemesPanel } from "@/components/sidebar/themes-panel";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { ArticleStyleState } from "@/hooks/use-article-style";
import type { EditorDocument } from "@/lib/editor-document";
import { cn } from "@/lib/utils";

const APPEARANCE_OPTIONS = [
	{ id: "system", label: "跟随系统" },
	{ id: "light", label: "浅色" },
	{ id: "dark", label: "深色" },
] as const;

type SettingsPanelProps = {
	articleStyle: ArticleStyleState;
	editorDocument: EditorDocument;
	onOpenTheme: (id: string) => void;
	onOpenCustomCss: () => void;
	onOpenComponent: (id: string) => void;
	onInsertComponent: (snippet: string) => void;
};

export function SettingsPanel({
	articleStyle,
	editorDocument,
	onOpenTheme,
	onOpenCustomCss,
	onOpenComponent,
	onInsertComponent,
}: SettingsPanelProps) {
	const { theme, setTheme } = useTheme();
	const current = theme ?? "system";

	return (
		<ScrollArea className="h-full">
			<div className="flex flex-col gap-4 px-3 py-3">
				<section className="space-y-2">
					<h3 className="text-xs font-medium">外观</h3>
					<p className="text-[11px] text-muted-foreground">
						只影响编辑器外壳，正文预览始终使用文章主题。
					</p>
					<div className="grid grid-cols-3 gap-1.5">
						{APPEARANCE_OPTIONS.map((option) => {
							const selected = current === option.id;
							return (
								<Button
									key={option.id}
									type="button"
									variant="outline"
									size="xs"
									aria-pressed={selected}
									className={cn(selected && "border-ring ring-3 ring-ring/50")}
									onClick={() => {
										setTheme(option.id);
									}}
								>
									{option.label}
								</Button>
							);
						})}
					</div>
				</section>
				<section className="space-y-1.5">
					<h3 className="text-xs font-medium">主题</h3>
					<p className="text-[11px] text-muted-foreground">
						点名称可在编辑器里预览 CSS。内置主题只读，自定义 CSS 可以改。用哪套排版在右下角切换。
					</p>
					<div className="-mx-2">
						<ThemesPanel
							style={articleStyle}
							editorDocument={editorDocument}
							onOpenTheme={onOpenTheme}
							onOpenCustomCss={onOpenCustomCss}
						/>
					</div>
				</section>
				<section className="space-y-1.5">
					<h3 className="text-xs font-medium">组件</h3>
					<p className="text-[11px] text-muted-foreground">
						点名称可预览示例。把鼠标移到名称上可以看到说明，点右侧加号插入到正文。
					</p>
					<div className="-mx-2">
						<ComponentsPanel
							editorDocument={editorDocument}
							onOpen={onOpenComponent}
							onInsert={onInsertComponent}
						/>
					</div>
				</section>
				<section className="space-y-1.5">
					<h3 className="text-xs font-medium">关于</h3>
					<p className="text-[11px] leading-relaxed text-muted-foreground">
						mdx-editor 是本地优先的笔记编辑器。文件保存在你的电脑上，主题和自定义 CSS
						记在浏览器本地。
					</p>
				</section>
			</div>
		</ScrollArea>
	);
}
