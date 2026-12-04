import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";

export type ComponentSnippet = {
	id: string;
	name: string;
	description: string;
	snippet: string;
};

const SNIPPETS: ComponentSnippet[] = [
	{
		id: "callout",
		name: "提示块",
		description: "支持 tip、note、warning、error、success、question 等。",
		snippet: "> [!tip] 标题可选\n> 在这里写提示内容。\n",
	},
	{
		id: "qr",
		name: "二维码",
		description: "加上 title 会排成卡片，也可以写成 QRCodeBlock 标签。",
		snippet: "```qr\ntitle=示例\nhttps://example.com\n```\n",
	},
	{
		id: "diff",
		name: "代码对比",
		description: "用 diff 代码块展示增删行。",
		snippet: "```diff\n- 旧的一行\n+ 新的一行\n```\n",
	},
	{
		id: "image",
		name: "图片说明",
		description: "在 alt 里用 说明|宽x高 同时设置题注和尺寸。",
		snippet: "![说明|320x200](./image.png)\n",
	},
];

type ComponentsPanelProps = {
	onInsert: (snippet: string) => void;
};

export function ComponentsPanel({ onInsert }: ComponentsPanelProps) {
	return (
		<ScrollArea className="h-full">
			<div className="flex flex-col gap-2 px-3 py-3">
				<p className="text-xs text-muted-foreground">
					把内置组件插入到编辑器光标处。不会执行文章里的 JavaScript。
				</p>
				{SNIPPETS.map((item) => (
					<div key={item.id} className="rounded-lg border border-sidebar-border p-2.5">
						<div className="flex items-start justify-between gap-2">
							<div className="min-w-0">
								<p className="text-xs font-medium">{item.name}</p>
								<p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
									{item.description}
								</p>
							</div>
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
				))}
			</div>
		</ScrollArea>
	);
}
