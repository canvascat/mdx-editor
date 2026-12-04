const DB_NAME = "mdx-editor";
const DB_VERSION = 1;
const STORE_NAME = "kv";
const DIRECTORY_KEY = "workspaceDirectory";
const LAST_FILE_KEY = "lastFilePath";
const WORKSPACES_KEY = "workspaces";

export type StoredWorkspaceKind = "directory" | "file";

export type StoredWorkspaceEntry = {
	id: string;
	kind: StoredWorkspaceKind;
	name: string;
	handle: FileSystemHandle;
};

export type StoredLastFile = {
	workspaceId: string;
	path: string;
};

export type StoredWorkspaces = {
	entries: StoredWorkspaceEntry[];
	lastFile: StoredLastFile | null;
};

function openDatabase(): Promise<IDBDatabase> {
	return new Promise((resolve, reject) => {
		const request = indexedDB.open(DB_NAME, DB_VERSION);
		request.onupgradeneeded = () => {
			const database = request.result;
			if (!database.objectStoreNames.contains(STORE_NAME)) {
				database.createObjectStore(STORE_NAME);
			}
		};
		request.onsuccess = () => {
			resolve(request.result);
		};
		request.onerror = () => {
			reject(request.error ?? new Error("无法打开本地工作区存储"));
		};
	});
}

async function withStore<T>(
	mode: IDBTransactionMode,
	fn: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
	const database = await openDatabase();
	return new Promise((resolve, reject) => {
		const transaction = database.transaction(STORE_NAME, mode);
		const request = fn(transaction.objectStore(STORE_NAME));
		request.onsuccess = () => {
			resolve(request.result);
		};
		request.onerror = () => {
			reject(request.error ?? new Error("本地工作区存储失败"));
		};
		transaction.oncomplete = () => {
			database.close();
		};
		transaction.onabort = () => {
			database.close();
		};
	});
}

export async function saveDirectoryHandle(handle: FileSystemDirectoryHandle): Promise<void> {
	await withStore("readwrite", (store) => store.put(handle, DIRECTORY_KEY));
}

export async function loadDirectoryHandle(): Promise<FileSystemDirectoryHandle | null> {
	const handle = await withStore<FileSystemDirectoryHandle | undefined>("readonly", (store) =>
		store.get(DIRECTORY_KEY),
	);
	return handle ?? null;
}

export async function clearDirectoryHandle(): Promise<void> {
	await withStore("readwrite", (store) => store.delete(DIRECTORY_KEY));
}

export async function saveLastFilePath(path: string | null): Promise<void> {
	if (path) {
		await withStore("readwrite", (store) => store.put(path, LAST_FILE_KEY));
		return;
	}
	await withStore("readwrite", (store) => store.delete(LAST_FILE_KEY));
}

export async function loadLastFilePath(): Promise<string | null> {
	const path = await withStore<string | undefined>("readonly", (store) => store.get(LAST_FILE_KEY));
	return path ?? null;
}

export async function saveWorkspaces(data: StoredWorkspaces): Promise<void> {
	await withStore("readwrite", (store) => store.put(data, WORKSPACES_KEY));
	const directory = data.entries.find((entry) => entry.kind === "directory");
	if (directory && directory.handle.kind === "directory") {
		await saveDirectoryHandle(directory.handle as FileSystemDirectoryHandle);
	} else {
		await clearDirectoryHandle();
	}
	await saveLastFilePath(data.lastFile?.path ?? null);
}

export async function loadWorkspaces(): Promise<StoredWorkspaces | null> {
	const stored = await withStore<StoredWorkspaces | undefined>("readonly", (store) =>
		store.get(WORKSPACES_KEY),
	);
	if (stored?.entries?.length) {
		return {
			entries: stored.entries.filter((entry) => entry.id && entry.handle),
			lastFile: stored.lastFile ?? null,
		};
	}

	const directory = await loadDirectoryHandle();
	if (!directory) {
		return null;
	}
	const id = crypto.randomUUID();
	const lastPath = await loadLastFilePath();
	return {
		entries: [
			{
				id,
				kind: "directory",
				name: directory.name,
				handle: directory,
			},
		],
		lastFile: lastPath ? { workspaceId: id, path: lastPath } : null,
	};
}
