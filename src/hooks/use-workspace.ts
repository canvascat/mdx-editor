import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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
	isSameHandle,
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
import { loadWorkspaces, saveWorkspaces, type StoredLastFile } from "@/lib/workspace-store";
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

export type WorkspaceKind = "directory" | "file";

export type WorkspaceEntry = {
	id: string;
	kind: WorkspaceKind;
	name: string;
	handle: FileSystemDirectoryHandle | FileSystemFileHandle | null;
	restorePending: boolean;
};

export type OpenDocument = {
	path: string;
	name: string;
	handle: FileSystemFileHandle | null;
	parent: FileSystemDirectoryHandle | null;
	lastModified: number | null;
	workspaceId: string | null;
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

function createWorkspaceId(): string {
	return crypto.randomUUID();
}

const EMPTY_TREE: TreeNode[] = [];

async function findEntryByHandle(
	entries: WorkspaceEntry[],
	handle: FileSystemHandle,
): Promise<WorkspaceEntry | undefined> {
	for (const entry of entries) {
		if (entry.handle && (await isSameHandle(entry.handle, handle))) {
			return entry;
		}
	}
	return undefined;
}

export function useWorkspace() {
	const [capabilities] = useState(detectCapabilities);
	const [workspaces, setWorkspaces] = useState<WorkspaceEntry[]>([]);
	const [treesById, setTreesById] = useState<Record<string, TreeNode[]>>({});
	const [activeWorkspaceId, setActiveWorkspaceId] = useState<string | null>(null);
	const [currentFile, setCurrentFile] = useState<OpenDocument | null>(null);
	const [source, setSourceState] = useState(SAMPLE_DOCUMENT);
	const [lastSaved, setLastSaved] = useState(SAMPLE_DOCUMENT);
	const [saving, setSaving] = useState(false);
	const [confirmRequest, setConfirmRequest] = useState<ConfirmRequest | null>(null);
	const [nameRequest, setNameRequest] = useState<NameRequest | null>(null);

	const sourceRef = useRef(source);
	const lastSavedRef = useRef(lastSaved);
	const currentFileRef = useRef(currentFile);
	const workspacesRef = useRef(workspaces);
	const treesByIdRef = useRef(treesById);
	const activeWorkspaceIdRef = useRef(activeWorkspaceId);
	const directoryHandleRef = useRef<FileSystemDirectoryHandle | null>(null);
	const treeRef = useRef<TreeNode[]>([]);
	const saveLockRef = useRef(Promise.resolve());
	const skipAutosaveRef = useRef(false);

	const activeWorkspace = useMemo(
		() => workspaces.find((entry) => entry.id === activeWorkspaceId) ?? null,
		[activeWorkspaceId, workspaces],
	);
	const directoryHandle =
		activeWorkspace?.kind === "directory"
			? (activeWorkspace.handle as FileSystemDirectoryHandle | null)
			: null;
	const directoryName = activeWorkspace?.kind === "directory" ? activeWorkspace.name : null;
	const tree = activeWorkspaceId ? (treesById[activeWorkspaceId] ?? EMPTY_TREE) : EMPTY_TREE;
	const restorePending = workspaces.some((entry) => entry.restorePending);
	const dirty = source !== lastSaved;

	useEffect(() => {
		sourceRef.current = source;
		lastSavedRef.current = lastSaved;
		currentFileRef.current = currentFile;
		workspacesRef.current = workspaces;
		treesByIdRef.current = treesById;
		activeWorkspaceIdRef.current = activeWorkspaceId;
		directoryHandleRef.current = directoryHandle;
		treeRef.current = tree;
	}, [
		activeWorkspaceId,
		currentFile,
		directoryHandle,
		lastSaved,
		source,
		tree,
		treesById,
		workspaces,
	]);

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

	const persistState = useCallback(
		async (entries = workspacesRef.current, document = currentFileRef.current) => {
			const lastFile: StoredLastFile | null =
				document?.workspaceId && document.path
					? { workspaceId: document.workspaceId, path: document.path }
					: null;
			await saveWorkspaces({
				entries: entries
					.filter((entry) => entry.handle)
					.map((entry) => ({
						id: entry.id,
						kind: entry.kind,
						name: entry.name,
						handle: entry.handle as FileSystemHandle,
					})),
				lastFile,
			});
		},
		[],
	);

	const refreshWorkspaceTree = useCallback(async (workspaceId: string) => {
		const entry = workspacesRef.current.find((item) => item.id === workspaceId);
		if (!entry || entry.kind !== "directory" || !entry.handle || entry.restorePending) {
			return [];
		}
		const nextTree = await readDirectoryTree(entry.handle as FileSystemDirectoryHandle);
		setTreesById((current) => ({ ...current, [workspaceId]: nextTree }));
		return nextTree;
	}, []);

	const applyOpenedFile = useCallback(
		(document: OpenDocument, text: string) => {
			skipAutosaveRef.current = true;
			setCurrentFile(document);
			setSourceState(text);
			setLastSaved(text);
			if (document.workspaceId) {
				setActiveWorkspaceId(document.workspaceId);
			}
			void persistState(workspacesRef.current, document);
		},
		[persistState],
	);

	const loadFileHandle = useCallback(
		async (
			handle: FileSystemFileHandle,
			path: string,
			parent: FileSystemDirectoryHandle | null,
			workspaceId: string | null,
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
					workspaceId,
				},
				file.text,
			);
			return true;
		},
		[applyOpenedFile],
	);

	const openPathInDirectory = useCallback(
		async (
			path: string,
			workspaceId: string,
			root?: FileSystemDirectoryHandle,
			nodes?: TreeNode[],
		) => {
			const entry = workspacesRef.current.find((item) => item.id === workspaceId);
			const directory =
				root ??
				(entry?.kind === "directory" ? (entry.handle as FileSystemDirectoryHandle | null) : null);
			if (!directory) {
				return false;
			}
			const treeNodes = nodes ?? treesByIdRef.current[workspaceId] ?? [];
			const node = findNode(treeNodes, path);
			const handle =
				node?.kind === "file"
					? (node.handle as FileSystemFileHandle)
					: await getFileByPath(directory, path);
			const parent = node?.kind === "file" ? node.parent : null;
			return loadFileHandle(handle, path, parent, workspaceId);
		},
		[loadFileHandle],
	);

	const upsertWorkspace = useCallback(
		async (entry: WorkspaceEntry, nextTree?: TreeNode[]) => {
			const existing = workspacesRef.current.find((item) => item.id === entry.id);
			const nextEntries = existing
				? workspacesRef.current.map((item) => (item.id === entry.id ? entry : item))
				: [...workspacesRef.current, entry];
			setWorkspaces(nextEntries);
			if (nextTree) {
				setTreesById((current) => ({ ...current, [entry.id]: nextTree }));
			}
			workspacesRef.current = nextEntries;
			await persistState(nextEntries, currentFileRef.current);
			return nextEntries;
		},
		[persistState],
	);

	const attachDirectory = useCallback(
		async (
			handle: FileSystemDirectoryHandle,
			options?: { requestPermission?: boolean; id?: string; openDocument?: boolean },
		) => {
			const allowed = options?.requestPermission
				? await ensurePermission(handle, "readwrite")
				: (await queryPermission(handle, "readwrite")) === "granted";
			if (!allowed) {
				return null;
			}
			const existing = await findEntryByHandle(workspacesRef.current, handle);
			const id = existing?.id ?? options?.id ?? createWorkspaceId();
			const nextTree = await readDirectoryTree(handle);
			const entry: WorkspaceEntry = {
				id,
				kind: "directory",
				name: handle.name,
				handle,
				restorePending: false,
			};
			await upsertWorkspace(entry, nextTree);
			setActiveWorkspaceId(id);

			if (options?.openDocument === false) {
				return id;
			}
			const current = currentFileRef.current;
			if (current?.workspaceId === id && current.path && findNode(nextTree, current.path)) {
				return id;
			}
			const lastPath = current?.workspaceId === id ? current.path : null;
			const target =
				lastPath && findNode(nextTree, lastPath)?.kind === "file" && isMarkdownFileName(lastPath)
					? lastPath
					: firstMarkdownPath(nextTree);
			if (target) {
				await openPathInDirectory(target, id, handle, nextTree);
			}
			return id;
		},
		[openPathInDirectory, upsertWorkspace],
	);

	useEffect(() => {
		let cancelled = false;
		void (async () => {
			try {
				const stored = await loadWorkspaces();
				if (!stored || cancelled) {
					return;
				}
				const nextEntries: WorkspaceEntry[] = [];
				const nextTrees: Record<string, TreeNode[]> = {};
				for (const item of stored.entries) {
					if (cancelled) {
						return;
					}
					const permission = await queryPermission(item.handle, "readwrite");
					const restorePending = permission !== "granted";
					nextEntries.push({
						id: item.id,
						kind: item.kind,
						name: item.name || item.handle.name,
						handle:
							item.kind === "directory"
								? (item.handle as FileSystemDirectoryHandle)
								: (item.handle as FileSystemFileHandle),
						restorePending,
					});
					if (!restorePending && item.kind === "directory") {
						try {
							nextTrees[item.id] = await readDirectoryTree(
								item.handle as FileSystemDirectoryHandle,
							);
						} catch {
							nextEntries[nextEntries.length - 1] = {
								...nextEntries[nextEntries.length - 1],
								restorePending: true,
							};
						}
					}
				}
				if (cancelled) {
					return;
				}
				setWorkspaces(nextEntries);
				setTreesById(nextTrees);
				workspacesRef.current = nextEntries;
				treesByIdRef.current = nextTrees;

				const lastFile = stored.lastFile;
				if (!lastFile) {
					return;
				}
				const entry = nextEntries.find((item) => item.id === lastFile.workspaceId);
				if (!entry || entry.restorePending || !entry.handle) {
					return;
				}
				setActiveWorkspaceId(entry.id);
				if (entry.kind === "directory") {
					await openPathInDirectory(
						lastFile.path,
						entry.id,
						entry.handle as FileSystemDirectoryHandle,
						nextTrees[entry.id] ?? [],
					);
					return;
				}
				await loadFileHandle(
					entry.handle as FileSystemFileHandle,
					lastFile.path || entry.name,
					null,
					entry.id,
				);
			} catch (error) {
				if (!cancelled) {
					const message = errorMessage(error, "无法恢复上次打开的工作区");
					if (message) {
						toast.error(message);
					}
				}
			}
		})();
		return () => {
			cancelled = true;
		};
	}, [loadFileHandle, openPathInDirectory]);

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
			void (async () => {
				for (const entry of workspacesRef.current) {
					if (entry.kind !== "directory" || !entry.handle || entry.restorePending) {
						continue;
					}
					try {
						await refreshWorkspaceTree(entry.id);
					} catch (error) {
						const message = errorMessage(error, "刷新文件夹失败");
						if (message) {
							toast.error(message);
						}
					}
				}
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
					const workspaceId = document.workspaceId;
					const nextTree = workspaceId ? (treesByIdRef.current[workspaceId] ?? []) : [];
					const fallback = firstMarkdownPath(nextTree);
					const entry = workspacesRef.current.find((item) => item.id === workspaceId);
					if (fallback && entry?.kind === "directory" && entry.handle) {
						await openPathInDirectory(
							fallback,
							entry.id,
							entry.handle as FileSystemDirectoryHandle,
							nextTree,
						);
					} else {
						applyOpenedFile(
							{
								path: "未命名.md",
								name: "未命名.md",
								handle: null,
								parent:
									entry?.kind === "directory" ? (entry.handle as FileSystemDirectoryHandle) : null,
								lastModified: null,
								workspaceId: workspaceId,
							},
							SAMPLE_DOCUMENT,
						);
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
	}, [applyOpenedFile, openPathInDirectory, refreshWorkspaceTree]);

	const openFolder = useCallback(async () => {
		try {
			const startIn =
				directoryHandleRef.current ??
				(workspacesRef.current.find((entry) => entry.kind === "directory" && entry.handle)
					?.handle as FileSystemDirectoryHandle | undefined);
			const handle = await pickDirectory(startIn);
			if (!handle) {
				return;
			}
			const existing = await findEntryByHandle(workspacesRef.current, handle);
			if (existing) {
				if (existing.restorePending) {
					if (!(await confirmLeaveIfDirty())) {
						return;
					}
					const attached = await attachDirectory(handle, {
						requestPermission: true,
						id: existing.id,
					});
					if (!attached) {
						toast.error("没有打开这个文件夹的权限");
					}
					return;
				}
				setActiveWorkspaceId(existing.id);
				return;
			}
			if (!(await confirmLeaveIfDirty())) {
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

	const restoreWorkspace = useCallback(
		async (id: string) => {
			const entry = workspacesRef.current.find((item) => item.id === id);
			if (!entry?.handle) {
				toast.error("没有找到这个工作区");
				return;
			}
			if (!(await confirmLeaveIfDirty())) {
				return;
			}
			try {
				if (entry.kind === "directory") {
					const attached = await attachDirectory(entry.handle as FileSystemDirectoryHandle, {
						requestPermission: true,
						id: entry.id,
					});
					if (!attached) {
						toast.error("没有恢复这个文件夹的权限");
					}
					return;
				}
				const allowed = await ensurePermission(entry.handle, "readwrite");
				if (!allowed) {
					toast.error("没有恢复这个文件的权限");
					return;
				}
				await upsertWorkspace({ ...entry, restorePending: false, name: entry.handle.name });
				await loadFileHandle(entry.handle as FileSystemFileHandle, entry.name, null, entry.id);
			} catch (error) {
				const message = errorMessage(error, "无法恢复工作区");
				if (message) {
					toast.error(message);
				}
			}
		},
		[attachDirectory, confirmLeaveIfDirty, loadFileHandle, upsertWorkspace],
	);

	const restoreFolder = useCallback(async () => {
		const pending = workspacesRef.current.find(
			(entry) => entry.restorePending && entry.kind === "directory",
		);
		if (!pending) {
			toast.error("没有找到上次打开的文件夹");
			return;
		}
		await restoreWorkspace(pending.id);
	}, [restoreWorkspace]);

	const clearCurrentDocument = useCallback(() => {
		skipAutosaveRef.current = true;
		setCurrentFile(null);
		setSourceState(SAMPLE_DOCUMENT);
		setLastSaved(SAMPLE_DOCUMENT);
	}, []);

	const removeWorkspace = useCallback(
		async (id: string) => {
			const entry = workspacesRef.current.find((item) => item.id === id);
			if (!entry) {
				return;
			}
			const document = currentFileRef.current;
			const isCurrent = document?.workspaceId === id;
			if (isCurrent && !(await confirmLeaveIfDirty())) {
				return;
			}
			const nextEntries = workspacesRef.current.filter((item) => item.id !== id);
			setWorkspaces(nextEntries);
			setTreesById((current) => {
				const next = { ...current };
				delete next[id];
				return next;
			});
			workspacesRef.current = nextEntries;
			if (activeWorkspaceIdRef.current === id) {
				setActiveWorkspaceId(nextEntries[0]?.id ?? null);
			}
			if (isCurrent) {
				const next = nextEntries.find((item) => !item.restorePending && item.handle);
				if (next?.kind === "directory") {
					const nextTree = treesByIdRef.current[next.id] ?? (await refreshWorkspaceTree(next.id));
					const fallback = firstMarkdownPath(nextTree);
					if (fallback) {
						await openPathInDirectory(
							fallback,
							next.id,
							next.handle as FileSystemDirectoryHandle,
							nextTree,
						);
					} else {
						clearCurrentDocument();
						await persistState(nextEntries, null);
					}
				} else if (next?.kind === "file" && next.handle) {
					await loadFileHandle(next.handle as FileSystemFileHandle, next.name, null, next.id);
				} else {
					clearCurrentDocument();
					await persistState(nextEntries, null);
				}
				return;
			}
			await persistState(nextEntries, document);
		},
		[
			clearCurrentDocument,
			confirmLeaveIfDirty,
			loadFileHandle,
			openPathInDirectory,
			persistState,
			refreshWorkspaceTree,
		],
	);

	const closeFolder = useCallback(async () => {
		const id = activeWorkspaceIdRef.current;
		if (!id) {
			return;
		}
		await removeWorkspace(id);
	}, [removeWorkspace]);

	const activateWorkspace = useCallback(
		async (id: string) => {
			const entry = workspacesRef.current.find((item) => item.id === id);
			if (!entry) {
				return;
			}
			if (entry.restorePending) {
				await restoreWorkspace(id);
				return;
			}
			if (entry.kind === "file") {
				if (currentFileRef.current?.workspaceId === id) {
					setActiveWorkspaceId(id);
					return;
				}
				if (!entry.handle) {
					setActiveWorkspaceId(id);
					return;
				}
				if (!(await confirmLeaveIfDirty())) {
					return;
				}
				await loadFileHandle(entry.handle as FileSystemFileHandle, entry.name, null, entry.id);
				return;
			}
			setActiveWorkspaceId(id);
		},
		[confirmLeaveIfDirty, loadFileHandle, restoreWorkspace],
	);

	const openTreeFile = useCallback(
		async (node: TreeNode, workspaceId = activeWorkspaceIdRef.current) => {
			if (node.kind !== "file") {
				return;
			}
			if (!isMarkdownFileName(node.name)) {
				toast("这类文件不会在编辑器里打开");
				return;
			}
			if (
				currentFileRef.current?.path === node.path &&
				currentFileRef.current.workspaceId === workspaceId
			) {
				return;
			}
			if (!(await confirmLeaveIfDirty())) {
				return;
			}
			await loadFileHandle(
				node.handle as FileSystemFileHandle,
				node.path,
				node.parent,
				workspaceId,
			);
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
				const existing = await findEntryByHandle(workspacesRef.current, handle);
				if (existing) {
					if (existing.restorePending) {
						await restoreWorkspace(existing.id);
						return;
					}
					if (existing.kind === "file") {
						await loadFileHandle(handle, existing.name, null, existing.id);
						return;
					}
				}
				const id = existing?.kind === "file" ? existing.id : createWorkspaceId();
				await upsertWorkspace({
					id,
					kind: "file",
					name: handle.name,
					handle,
					restorePending: false,
				});
				await loadFileHandle(handle, handle.name, null, id);
				return;
			}
			const file = await openMarkdownWithInput();
			if (!file) {
				return;
			}
			const id = createWorkspaceId();
			await upsertWorkspace({
				id,
				kind: "file",
				name: file.name,
				handle: null,
				restorePending: false,
			});
			applyOpenedFile(
				{
					path: file.name,
					name: file.name,
					handle: null,
					parent: null,
					lastModified: file.lastModified,
					workspaceId: id,
				},
				file.text,
			);
		} catch (error) {
			const message = errorMessage(error, "无法打开文件");
			if (message) {
				toast.error(message);
			}
		}
	}, [
		applyOpenedFile,
		capabilities.openFile,
		confirmLeaveIfDirty,
		loadFileHandle,
		restoreWorkspace,
		upsertWorkspace,
	]);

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
				const existing = await findEntryByHandle(workspacesRef.current, handle);
				const workspaceId =
					existing?.id ?? currentFileRef.current?.workspaceId ?? createWorkspaceId();
				if (!existing) {
					await upsertWorkspace({
						id: workspaceId,
						kind: "file",
						name: handle.name,
						handle,
						restorePending: false,
					});
				}
				applyOpenedFile(
					{
						path: handle.name,
						name: handle.name,
						handle,
						parent: null,
						lastModified,
						workspaceId,
					},
					text,
				);
				toast.success(`已保存 ${handle.name}`);
				if (existing?.kind === "directory") {
					await refreshWorkspaceTree(existing.id);
				} else if (directoryHandleRef.current && activeWorkspaceIdRef.current) {
					await refreshWorkspaceTree(activeWorkspaceIdRef.current);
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
	}, [applyOpenedFile, capabilities.saveFile, refreshWorkspaceTree, upsertWorkspace]);

	const save = useCallback(async () => {
		if (currentFileRef.current?.handle) {
			await saveCurrent().catch(() => undefined);
			return;
		}
		const root = directoryHandleRef.current;
		const workspaceId = activeWorkspaceIdRef.current;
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
						workspaceId,
					},
					sourceRef.current,
				);
				if (workspaceId) {
					await refreshWorkspaceTree(workspaceId);
				}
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
	}, [applyOpenedFile, askConfirm, askName, refreshWorkspaceTree, saveAs, saveCurrent]);

	const createFile = useCallback(
		async (parent: FileSystemDirectoryHandle, parentPath: string, workspaceId?: string) => {
			const id = workspaceId ?? activeWorkspaceIdRef.current;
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
				const text = `# ${name.replace(/\.mdx?$|\.markdown$/i, "")}\n`;
				const lastModified = await writeFileText(handle, text);
				const path = parentPath ? `${parentPath}/${name}` : name;
				if (id) {
					await refreshWorkspaceTree(id);
				}
				applyOpenedFile(
					{
						path,
						name,
						handle,
						parent,
						lastModified,
						workspaceId: id,
					},
					text,
				);
			} catch (error) {
				const message = errorMessage(error, "无法创建文件");
				if (message) {
					toast.error(message);
				}
			}
		},
		[applyOpenedFile, askName, confirmLeaveIfDirty, refreshWorkspaceTree],
	);

	const createFolder = useCallback(
		async (parent: FileSystemDirectoryHandle, parentPath: string, workspaceId?: string) => {
			const id = workspaceId ?? activeWorkspaceIdRef.current;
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
				if (id) {
					await refreshWorkspaceTree(id);
				}
				toast.success(`已创建 ${parentPath ? `${parentPath}/${name}` : name}`);
			} catch (error) {
				const message = errorMessage(error, "无法创建文件夹");
				if (message) {
					toast.error(message);
				}
			}
		},
		[askName, refreshWorkspaceTree],
	);

	const renameNode = useCallback(
		async (node: TreeNode, workspaceId?: string) => {
			const id = workspaceId ?? activeWorkspaceIdRef.current;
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
				if (id) {
					await refreshWorkspaceTree(id);
				}
				const document = currentFileRef.current;
				if (
					document &&
					document.workspaceId === id &&
					(document.path === node.path || document.path.startsWith(`${node.path}/`))
				) {
					const suffix = document.path.slice(node.path.length);
					const nextDocument = {
						...document,
						name: suffix ? document.name : name,
						path: `${nextPath}${suffix}`,
						handle: suffix ? document.handle : (nextHandle as FileSystemFileHandle),
						parent: suffix ? document.parent : node.parent,
					};
					setCurrentFile(nextDocument);
					await persistState(workspacesRef.current, nextDocument);
				}
				toast.success(`已重命名为 ${name}`);
			} catch (error) {
				const message = errorMessage(error, "重命名失败");
				if (message) {
					toast.error(message);
				}
			}
		},
		[askName, persistState, refreshWorkspaceTree],
	);

	const deleteNode = useCallback(
		async (node: TreeNode, workspaceId?: string) => {
			const id = workspaceId ?? activeWorkspaceIdRef.current;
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
				const nextTree = id ? await refreshWorkspaceTree(id) : [];
				const document = currentFileRef.current;
				if (
					document &&
					document.workspaceId === id &&
					(document.path === node.path || document.path.startsWith(`${node.path}/`))
				) {
					const fallback = firstMarkdownPath(nextTree);
					const entry = workspacesRef.current.find((item) => item.id === id);
					if (fallback && entry?.kind === "directory" && entry.handle) {
						await openPathInDirectory(
							fallback,
							entry.id,
							entry.handle as FileSystemDirectoryHandle,
							nextTree,
						);
					} else {
						clearCurrentDocument();
						await persistState(workspacesRef.current, null);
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
		[askConfirm, clearCurrentDocument, openPathInDirectory, persistState, refreshWorkspaceTree],
	);

	const setSource = useCallback((value: string) => {
		setSourceState(value);
	}, []);

	useEffect(() => {
		const onKeyDown = (event: KeyboardEvent) => {
			if (!(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey) {
				return;
			}
			const key = event.key.toLowerCase();
			if (key === "s") {
				event.preventDefault();
				void save();
				return;
			}
			if (key === "o") {
				event.preventDefault();
				if (capabilities.directory) {
					void openFolder();
					return;
				}
				void openFile();
			}
		};
		window.addEventListener("keydown", onKeyDown, true);
		return () => {
			window.removeEventListener("keydown", onKeyDown, true);
		};
	}, [capabilities.directory, openFile, openFolder, save]);

	return {
		capabilities,
		workspaces,
		treesById,
		activeWorkspaceId,
		activeWorkspace,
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
		restoreWorkspace,
		removeWorkspace,
		closeFolder,
		activateWorkspace,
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
