import { useEffect, useRef } from "react";
import { useShortcuts } from "@/hooks/use-shortcuts";
import { matchShortcut, type ShortcutId } from "@/lib/shortcuts";

type ShortcutHandlers = Record<ShortcutId, () => void>;

export function useGlobalShortcuts(handlers: ShortcutHandlers): void {
	const { bindings, recordingId } = useShortcuts();
	const handlersRef = useRef(handlers);

	useEffect(() => {
		handlersRef.current = handlers;
	}, [handlers]);

	useEffect(() => {
		const onKeyDown = (event: KeyboardEvent) => {
			if (recordingId || event.repeat) {
				return;
			}
			const id = matchShortcut(event, bindings);
			if (!id) {
				return;
			}
			event.preventDefault();
			event.stopPropagation();
			handlersRef.current[id]();
		};
		window.addEventListener("keydown", onKeyDown, true);
		return () => {
			window.removeEventListener("keydown", onKeyDown, true);
		};
	}, [bindings, recordingId]);
}
