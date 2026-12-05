import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { ShortcutsContext } from "@/hooks/use-shortcuts";
import {
	DEFAULT_SHORTCUTS,
	defaultShortcuts,
	SHORTCUT_DEFINITIONS,
	SHORTCUT_STORAGE_KEY,
	cloneBinding,
	findShortcutConflict,
	hasCustomShortcuts,
	isCustomShortcut,
	persistShortcuts,
	readStoredShortcuts,
	validateBinding,
	type ShortcutBinding,
	type ShortcutId,
} from "@/lib/shortcuts";

export function ShortcutsProvider({ children }: { children: ReactNode }) {
	const [bindings, setBindings] = useState(readStoredShortcuts);
	const [recordingId, setRecordingId] = useState<ShortcutId | null>(null);

	useEffect(() => {
		const onStorage = (event: StorageEvent) => {
			if (event.key === SHORTCUT_STORAGE_KEY) {
				setBindings(readStoredShortcuts());
			}
		};
		window.addEventListener("storage", onStorage);
		return () => {
			window.removeEventListener("storage", onStorage);
		};
	}, []);

	const assignBinding = useCallback(
		(id: ShortcutId, binding: ShortcutBinding) => {
			const invalid = validateBinding(binding);
			if (invalid) {
				return invalid;
			}
			const conflict = findShortcutConflict(id, binding, bindings);
			if (conflict) {
				return `该快捷键已被「${SHORTCUT_DEFINITIONS[conflict].title}」占用`;
			}
			const next = { ...bindings, [id]: cloneBinding(binding) };
			persistShortcuts(next);
			setBindings(next);
			setRecordingId(null);
			return null;
		},
		[bindings],
	);

	const resetBinding = useCallback((id: ShortcutId) => {
		setBindings((current) => {
			const next = { ...current, [id]: cloneBinding(DEFAULT_SHORTCUTS[id]) };
			persistShortcuts(next);
			return next;
		});
		setRecordingId(null);
	}, []);

	const resetAll = useCallback(() => {
		const next = defaultShortcuts();
		persistShortcuts(next);
		setBindings(next);
		setRecordingId(null);
	}, []);

	const isCustom = useCallback((id: ShortcutId) => isCustomShortcut(id, bindings), [bindings]);

	const value = useMemo(
		() => ({
			bindings,
			isCustom,
			hasCustom: hasCustomShortcuts(bindings),
			recordingId,
			setRecordingId,
			assignBinding,
			resetBinding,
			resetAll,
		}),
		[assignBinding, bindings, isCustom, recordingId, resetAll, resetBinding],
	);

	return <ShortcutsContext.Provider value={value}>{children}</ShortcutsContext.Provider>;
}
