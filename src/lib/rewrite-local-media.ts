import { getFileByPath, joinRelativePath } from "@/lib/workspace-tree";

export async function rewriteLocalMedia(
	html: string,
	root: FileSystemDirectoryHandle | null,
	fromFilePath: string | null,
): Promise<{ html: string; objectUrls: string[] }> {
	if (!root || !fromFilePath) {
		return { html, objectUrls: [] };
	}

	const document = new DOMParser().parseFromString(html, "text/html");
	const objectUrls: string[] = [];

	for (const image of document.querySelectorAll("img[src]")) {
		const src = image.getAttribute("src");
		if (!src || /^[a-zA-Z][a-zA-Z+.-]*:/.test(src) || src.startsWith("#")) {
			continue;
		}
		const resolved = joinRelativePath(fromFilePath, src);
		if (!resolved) {
			continue;
		}
		try {
			const handle = await getFileByPath(root, resolved);
			const file = await handle.getFile();
			const url = URL.createObjectURL(file);
			objectUrls.push(url);
			image.setAttribute("src", url);
		} catch {
			// Leave the original source so the broken path remains visible.
		}
	}

	return { html: document.body.innerHTML, objectUrls };
}

export function revokeObjectUrls(urls: string[]): void {
	for (const url of urls) {
		URL.revokeObjectURL(url);
	}
}
