export async function copyHtmlAndText(html: string, plain: string): Promise<void> {
	if (
		typeof ClipboardItem !== "undefined" &&
		navigator.clipboard &&
		"write" in navigator.clipboard
	) {
		try {
			await navigator.clipboard.write([
				new ClipboardItem({
					"text/html": new Blob([html], { type: "text/html" }),
					"text/plain": new Blob([plain], { type: "text/plain" }),
				}),
			]);
			return;
		} catch {
			// 公众号后台更认 execCommand 写入的 text/html，Clipboard API 失败时再试一次。
		}
	}

	copyWithExecCommand(html, plain);
}

function copyWithExecCommand(html: string, plain: string): void {
	const onCopy = (event: ClipboardEvent) => {
		event.preventDefault();
		event.clipboardData?.setData("text/html", html);
		event.clipboardData?.setData("text/plain", plain);
	};

	document.addEventListener("copy", onCopy, true);

	const holder = document.createElement("div");
	holder.contentEditable = "true";
	holder.setAttribute("aria-hidden", "true");
	holder.style.cssText = "position:fixed;left:-9999px;top:0;width:1px;height:1px;opacity:0;";
	holder.innerHTML = html;
	document.body.append(holder);

	const selection = window.getSelection();
	const range = document.createRange();
	range.selectNodeContents(holder);
	selection?.removeAllRanges();
	selection?.addRange(range);

	let ok = false;
	try {
		ok = document.execCommand("copy");
	} finally {
		selection?.removeAllRanges();
		holder.remove();
		document.removeEventListener("copy", onCopy, true);
	}

	if (!ok) {
		throw new Error("浏览器拒绝写入剪贴板");
	}
}
