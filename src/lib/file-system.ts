export const MARKDOWN_EXTENSIONS = [".md", ".mdx", ".markdown"] as const;
export const IMAGE_EXTENSIONS = [
	".png",
	".jpg",
	".jpeg",
	".gif",
	".webp",
	".svg",
	".avif",
] as const;

const MARKDOWN_ACCEPT = {
	description: "Markdown",
	accept: {
		"text/markdown": [".md", ".markdown"],
		"text/mdx": [".mdx"],
	},
};

type PickerWindow = Window & {
	showDirectoryPicker?: (options?: {
		id?: string;
		mode?: "read" | "readwrite";
		startIn?:
			| FileSystemHandle
			| "desktop"
			| "documents"
			| "downloads"
			| "music"
			| "pictures"
			| "videos";
	}) => Promise<FileSystemDirectoryHandle>;
	showOpenFilePicker?: (options?: {
		id?: string;
		multiple?: boolean;
		excludeAcceptAllOption?: boolean;
		types?: { description?: string; accept: Record<string, string[]> }[];
		startIn?:
			| FileSystemHandle
			| "desktop"
			| "documents"
			| "downloads"
			| "music"
			| "pictures"
			| "videos";
	}) => Promise<FileSystemFileHandle[]>;
	showSaveFilePicker?: (options?: {
		id?: string;
		suggestedName?: string;
		excludeAcceptAllOption?: boolean;
		types?: { description?: string; accept: Record<string, string[]> }[];
		startIn?:
			| FileSystemHandle
			| "desktop"
			| "documents"
			| "downloads"
			| "music"
			| "pictures"
			| "videos";
	}) => Promise<FileSystemFileHandle>;
};

type PermissionHandle = FileSystemHandle & {
	queryPermission?: (descriptor?: { mode?: "read" | "readwrite" }) => Promise<PermissionState>;
	requestPermission?: (descriptor?: { mode?: "read" | "readwrite" }) => Promise<PermissionState>;
	move?: {
		(name: string): Promise<void>;
		(directory: FileSystemDirectoryHandle, name?: string): Promise<void>;
	};
};

function pickerWindow(): PickerWindow {
	return window as PickerWindow;
}

export function hasDirectoryPicker(): boolean {
	return typeof pickerWindow().showDirectoryPicker === "function";
}

export function hasOpenFilePicker(): boolean {
	return typeof pickerWindow().showOpenFilePicker === "function";
}

export function hasSaveFilePicker(): boolean {
	return typeof pickerWindow().showSaveFilePicker === "function";
}

export function isUserCancel(error: unknown): boolean {
	return error instanceof DOMException && error.name === "AbortError";
}

export function errorMessage(error: unknown, fallback = "操作失败"): string {
	if (isUserCancel(error)) {
		return "";
	}
	if (error instanceof Error && error.message) {
		return error.message;
	}
	return fallback;
}

export function isMarkdownFileName(name: string): boolean {
	const lower = name.toLowerCase();
	return MARKDOWN_EXTENSIONS.some((extension) => lower.endsWith(extension));
}

export function isImageFileName(name: string): boolean {
	const lower = name.toLowerCase();
	return IMAGE_EXTENSIONS.some((extension) => lower.endsWith(extension));
}

export function ensureMarkdownExtension(name: string): string {
	const trimmed = name.trim();
	if (!trimmed) {
		return "未命名.md";
	}
	if (isMarkdownFileName(trimmed)) {
		return trimmed;
	}
	return `${trimmed}.md`;
}

export async function queryPermission(
	handle: FileSystemHandle,
	mode: "read" | "readwrite" = "readwrite",
): Promise<PermissionState> {
	const permissionHandle = handle as PermissionHandle;
	if (typeof permissionHandle.queryPermission !== "function") {
		return "granted";
	}
	return permissionHandle.queryPermission({ mode });
}

export async function ensurePermission(
	handle: FileSystemHandle,
	mode: "read" | "readwrite" = "readwrite",
): Promise<boolean> {
	const current = await queryPermission(handle, mode);
	if (current === "granted") {
		return true;
	}
	const permissionHandle = handle as PermissionHandle;
	if (typeof permissionHandle.requestPermission !== "function") {
		return false;
	}
	return (await permissionHandle.requestPermission({ mode })) === "granted";
}

export async function pickDirectory(
	startIn?: FileSystemHandle,
): Promise<FileSystemDirectoryHandle | null> {
	const showDirectoryPicker = pickerWindow().showDirectoryPicker;
	if (!showDirectoryPicker) {
		return null;
	}
	try {
		return await showDirectoryPicker({
			id: "mdx-editor-workspace",
			mode: "readwrite",
			startIn: startIn ?? "documents",
		});
	} catch (error) {
		if (isUserCancel(error)) {
			return null;
		}
		throw error;
	}
}

export async function pickMarkdownFile(
	startIn?: FileSystemHandle,
): Promise<FileSystemFileHandle | null> {
	const showOpenFilePicker = pickerWindow().showOpenFilePicker;
	if (!showOpenFilePicker) {
		return null;
	}
	try {
		const [handle] = await showOpenFilePicker({
			id: "mdx-editor-file",
			multiple: false,
			excludeAcceptAllOption: false,
			types: [MARKDOWN_ACCEPT],
			startIn: startIn ?? "documents",
		});
		return handle ?? null;
	} catch (error) {
		if (isUserCancel(error)) {
			return null;
		}
		throw error;
	}
}

export async function pickSaveMarkdownFile(
	suggestedName?: string,
	startIn?: FileSystemHandle,
): Promise<FileSystemFileHandle | null> {
	const showSaveFilePicker = pickerWindow().showSaveFilePicker;
	if (!showSaveFilePicker) {
		return null;
	}
	try {
		return await showSaveFilePicker({
			id: "mdx-editor-save",
			suggestedName: ensureMarkdownExtension(suggestedName ?? "未命名.md"),
			excludeAcceptAllOption: false,
			types: [MARKDOWN_ACCEPT],
			startIn: startIn ?? "documents",
		});
	} catch (error) {
		if (isUserCancel(error)) {
			return null;
		}
		throw error;
	}
}

export async function readFileText(handle: FileSystemFileHandle): Promise<{
	text: string;
	lastModified: number;
	name: string;
}> {
	const file = await handle.getFile();
	return {
		text: await file.text(),
		lastModified: file.lastModified,
		name: file.name,
	};
}

export async function writeFileText(handle: FileSystemFileHandle, text: string): Promise<number> {
	const writable = await handle.createWritable();
	await writable.write(text);
	await writable.close();
	const file = await handle.getFile();
	return file.lastModified;
}

export function downloadTextFile(name: string, text: string): void {
	const blob = new Blob([text], { type: "text/markdown;charset=utf-8" });
	const url = URL.createObjectURL(blob);
	const anchor = document.createElement("a");
	anchor.href = url;
	anchor.download = ensureMarkdownExtension(name);
	anchor.click();
	URL.revokeObjectURL(url);
}

export function openMarkdownWithInput(): Promise<{
	name: string;
	text: string;
	lastModified: number;
} | null> {
	return new Promise((resolve) => {
		const input = document.createElement("input");
		input.type = "file";
		input.accept = ".md,.mdx,.markdown,text/markdown,text/plain";
		input.addEventListener("change", () => {
			const file = input.files?.[0];
			if (!file) {
				resolve(null);
				return;
			}
			void file.text().then((text) => {
				resolve({
					name: file.name,
					text,
					lastModified: file.lastModified,
				});
			});
		});
		input.addEventListener("cancel", () => {
			resolve(null);
		});
		input.click();
	});
}

export async function renameHandle(
	parent: FileSystemDirectoryHandle,
	handle: FileSystemHandle,
	newName: string,
): Promise<FileSystemHandle> {
	const movable = handle as PermissionHandle;
	if (typeof movable.move === "function") {
		await movable.move(newName);
		if (handle.kind === "directory") {
			return parent.getDirectoryHandle(newName);
		}
		return parent.getFileHandle(newName);
	}

	if (handle.kind !== "file") {
		throw new Error("当前浏览器不支持重命名文件夹，请在桌面版 Chrome 或 Edge 中使用");
	}

	const fileHandle = handle as FileSystemFileHandle;
	const file = await fileHandle.getFile();
	const next = await parent.getFileHandle(newName, { create: true });
	const writable = await next.createWritable();
	await writable.write(await file.arrayBuffer());
	await writable.close();
	await parent.removeEntry(handle.name);
	return next;
}

export async function isSameHandle(
	left: FileSystemHandle | null | undefined,
	right: FileSystemHandle | null | undefined,
): Promise<boolean> {
	if (!left || !right) {
		return false;
	}
	try {
		return await left.isSameEntry(right);
	} catch {
		return false;
	}
}
