import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Textarea } from "@/components/ui/textarea";
import type { ArticleStyleState } from "@/hooks/use-article-style";
import { cn } from "@/lib/utils";

type ThemesPanelProps = {
	style: ArticleStyleState;
};

export function ThemesPanel({ style }: ThemesPanelProps) {
	const { themeId, setThemeId, customCss, setCustomCss, themes } = style;

	return (
		<ScrollArea className="h-full">
			<div className="flex flex-col gap-3 px-3 py-3">
				<p className="text-xs text-muted-foreground">
					文章排版会同时用于预览和复制到公众号。选择器会自动限制在正文里。
				</p>
				<div className="grid grid-cols-1 gap-1.5">
					{themes.map((theme) => {
						const selected = theme.id === themeId;
						return (
							<button
								key={theme.id}
								type="button"
								aria-pressed={selected}
								className={cn(
									"rounded-lg border border-sidebar-border p-2.5 text-left transition-colors hover:bg-sidebar-accent",
									selected && "border-ring bg-sidebar-accent ring-3 ring-ring/50",
								)}
								onClick={() => {
									setThemeId(theme.id);
								}}
							>
								<p className="text-xs font-medium">{theme.name}</p>
								<p className="mt-0.5 text-[11px] text-muted-foreground">{theme.description}</p>
							</button>
						);
					})}
				</div>
				<div className="grid gap-2">
					<Label htmlFor="article-custom-css" className="text-xs">
						自定义 CSS
					</Label>
					<Textarea
						id="article-custom-css"
						value={customCss}
						spellCheck={false}
						placeholder={"h1 { color: #1a1a1a; }"}
						className="min-h-28 font-mono text-xs"
						onChange={(event) => {
							setCustomCss(event.target.value);
						}}
					/>
				</div>
			</div>
		</ScrollArea>
	);
}
