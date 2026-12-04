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
				<div className="grid max-h-56 grid-cols-3 gap-2 overflow-auto pr-1">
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
						className="min-h-28 font-mono text-xs"
						onChange={(event) => {
							setCustomCss(event.target.value);
						}}
					/>
				</div>
				<p className="text-xs text-muted-foreground">
					二维码可用 <code className="text-[11px]">```qr</code> 或{" "}
					<code className="text-[11px]">{`<QRCodeBlock url="https://example.com" text="标题" />`}</code>
					。提示块用 <code className="text-[11px]">[!tip]</code>，图片说明写成{" "}
					<code className="text-[11px]">![说明|320x200](url)</code>。
				</p>
			</DialogContent>
		</Dialog>
	);
}
