import { CheckIcon, CopyIcon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { copyHtmlAndText } from "@/lib/copy-html";
import { buildWeChatArticle } from "@/lib/wechat-article";

type CopyWeChatButtonProps = {
	html: string;
	extraCss?: string;
	disabled?: boolean;
};

export function CopyWeChatButton({ html, extraCss, disabled = false }: CopyWeChatButtonProps) {
	const [pending, setPending] = useState(false);
	const [copied, setCopied] = useState(false);

	async function handleCopy() {
		if (pending || disabled || !html.trim()) {
			return;
		}
		setPending(true);
		try {
			const article = await buildWeChatArticle(html, { extraCss });
			await copyHtmlAndText(article.html, article.plain);
			setCopied(true);
			window.setTimeout(() => {
				setCopied(false);
			}, 2000);
			if (article.skippedImages > 0) {
				toast.success("已复制到剪贴板，可在公众号编辑器里粘贴", {
					description: `有 ${String(article.skippedImages)} 张图片未能内嵌，需要在公众号里重新上传。`,
				});
			} else {
				toast.success("已复制到剪贴板，可在公众号编辑器里粘贴");
			}
		} catch (error) {
			const message = error instanceof Error ? error.message : "复制失败";
			toast.error(message);
		} finally {
			setPending(false);
		}
	}

	return (
		<Button
			variant="outline"
			size="xs"
			disabled={disabled || pending || !html.trim()}
			onClick={() => {
				void handleCopy();
			}}
		>
			{copied ? <CheckIcon data-icon="inline-start" /> : <CopyIcon data-icon="inline-start" />}
			{pending ? "正在复制" : "复制到公众号"}
		</Button>
	);
}
