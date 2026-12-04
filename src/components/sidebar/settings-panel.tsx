import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

const APPEARANCE_OPTIONS = [
	{ id: "system", label: "跟随系统" },
	{ id: "light", label: "浅色" },
	{ id: "dark", label: "深色" },
] as const;

export function SettingsPanel() {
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
