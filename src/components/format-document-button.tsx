import { AlignLeftIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { formatCurrentDocumentAndNotify } from "@/lib/format-document";

type FormatDocumentButtonProps = {
	disabled?: boolean;
};

export function FormatDocumentButton({ disabled = false }: FormatDocumentButtonProps) {
	const [pending, setPending] = useState(false);
	const shortcut = isApplePlatform() ? "Shift+Option+F" : "Shift+Alt+F";

	async function handleFormat() {
		if (pending || disabled) {
			return;
		}
		setPending(true);
		try {
			await formatCurrentDocumentAndNotify();
		} finally {
			setPending(false);
		}
	}

	return (
		<Button
			variant="ghost"
			size="xs"
			disabled={disabled || pending}
			title={`格式化（${shortcut}）`}
			onClick={() => {
				void handleFormat();
			}}
		>
			<AlignLeftIcon data-icon="inline-start" />
			{pending ? "正在格式化" : "格式化"}
		</Button>
	);
}

function isApplePlatform(): boolean {
	return /mac|iphone|ipad|ipod/i.test(navigator.platform) || /mac os/i.test(navigator.userAgent);
}
