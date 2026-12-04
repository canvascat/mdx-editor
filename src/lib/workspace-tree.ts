import { isMarkdownFileName } from "@/lib/file-system";

const SKIP_DIRECTORY_NAMES = new Set(["node_modules", "dist", "dist-ssr", "coverage", ".git"]);

export type TreeNode = {
	name: string;
	path: string;
	kind: "file" | "directory";
	handle: FileSystemFileHandle | FileSystemDirectoryHandle;
	parent: FileSystemDirectoryHandle;
	children?: TreeNode[];
};

function shouldSkip(name: string, kind: "file" | "directory"): boolean {
	if (name.startsWith(".")) {
		return true;
	}
	return kind === "directory" && SKIP_DIRECTORY_NAMES.has(name);
}

function compareNodes(a: TreeNode, b: TreeNode): number {
	if (a.kind !== b.kind) {
		return a.kind === "directory" ? -1 : 1;
	}
	return a.name.localeCompare(b.name, "zh-CN", { sensitivity: "base" });
}

async function readChildNodes(
	directory: FileSystemDirectoryHandle,
	prefix: string,
): Promise<TreeNode[]> {
	const nodes: TreeNode[] = [];
	for await (const [name, handle] of directory.entries()) {
		const kind = handle.kind;
		if (shouldSkip(name, kind)) {
			continue;
		}
		const path = prefix ? `${prefix}/${name}` : name;
		if (kind === "directory") {
			const directoryHandle = handle as FileSystemDirectoryHandle;
			nodes.push({
				name,
				path,
				kind,
				handle: directoryHandle,
				parent: directory,
				children: await readChildNodes(directoryHandle, path),
			});
			continue;
		}
		nodes.push({
			name,
			path,
			kind,
			handle: handle as FileSystemFileHandle,
			parent: directory,
		});
	}
	return nodes.sort(compareNodes);
}

export async function readDirectoryTree(root: FileSystemDirectoryHandle): Promise<TreeNode[]> {
	return readChildNodes(root, "");
}

export function findNode(nodes: TreeNode[], path: string): TreeNode | null {
	for (const node of nodes) {
		if (node.path === path) {
			return node;
		}
		if (node.children) {
			const found = findNode(node.children, path);
			if (found) {
				return found;
			}
		}
	}
	return null;
}

export async function getDirectoryByPath(
	root: FileSystemDirectoryHandle,
	path: string,
): Promise<FileSystemDirectoryHandle> {
	if (!path) {
		return root;
	}
	let current = root;
	for (const part of path.split("/").filter(Boolean)) {
		current = await current.getDirectoryHandle(part);
	}
	return current;
}

export async function getFileByPath(
	root: FileSystemDirectoryHandle,
	path: string,
): Promise<FileSystemFileHandle> {
	const parts = path.split("/").filter(Boolean);
	const fileName = parts.pop();
	if (!fileName) {
		throw new Error("无效的文件路径");
	}
	const directory = await getDirectoryByPath(root, parts.join("/"));
	return directory.getFileHandle(fileName);
}

export function joinRelativePath(fromFilePath: string, relativePath: string): string | null {
	const trimmed = relativePath.trim();
	if (!trimmed || trimmed.startsWith("/") || /^[a-zA-Z][a-zA-Z+.-]*:/.test(trimmed)) {
		return null;
	}
	const baseParts = fromFilePath.split("/").slice(0, -1);
	for (const segment of trimmed.split("/")) {
		if (!segment || segment === ".") {
			continue;
		}
		if (segment === "..") {
			if (baseParts.length === 0) {
				return null;
			}
			baseParts.pop();
			continue;
		}
		baseParts.push(segment);
	}
	return baseParts.join("/");
}

export async function uniqueName(
	directory: FileSystemDirectoryHandle,
	baseName: string,
): Promise<string> {
	const parts = baseName.split(".");
	const extension = parts.length > 1 ? `.${parts.pop()}` : "";
	const stem = parts.join(".") || "未命名";
	let candidate = `${stem}${extension}`;
	let index = 2;
	while (await entryExists(directory, candidate)) {
		candidate = `${stem}-${index}${extension}`;
		index += 1;
	}
	return candidate;
}

export async function entryExists(
	directory: FileSystemDirectoryHandle,
	name: string,
): Promise<boolean> {
	try {
		await directory.getFileHandle(name);
		return true;
	} catch {
		try {
			await directory.getDirectoryHandle(name);
			return true;
		} catch {
			return false;
		}
	}
}

export function firstMarkdownPath(nodes: TreeNode[]): string | null {
	for (const node of nodes) {
		if (node.kind === "file" && isMarkdownFileName(node.name)) {
			return node.path;
		}
		if (node.children) {
			const nested = firstMarkdownPath(node.children);
			if (nested) {
				return nested;
			}
		}
	}
	return null;
}
