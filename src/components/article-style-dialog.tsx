import { PaletteIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { ArticleStyleState } from "@/hooks/use-article-style";
import { cn } from "@/lib/utils";

type ArticleStyleDialogProps = {
	style: ArticleStyleState;
};

export function ArticleStyleDialog({ style }: ArticleStyleDialogProps) {
	const { themeId, setThemeId, customCss, setCustomCss, themes } = style;

	return (
		<Dialog>
			<DialogTrigger render={<Button variant="outline" size="xs" />}>
				<PaletteIcon data-icon="inline-start" />
				文章样式
			</DialogTrigger>
			<DialogContent className="sm:max-w-lg">
				<DialogHeader>
					<DialogTitle>文章样式</DialogTitle>
					<DialogDescription>
						会同时用于预览和复制到公众号。选择器会自动限制在正文里。
					</DialogDescription>
				</DialogHeader>
				<div className="grid grid-cols-3 gap-2">
					{themes.map((theme) => {
						const selected = theme.id === themeId;
						return (
							<button
								key={theme.id}
								type="button"
								aria-pressed={selected}
								className={cn(
									"rounded-lg border border-input p-3 text-left transition-colors hover:bg-muted/60",
									selected && "border-ring bg-muted/40 ring-3 ring-ring/50",
								)}
								onClick={() => {
									setThemeId(theme.id);
								}}
							>
								<p className="text-sm font-medium">{theme.name}</p>
								<p className="mt-1 text-[11px] text-muted-foreground">{theme.description}</p>
							</button>
						);
					})}
				</div>
				<div className="grid gap-2">
					<Label htmlFor="article-custom-css">自定义 CSS</Label>
					<Textarea
						id="article-custom-css"
						value={customCss}
						spellCheck={false}
						placeholder={"h1 { color: #1a1a1a; }"}
						className="min-h-36 font-mono text-xs"
						onChange={(event) => {
							setCustomCss(event.target.value);
						}}
					/>
				</div>
				<p className="text-xs text-muted-foreground">
					插入二维码可用 <code className="text-[11px]">```qr</code> 或{" "}
					<code className="text-[11px]">{`<QRCode value="https://example.com" />`}</code>
					；代码对比可用 <code className="text-[11px]">```diff</code> 或{" "}
					<code className="text-[11px]">{`<CodeDiff>`}</code>。
				</p>
			</DialogContent>
		</Dialog>
	);
}
