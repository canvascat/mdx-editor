import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { BUILTIN_COMPONENT_EXAMPLES } from "@/lib/builtin-component-examples";
import type { EditorDocument } from "@/lib/editor-document";
import { isComponentOpen } from "@/lib/editor-document";
import { cn } from "@/lib/utils";

type ComponentsPanelProps = {
	editorDocument: EditorDocument;
	onOpen: (id: string) => void;
	onInsert: (snippet: string) => void;
};

export function ComponentsPanel({ editorDocument, onOpen, onInsert }: ComponentsPanelProps) {
	return (
		<ScrollArea className="h-full">
			<div className="flex flex-col gap-2 px-3 py-3">
				<p className="text-xs text-muted-foreground">
					点击组件后，会在编辑器里打开示例，并在右侧预览效果。内置示例只读。要把写法插入当前文章，再点「插入」。暂不支持
					import 自定义文件。
				</p>
				{BUILTIN_COMPONENT_EXAMPLES.map((item) => {
					const open = isComponentOpen(editorDocument, item.id);
					return (
						<div
							key={item.id}
							className={cn(
								"rounded-lg border border-sidebar-border p-2.5",
								open && "border-ring bg-sidebar-accent ring-3 ring-ring/50",
							)}
						>
							<div className="flex items-start justify-between gap-2">
								<button
									type="button"
									aria-pressed={open}
									className="min-w-0 flex-1 rounded-sm text-left hover:text-foreground"
									onClick={() => {
										onOpen(item.id);
									}}
								>
									<p className="text-xs font-medium">{item.name}</p>
									<p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
										{item.description}
									</p>
								</button>
								<Button
									type="button"
									variant="outline"
									size="xs"
									onClick={() => {
										onInsert(item.snippet);
									}}
								>
									插入
								</Button>
							</div>
						</div>
					);
				})}
			</div>
		</ScrollArea>
	);
}
