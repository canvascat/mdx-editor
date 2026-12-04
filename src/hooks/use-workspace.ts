import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import {
	downloadTextFile,
	ensureMarkdownExtension,
	ensurePermission,
	errorMessage,
	hasDirectoryPicker,
	hasOpenFilePicker,
	hasSaveFilePicker,
	isMarkdownFileName,
	openMarkdownWithInput,
	pickDirectory,
	pickMarkdownFile,
	pickSaveMarkdownFile,
	queryPermission,
	readFileText,
	renameHandle,
	writeFileText,
} from "@/lib/file-system";
import { SAMPLE_DOCUMENT } from "@/lib/sample-document";
import {
	clearDirectoryHandle,
	loadDirectoryHandle,
	loadLastFilePath,
	saveDirectoryHandle,
	saveLastFilePath,
} from "@/lib/workspace-store";
import {
	entryExists,
	findNode,
	firstMarkdownPath,
	getFileByPath,
	readDirectoryTree,
	uniqueName,
	type TreeNode,
} from "@/lib/workspace-tree";

export type FileCapabilities = {
	directory: boolean;
	openFile: boolean;
	saveFile: boolean;
};

export type OpenDocument = {
	path: string;
	name: string;
	handle: FileSystemFileHandle | null;
	parent: FileSystemDirectoryHandle | null;
	lastModified: number | null;
};

export type ConfirmRequest = {
	title: string;
	description: string;
	confirmLabel: string;
	cancelLabel?: string;
	destructive?: boolean;
	resolve: (confirmed: boolean) => void;
};

export type NameRequest = {
	title: string;
	label: string;
	confirmLabel: string;
	initialValue: string;
	resolve: (name: string | null) => void;
};

function detectCapabilities(): FileCapabilities {
	if (typeof window === "undefined") {
		return { directory: false, openFile: false, saveFile: false };
	}
	return {
		directory: hasDirectoryPicker(),
		openFile: hasOpenFilePicker(),
		saveFile: hasSaveFilePicker(),
	};
}

function enqueue(lockRef: { current: Promise<void> }, work: () => Promise<void>): Promise<void> {
	const run = lockRef.current.then(work, work);
	lockRef.current = run.then(
		() => undefined,
		() => undefined,
	);
	return run;
}

export function useWorkspace() {
	const [capabilities] = useState(detectCapabilities);
	const [directoryHandle, setDirectoryHandle] = useState<FileSystemDirectoryHandle | null>(null);
	const [directoryName, setDirectoryName] = useState<string | null>(null);
	const [tree, setTree] = useState<TreeNode[]>([]);
	const [currentFile, setCurrentFile] = useState<OpenDocument | null>(null);
	const [source, setSourceState] = useState(SAMPLE_DOCUMENT);
	const [lastSaved, setLastSaved] = useState(SAMPLE_DOCUMENT);
	const [saving, setSaving] = useState(false);
	const [restorePending, setRestorePending] = useState(false);
	const [confirmRequest, setConfirmRequest] = useState<ConfirmRequest | null>(null);
	const [nameRequest, setNameRequest] = useState<NameRequest | null>(null);

	const sourceRef = useRef(source);
	const lastSavedRef = useRef(lastSaved);
	const currentFileRef = useRef(currentFile);
	const directoryHandleRef = useRef(directoryHandle);
	const treeRef = useRef(tree);
	const saveLockRef = useRef(Promise.resolve());
	const skipAutosaveRef = useRef(false);

	useEffect(() => {
		sourceRef.current = source;
		lastSavedRef.current = lastSaved;
		currentFileRef.current = currentFile;
		directoryHandleRef.current = directoryHandle;
		treeRef.current = tree;
	}, [currentFile, directoryHandle, lastSaved, source, tree]);

	const dirty = source !== lastSaved;

	const askConfirm = useCallback((request: Omit<ConfirmRequest, "resolve">) => {
		return new Promise<boolean>((resolve) => {
			setConfirmRequest({
				...request,
				resolve: (confirmed) => {
					setConfirmRequest(null);
					resolve(confirmed);
				},
			});
		});
	}, []);

	const askName = useCallback((request: Omit<NameRequest, "resolve">) => {
		return new Promise<string | null>((resolve) => {
			setNameRequest({
				...request,
				resolve: (name) => {
					setNameRequest(null);
					resolve(name);
				},
			});
		});
	}, []);

	const refreshTree = useCallback(async (root = directoryHandleRef.current) => {
		if (!root) {
			setTree([]);
			return [];
		}
		const nextTree = await readDirectoryTree(root);
		setTree(nextTree);
		return nextTree;
	}, []);

	const applyOpenedFile = useCallback((document: OpenDocument, text: string) => {
		skipAutosaveRef.current = true;
		setCurrentFile(document);
		setSourceState(text);
		setLastSaved(text);
		void saveLastFilePath(directoryHandleRef.current ? document.path : null);
	}, []);

	const loadFileHandle = useCallback(
		async (
			handle: FileSystemFileHandle,
			path: string,
			parent: FileSystemDirectoryHandle | null,
		) => {
			if (!(await ensurePermission(handle, "readwrite"))) {
				toast.error("没有读写这个文件的权限");
				return false;
			}
			const file = await readFileText(handle);
			applyOpenedFile(
				{
					path,
					name: handle.name,
					handle,
					parent,
					lastModified: file.lastModified,
				},
				file.text,
			);
			return true;
		},
		[applyOpenedFile],
	);

	const openPathInDirectory = useCallback(
		async (path: string, root = directoryHandleRef.current, nodes = treeRef.current) => {
			if (!root) {
				return false;
			}
			const node = findNode(nodes, path);
			const handle =
				node?.kind === "file"
					? (node.handle as FileSystemFileHandle)
					: await getFileByPath(root, path);
			const parent = node?.kind === "file" ? node.parent : null;
			return loadFileHandle(handle, path, parent);
		},
		[loadFileHandle],
	);

	const attachDirectory = useCallback(
		async (handle: FileSystemDirectoryHandle, options?: { requestPermission?: boolean }) => {
			const allowed = options?.requestPermission
				? await ensurePermission(handle, "readwrite")
				: (await queryPermission(handle, "readwrite")) === "granted";
			if (!allowed) {
				return false;
			}
			const nextTree = await refreshTree(handle);
			setDirectoryHandle(handle);
			setDirectoryName(handle.name);
			setRestorePending(false);
			await saveDirectoryHandle(handle);

			const lastPath = await loadLastFilePath();
			const target =
				lastPath && findNode(nextTree, lastPath)?.kind === "file" && isMarkdownFileName(lastPath)
					? lastPath
					: firstMarkdownPath(nextTree);
			if (target) {
				await openPathInDirectory(target, handle, nextTree);
			}
			return true;
		},
		[openPathInDirectory, refreshTree],
	);

	useEffect(() => {
		let cancelled = false;
		void (async () => {
			if (!hasDirectoryPicker()) {
				return;
			}
			try {
				const stored = await loadDirectoryHandle();
				if (!stored || cancelled) {
					return;
				}
				const permission = await queryPermission(stored, "readwrite");
				if (cancelled) {
					return;
				}
				if (permission === "granted") {
					await attachDirectory(stored);
					return;
				}
				setDirectoryName(stored.name);
				setRestorePending(true);
			} catch (error) {
				if (!cancelled) {
					const message = errorMessage(error, "无法恢复上次打开的文件夹");
					if (message) {
						toast.error(message);
					}
				}
			}
		})();
		return () => {
			cancelled = true;
		};
	}, [attachDirectory]);

	const saveCurrent = useCallback(async (options?: { silent?: boolean }) => {
		const document = currentFileRef.current;
		const text = sourceRef.current;
		if (!document?.handle) {
			return false;
		}
		if (text === lastSavedRef.current) {
			return true;
		}
		await enqueue(saveLockRef, async () => {
			setSaving(true);
			try {
				if (!(await ensurePermission(document.handle!, "readwrite"))) {
					throw new Error("没有写入这个文件的权限");
				}
				const lastModified = await writeFileText(document.handle!, text);
				setLastSaved(text);
				setCurrentFile((current) => (current ? { ...current, lastModified } : current));
				if (!options?.silent) {
					toast.success(`已保存 ${document.name}`);
				}
			} catch (error) {
				const message = errorMessage(error, "保存失败");
				if (message) {
					toast.error(message);
				}
				throw error;
			} finally {
				setSaving(false);
			}
		});
		return sourceRef.current === lastSavedRef.current;
	}, []);

	const confirmLeaveIfDirty = useCallback(async () => {
		if (sourceRef.current === lastSavedRef.current) {
			return true;
		}
		if (currentFileRef.current?.handle) {
			try {
				return await saveCurrent({ silent: true });
			} catch {
				return askConfirm({
					title: "保存失败",
					description: "当前内容没有成功写回文件。要丢弃这些修改并继续吗？",
					confirmLabel: "丢弃修改",
					cancelLabel: "取消",
					destructive: true,
				});
			}
		}
		return askConfirm({
			title: "有未保存的修改",
			description: "当前内容还没有保存到本地文件。要丢弃这些修改并继续吗？",
			confirmLabel: "丢弃修改",
			cancelLabel: "取消",
			destructive: true,
		});
	}, [askConfirm, saveCurrent]);

	useEffect(() => {
		if (skipAutosaveRef.current) {
			skipAutosaveRef.current = false;
			return;
		}
		if (!dirty || !currentFile?.handle) {
			return;
		}
		const timer = window.setTimeout(() => {
			void saveCurrent({ silent: true }).catch(() => undefined);
		}, 800);
		return () => {
			window.clearTimeout(timer);
		};
	}, [currentFile?.handle, dirty, saveCurrent, source]);

	useEffect(() => {
		const onBeforeUnload = (event: BeforeUnloadEvent) => {
			if (sourceRef.current !== lastSavedRef.current) {
				event.preventDefault();
				event.returnValue = "";
			}
		};
		window.addEventListener("beforeunload", onBeforeUnload);
		return () => {
			window.removeEventListener("beforeunload", onBeforeUnload);
		};
	}, []);

	useEffect(() => {
		const onFocus = () => {
			const root = directoryHandleRef.current;
			if (!root) {
				return;
			}
			void (async () => {
				try {
					const nextTree = await refreshTree(root);
					const document = currentFileRef.current;
					if (!document?.handle) {
						return;
					}
					try {
						const file = await document.handle.getFile();
						if (document.lastModified && file.lastModified !== document.lastModified) {
							if (sourceRef.current === lastSavedRef.current) {
								const text = await file.text();
								applyOpenedFile({ ...document, lastModified: file.lastModified }, text);
								toast("文件已在外部更新，编辑器已同步");
							} else {
								toast.warning("文件已在外部被修改，编辑器里还有未保存的内容");
							}
						}
					} catch {
						toast.error(`${document.name} 已不存在，或无法再读取`);
						const fallback = firstMarkdownPath(nextTree);
						if (fallback) {
							await openPathInDirectory(fallback, root, nextTree);
						} else {
							applyOpenedFile(
								{
									path: "未命名.md",
									name: "未命名.md",
									handle: null,
									parent: root,
									lastModified: null,
								},
								SAMPLE_DOCUMENT,
							);
						}
					}
				} catch (error) {
					const message = errorMessage(error, "刷新文件夹失败");
					if (message) {
						toast.error(message);
					}
				}
			})();
		};
		const onVisibility = () => {
			if (document.visibilityState === "visible") {
				onFocus();
			}
		};
		window.addEventListener("focus", onFocus);
		document.addEventListener("visibilitychange", onVisibility);
		return () => {
			window.removeEventListener("focus", onFocus);
			document.removeEventListener("visibilitychange", onVisibility);
		};
	}, [applyOpenedFile, openPathInDirectory, refreshTree]);

	const openFolder = useCallback(async () => {
		if (!(await confirmLeaveIfDirty())) {
			return;
		}
		try {
			const handle = await pickDirectory(directoryHandleRef.current ?? undefined);
			if (!handle) {
				return;
			}
			const attached = await attachDirectory(handle, { requestPermission: true });
			if (!attached) {
				toast.error("没有打开这个文件夹的权限");
			}
		} catch (error) {
			const message = errorMessage(error, "无法打开文件夹");
			if (message) {
				toast.error(message);
			}
		}
	}, [attachDirectory, confirmLeaveIfDirty]);

	const restoreFolder = useCallback(async () => {
		if (!(await confirmLeaveIfDirty())) {
			return;
		}
		try {
			const stored = await loadDirectoryHandle();
			if (!stored) {
				setRestorePending(false);
				toast.error("没有找到上次打开的文件夹");
				return;
			}
			const attached = await attachDirectory(stored, { requestPermission: true });
			if (!attached) {
				toast.error("没有恢复这个文件夹的权限");
			}
		} catch (error) {
			const message = errorMessage(error, "无法恢复文件夹");
			if (message) {
				toast.error(message);
			}
		}
	}, [attachDirectory, confirmLeaveIfDirty]);

	const closeFolder = useCallback(async () => {
		if (!(await confirmLeaveIfDirty())) {
			return;
		}
		setDirectoryHandle(null);
		setDirectoryName(null);
		setTree([]);
		setRestorePending(false);
		skipAutosaveRef.current = true;
		setCurrentFile(null);
		setSourceState(SAMPLE_DOCUMENT);
		setLastSaved(SAMPLE_DOCUMENT);
		await clearDirectoryHandle();
		await saveLastFilePath(null);
	}, [confirmLeaveIfDirty]);

	const openTreeFile = useCallback(
		async (node: TreeNode) => {
			if (node.kind !== "file") {
				return;
			}
			if (!isMarkdownFileName(node.name)) {
				toast("这类文件不会在编辑器里打开");
				return;
			}
			if (!(await confirmLeaveIfDirty())) {
				return;
			}
			await loadFileHandle(node.handle as FileSystemFileHandle, node.path, node.parent);
		},
		[confirmLeaveIfDirty, loadFileHandle],
	);

	const openFile = useCallback(async () => {
		if (!(await confirmLeaveIfDirty())) {
			return;
		}
		try {
			if (capabilities.openFile) {
				const handle = await pickMarkdownFile(directoryHandleRef.current ?? undefined);
				if (!handle) {
					return;
				}
				await loadFileHandle(handle, handle.name, null);
				return;
			}
			const file = await openMarkdownWithInput();
			if (!file) {
				return;
			}
			applyOpenedFile(
				{
					path: file.name,
					name: file.name,
					handle: null,
					parent: null,
					lastModified: file.lastModified,
				},
				file.text,
			);
		} catch (error) {
			const message = errorMessage(error, "无法打开文件");
			if (message) {
				toast.error(message);
			}
		}
	}, [applyOpenedFile, capabilities.openFile, confirmLeaveIfDirty, loadFileHandle]);

	const saveAs = useCallback(async () => {
		const suggestedName = currentFileRef.current?.name ?? "未命名.md";
		const text = sourceRef.current;
		try {
			if (capabilities.saveFile) {
				const handle = await pickSaveMarkdownFile(
					suggestedName,
					directoryHandleRef.current ?? undefined,
				);
				if (!handle) {
					return;
				}
				if (!(await ensurePermission(handle, "readwrite"))) {
					toast.error("没有写入这个文件的权限");
					return;
				}
				const lastModified = await writeFileText(handle, text);
				applyOpenedFile(
					{
						path: handle.name,
						name: handle.name,
						handle,
						parent: null,
						lastModified,
					},
					text,
				);
				toast.success(`已保存 ${handle.name}`);
				if (directoryHandleRef.current) {
					await refreshTree();
				}
				return;
			}
			downloadTextFile(suggestedName, text);
			setLastSaved(text);
			toast.success(`已下载 ${ensureMarkdownExtension(suggestedName)}`);
		} catch (error) {
			const message = errorMessage(error, "保存失败");
			if (message) {
				toast.error(message);
			}
		}
	}, [applyOpenedFile, capabilities.saveFile, refreshTree]);

	const save = useCallback(async () => {
		if (currentFileRef.current?.handle) {
			await saveCurrent().catch(() => undefined);
			return;
		}
		const root = directoryHandleRef.current;
		if (root) {
			const name = ensureMarkdownExtension(
				(await askName({
					title: "保存到文件夹",
					label: "文件名",
					confirmLabel: "保存",
					initialValue: currentFileRef.current?.name ?? "未命名.md",
				})) ?? "",
			);
			if (!name || name === ".md") {
				return;
			}
			try {
				if (await entryExists(root, name)) {
					const overwrite = await askConfirm({
						title: "文件已存在",
						description: `${name} 已经在这个文件夹里。要覆盖它吗？`,
						confirmLabel: "覆盖",
						destructive: true,
					});
					if (!overwrite) {
						return;
					}
				}
				const handle = await root.getFileHandle(name, { create: true });
				const lastModified = await writeFileText(handle, sourceRef.current);
				applyOpenedFile(
					{
						path: name,
						name,
						handle,
						parent: root,
						lastModified,
					},
					sourceRef.current,
				);
				await refreshTree(root);
				toast.success(`已保存 ${name}`);
			} catch (error) {
				const message = errorMessage(error, "保存失败");
				if (message) {
					toast.error(message);
				}
			}
			return;
		}
		await saveAs();
	}, [applyOpenedFile, askConfirm, askName, refreshTree, saveAs, saveCurrent]);

	const createFile = useCallback(
		async (parent: FileSystemDirectoryHandle, parentPath: string) => {
			const rawName = await askName({
				title: "新建文件",
				label: "文件名",
				confirmLabel: "创建",
				initialValue: await uniqueName(parent, "未命名.md"),
			});
			if (!rawName) {
				return;
			}
			const name = ensureMarkdownExtension(rawName);
			try {
				if (await entryExists(parent, name)) {
					toast.error(`${name} 已存在`);
					return;
				}
				if (!(await confirmLeaveIfDirty())) {
					return;
				}
				const handle = await parent.getFileHandle(name, { create: true });
				const lastModified = await writeFileText(
					handle,
					`# ${name.replace(/\.mdx?$|\.markdown$/i, "")}\n`,
				);
				const path = parentPath ? `${parentPath}/${name}` : name;
				const root = directoryHandleRef.current;
				if (root) {
					await refreshTree(root);
				}
				applyOpenedFile(
					{
						path,
						name,
						handle,
						parent,
						lastModified,
					},
					`# ${name.replace(/\.mdx?$|\.markdown$/i, "")}\n`,
				);
			} catch (error) {
				const message = errorMessage(error, "无法创建文件");
				if (message) {
					toast.error(message);
				}
			}
		},
		[applyOpenedFile, askName, confirmLeaveIfDirty, refreshTree],
	);

	const createFolder = useCallback(
		async (parent: FileSystemDirectoryHandle, parentPath: string) => {
			const rawName = await askName({
				title: "新建文件夹",
				label: "文件夹名",
				confirmLabel: "创建",
				initialValue: await uniqueName(parent, "新建文件夹"),
			});
			const name = rawName?.trim();
			if (!name) {
				return;
			}
			try {
				if (await entryExists(parent, name)) {
					toast.error(`${name} 已存在`);
					return;
				}
				await parent.getDirectoryHandle(name, { create: true });
				const root = directoryHandleRef.current;
				if (root) {
					await refreshTree(root);
				}
				toast.success(`已创建 ${parentPath ? `${parentPath}/${name}` : name}`);
			} catch (error) {
				const message = errorMessage(error, "无法创建文件夹");
				if (message) {
					toast.error(message);
				}
			}
		},
		[askName, refreshTree],
	);

	const renameNode = useCallback(
		async (node: TreeNode) => {
			const rawName = await askName({
				title: node.kind === "directory" ? "重命名文件夹" : "重命名文件",
				label: "新名称",
				confirmLabel: "重命名",
				initialValue: node.name,
			});
			if (!rawName) {
				return;
			}
			const name = node.kind === "file" ? ensureMarkdownExtension(rawName) : rawName.trim();
			if (!name || name === node.name) {
				return;
			}
			try {
				if (await entryExists(node.parent, name)) {
					toast.error(`${name} 已存在`);
					return;
				}
				const nextHandle = await renameHandle(node.parent, node.handle, name);
				const parentPath = node.path.includes("/")
					? node.path.slice(0, node.path.lastIndexOf("/"))
					: "";
				const nextPath = parentPath ? `${parentPath}/${name}` : name;
				const root = directoryHandleRef.current;
				if (root) {
					await refreshTree(root);
				}
				const document = currentFileRef.current;
				if (
					document &&
					(document.path === node.path || document.path.startsWith(`${node.path}/`))
				) {
					const suffix = document.path.slice(node.path.length);
					setCurrentFile({
						...document,
						name: suffix ? document.name : name,
						path: `${nextPath}${suffix}`,
						handle: suffix ? document.handle : (nextHandle as FileSystemFileHandle),
						parent: suffix ? document.parent : node.parent,
					});
					await saveLastFilePath(`${nextPath}${suffix}`);
				}
				toast.success(`已重命名为 ${name}`);
			} catch (error) {
				const message = errorMessage(error, "重命名失败");
				if (message) {
					toast.error(message);
				}
			}
		},
		[askName, refreshTree],
	);

	const deleteNode = useCallback(
		async (node: TreeNode) => {
			const confirmed = await askConfirm({
				title: node.kind === "directory" ? "删除文件夹" : "删除文件",
				description:
					node.kind === "directory"
						? `确定删除「${node.name}」以及其中的全部内容吗？这个操作不能撤销。`
						: `确定删除「${node.name}」吗？这个操作不能撤销。`,
				confirmLabel: "删除",
				destructive: true,
			});
			if (!confirmed) {
				return;
			}
			try {
				await node.parent.removeEntry(node.name, { recursive: node.kind === "directory" });
				const root = directoryHandleRef.current;
				const nextTree = root ? await refreshTree(root) : [];
				const document = currentFileRef.current;
				if (
					document &&
					(document.path === node.path || document.path.startsWith(`${node.path}/`))
				) {
					const fallback = firstMarkdownPath(nextTree);
					if (fallback && root) {
						await openPathInDirectory(fallback, root, nextTree);
					} else {
						skipAutosaveRef.current = true;
						setCurrentFile(null);
						setSourceState(SAMPLE_DOCUMENT);
						setLastSaved(SAMPLE_DOCUMENT);
						await saveLastFilePath(null);
					}
				}
				toast.success(`已删除 ${node.name}`);
			} catch (error) {
				const message = errorMessage(error, "删除失败");
				if (message) {
					toast.error(message);
				}
			}
		},
		[askConfirm, openPathInDirectory, refreshTree],
	);

	const setSource = useCallback((value: string) => {
		setSourceState(value);
	}, []);

	useEffect(() => {
		const onKeyDown = (event: KeyboardEvent) => {
			if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "s") {
				event.preventDefault();
				void save();
			}
		};
		window.addEventListener("keydown", onKeyDown, true);
		return () => {
			window.removeEventListener("keydown", onKeyDown, true);
		};
	}, [save]);

	return {
		capabilities,
		directoryHandle,
		directoryName,
		tree,
		currentFile,
		source,
		setSource,
		dirty,
		saving,
		restorePending,
		confirmRequest,
		nameRequest,
		openFolder,
		restoreFolder,
		closeFolder,
		openFile,
		openTreeFile,
		save,
		saveAs,
		createFile,
		createFolder,
		renameNode,
		deleteNode,
	};
}

export type Workspace = ReturnType<typeof useWorkspace>;
