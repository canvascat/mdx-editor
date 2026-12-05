import { getFileByPath, joinRelativePath } from "@/lib/workspace-tree";

function isExternalOrSpecialSrc(src: string): boolean {
	return /^[a-zA-Z][a-zA-Z+.-]*:/.test(src) || src.startsWith("#") || src.startsWith("//");
}

/** Map a site-root path like `/examples/foo.svg` onto the app base (e.g. `/mdx-editor/`). */
export function resolveAppPublicUrl(src: string): string | null {
	const trimmed = src.trim();
	if (!trimmed.startsWith("/") || trimmed.startsWith("//")) {
		return null;
	}
	if (typeof window === "undefined") {
		return null;
	}
	const base = import.meta.env.BASE_URL || "/";
	const normalizedBase = base.endsWith("/") ? base : `${base}/`;
	const path = trimmed.startsWith(normalizedBase)
		? trimmed
		: `${normalizedBase}${trimmed.slice(1)}`;
	return new URL(path, window.location.origin).href;
}

export async function rewriteLocalMedia(
	html: string,
	root: FileSystemDirectoryHandle | null,
	fromFilePath: string | null,
): Promise<{ html: string; objectUrls: string[] }> {
	const document = new DOMParser().parseFromString(html, "text/html");
	const objectUrls: string[] = [];

	for (const image of document.querySelectorAll("img[src]")) {
		const src = image.getAttribute("src");
		if (!src || isExternalOrSpecialSrc(src)) {
			continue;
		}

		if (root && fromFilePath) {
			const resolved = joinRelativePath(fromFilePath, src);
			if (resolved) {
				try {
					const handle = await getFileByPath(root, resolved);
					const file = await handle.getFile();
					const url = URL.createObjectURL(file);
					objectUrls.push(url);
					image.setAttribute("src", url);
					continue;
				} catch {
					// Fall through to public assets, or leave the original source.
				}
			}
		}

		const publicUrl = resolveAppPublicUrl(src);
		if (!publicUrl) {
			continue;
		}
		try {
			const response = await fetch(publicUrl);
			if (!response.ok) {
				continue;
			}
			const blob = await response.blob();
			const url = URL.createObjectURL(blob);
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
