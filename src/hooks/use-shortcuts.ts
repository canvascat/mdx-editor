import { createContext, useContext } from "react";
import type { ShortcutBinding, ShortcutId } from "@/lib/shortcuts";

export type ShortcutsContextValue = {
	bindings: Record<ShortcutId, ShortcutBinding>;
	isCustom: (id: ShortcutId) => boolean;
	hasCustom: boolean;
	recordingId: ShortcutId | null;
	setRecordingId: (id: ShortcutId | null) => void;
	assignBinding: (id: ShortcutId, binding: ShortcutBinding) => string | null;
	resetBinding: (id: ShortcutId) => void;
	resetAll: () => void;
};

export const ShortcutsContext = createContext<ShortcutsContextValue | null>(null);

export function useShortcuts(): ShortcutsContextValue {
	const value = useContext(ShortcutsContext);
	if (!value) {
		throw new Error("useShortcuts must be used within ShortcutsProvider");
	}
	return value;
}
