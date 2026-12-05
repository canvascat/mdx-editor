import { isApplePlatform } from "@/lib/platform";

export const SHORTCUT_STORAGE_KEY = "mdx-editor.shortcuts";

export const SHORTCUT_IDS = ["save", "openWorkspace", "format"] as const;

export type ShortcutId = (typeof SHORTCUT_IDS)[number];

export type ShortcutBinding = {
	key: string;
	mod: boolean;
	ctrl: boolean;
	meta: boolean;
	alt: boolean;
	shift: boolean;
};

export type ShortcutDefinition = {
	title: string;
	group: "file" | "edit";
	description?: string;
};

export const DEFAULT_SHORTCUTS: Record<ShortcutId, ShortcutBinding> = {
	save: { key: "s", mod: true, ctrl: false, meta: false, alt: false, shift: false },
	openWorkspace: { key: "o", mod: true, ctrl: false, meta: false, alt: false, shift: false },
	format: { key: "f", mod: false, ctrl: false, meta: false, alt: true, shift: true },
};

export const SHORTCUT_DEFINITIONS: Record<ShortcutId, ShortcutDefinition> = {
	save: { title: "保存", group: "file" },
	openWorkspace: {
		title: "打开工作区",
		group: "file",
		description: "打开文件夹；在不支持文件夹的浏览器中改为打开单个文件。",
	},
	format: { title: "格式化", group: "edit" },
};

export const SHORTCUT_GROUPS = [
	{ id: "file", title: "文件" },
	{ id: "edit", title: "编辑" },
] as const;

export function cloneBinding(binding: ShortcutBinding): ShortcutBinding {
	return { ...binding };
}

export function bindingsEqual(left: ShortcutBinding, right: ShortcutBinding): boolean {
	return (
		left.key === right.key &&
		left.mod === right.mod &&
		left.ctrl === right.ctrl &&
		left.meta === right.meta &&
		left.alt === right.alt &&
		left.shift === right.shift
	);
}

export function defaultShortcuts(): Record<ShortcutId, ShortcutBinding> {
	const shortcuts = {} as Record<ShortcutId, ShortcutBinding>;
	for (const id of SHORTCUT_IDS) {
		shortcuts[id] = cloneBinding(DEFAULT_SHORTCUTS[id]);
	}
	return shortcuts;
}

export function readStoredShortcuts(): Record<ShortcutId, ShortcutBinding> {
	const shortcuts = defaultShortcuts();
	try {
		const raw = localStorage.getItem(SHORTCUT_STORAGE_KEY);
		if (!raw) {
			return shortcuts;
		}
		const value: unknown = JSON.parse(raw);
		if (!value || typeof value !== "object") {
			return shortcuts;
		}
		const record = value as Record<string, unknown>;
		for (const id of SHORTCUT_IDS) {
			const parsed = parseBinding(record[id]);
			if (parsed) {
				shortcuts[id] = parsed;
			}
		}
	} catch {
		return defaultShortcuts();
	}
	return shortcuts;
}

export function persistShortcuts(shortcuts: Record<ShortcutId, ShortcutBinding>): void {
	try {
		const overrides: Partial<Record<ShortcutId, ShortcutBinding>> = {};
		for (const id of SHORTCUT_IDS) {
			if (!bindingsEqual(shortcuts[id], DEFAULT_SHORTCUTS[id])) {
				overrides[id] = cloneBinding(shortcuts[id]);
			}
		}
		if (Object.keys(overrides).length === 0) {
			localStorage.removeItem(SHORTCUT_STORAGE_KEY);
			return;
		}
		localStorage.setItem(SHORTCUT_STORAGE_KEY, JSON.stringify(overrides));
	} catch {
		// Private mode or disabled storage can throw.
	}
}

export function isCustomShortcut(
	id: ShortcutId,
	shortcuts: Record<ShortcutId, ShortcutBinding>,
): boolean {
	return !bindingsEqual(shortcuts[id], DEFAULT_SHORTCUTS[id]);
}

export function hasCustomShortcuts(shortcuts: Record<ShortcutId, ShortcutBinding>): boolean {
	return SHORTCUT_IDS.some((id) => isCustomShortcut(id, shortcuts));
}

export function bindingFromEvent(event: KeyboardEvent): ShortcutBinding | null {
	if (event.isComposing || event.key === "Process" || event.key === "Dead") {
		return null;
	}
	const key = normalizeKey(event.key);
	if (!key || isModifierKey(event.key)) {
		return null;
	}
	const apple = isApplePlatform();
	return {
		key,
		mod: apple ? event.metaKey : event.ctrlKey,
		ctrl: apple ? event.ctrlKey : false,
		meta: apple ? false : event.metaKey,
		alt: event.altKey,
		shift: event.shiftKey,
	};
}

export function eventMatchesBinding(event: KeyboardEvent, binding: ShortcutBinding): boolean {
	if (event.isComposing || event.key === "Process" || event.key === "Dead") {
		return false;
	}
	if (normalizeKey(event.key) !== binding.key) {
		return false;
	}
	const apple = isApplePlatform();
	const wantMeta = apple ? binding.mod || binding.meta : binding.meta;
	const wantCtrl = apple ? binding.ctrl : binding.mod || binding.ctrl;
	return (
		event.altKey === binding.alt &&
		event.shiftKey === binding.shift &&
		event.metaKey === wantMeta &&
		event.ctrlKey === wantCtrl
	);
}

export function matchShortcut(
	event: KeyboardEvent,
	shortcuts: Record<ShortcutId, ShortcutBinding>,
): ShortcutId | null {
	for (const id of SHORTCUT_IDS) {
		if (eventMatchesBinding(event, shortcuts[id])) {
			return id;
		}
	}
	return null;
}

export function validateBinding(binding: ShortcutBinding): string | null {
	if (!binding.key) {
		return "请按下字母、数字或功能键";
	}
	if (isModifierKey(binding.key)) {
		return "请按下字母、数字或功能键";
	}
	if (!(binding.mod || binding.ctrl || binding.meta || binding.alt) && !isNamedKey(binding.key)) {
		return "请加上 Command、Ctrl 或 Alt 等修饰键";
	}
	return null;
}

export function findShortcutConflict(
	id: ShortcutId,
	binding: ShortcutBinding,
	shortcuts: Record<ShortcutId, ShortcutBinding>,
): ShortcutId | null {
	for (const other of SHORTCUT_IDS) {
		if (other !== id && bindingsEqual(binding, shortcuts[other])) {
			return other;
		}
	}
	return null;
}

export const SHORTCUT_LABEL_CLASS = "[font-family:system-ui,sans-serif]";

export function formatShortcutLabel(binding: ShortcutBinding): string {
	const key = formatKeyLabel(binding.key);
	if (isApplePlatform()) {
		return `${binding.ctrl ? "⌃" : ""}${binding.alt ? "⌥" : ""}${binding.shift ? "⇧" : ""}${
			binding.mod || binding.meta ? "⌘" : ""
		}${key}`;
	}
	const parts: string[] = [];
	if (binding.mod || binding.ctrl) {
		parts.push("Ctrl");
	}
	if (binding.alt) {
		parts.push("Alt");
	}
	if (binding.shift) {
		parts.push("Shift");
	}
	if (binding.meta) {
		parts.push("Win");
	}
	parts.push(key);
	return parts.join("+");
}

function parseBinding(value: unknown): ShortcutBinding | null {
	if (!value || typeof value !== "object") {
		return null;
	}
	const record = value as Record<string, unknown>;
	if (typeof record.key !== "string") {
		return null;
	}
	const key = normalizeKey(record.key);
	if (!key) {
		return null;
	}
	const binding: ShortcutBinding = {
		key,
		mod: record.mod === true,
		ctrl: record.ctrl === true,
		meta: record.meta === true,
		alt: record.alt === true,
		shift: record.shift === true,
	};
	if (validateBinding(binding)) {
		return null;
	}
	return binding;
}

function normalizeKey(key: string): string {
	const trimmed = key.trim();
	if (!trimmed || isModifierKey(trimmed)) {
		return "";
	}
	if (trimmed === " ") {
		return "space";
	}
	if (trimmed.length === 1) {
		return trimmed.toLowerCase();
	}
	return trimmed.toLowerCase();
}

function isModifierKey(key: string): boolean {
	return /^(control|ctrl|shift|alt|meta|option|command|cmd|os|super|win|windows)$/i.test(key);
}

function isNamedKey(key: string): boolean {
	return key.length > 1;
}

function formatKeyLabel(key: string): string {
	const labels: Record<string, string> = {
		space: "空格",
		escape: "Esc",
		esc: "Esc",
		enter: "Enter",
		return: "Enter",
		tab: "Tab",
		backspace: "Backspace",
		delete: "Delete",
		arrowup: "↑",
		arrowdown: "↓",
		arrowleft: "←",
		arrowright: "→",
	};
	if (labels[key]) {
		return labels[key];
	}
	if (key.length === 1) {
		return key.toUpperCase();
	}
	if (/^f\d{1,2}$/.test(key)) {
		return key.toUpperCase();
	}
	return key.slice(0, 1).toUpperCase() + key.slice(1);
}
