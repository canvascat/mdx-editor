import { RotateCcwIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
	SettingsCard,
	SettingsGroup,
	SettingsRow,
	SettingsShell,
} from "@/components/settings-layout";
import { Button } from "@/components/ui/button";
import { useShortcuts } from "@/hooks/use-shortcuts";
import {
	SHORTCUT_DEFINITIONS,
	SHORTCUT_GROUPS,
	SHORTCUT_IDS,
	bindingFromEvent,
	formatShortcutLabel,
	SHORTCUT_LABEL_CLASS,
	type ShortcutId,
} from "@/lib/shortcuts";
import { cn } from "@/lib/utils";

export function ShortcutSettings() {
	const shortcuts = useShortcuts();

	return (
		<SettingsShell title="快捷键">
			<div className="flex items-start justify-between gap-4 px-1">
				<p className="text-sm leading-relaxed text-muted-foreground">
					点快捷键可以重新绑定，按 Esc 取消。自定义后可以恢复默认。
				</p>
				{shortcuts.hasCustom ? (
					<Button type="button" variant="ghost" size="xs" onClick={shortcuts.resetAll}>
						<RotateCcwIcon data-icon="inline-start" />
						全部恢复
					</Button>
				) : null}
			</div>
			{SHORTCUT_GROUPS.map((group) => {
				const ids = SHORTCUT_IDS.filter((id) => SHORTCUT_DEFINITIONS[id].group === group.id);
				return (
					<SettingsGroup key={group.id} title={group.title}>
						<SettingsCard>
							{ids.map((id) => (
								<ShortcutRow key={id} id={id} />
							))}
						</SettingsCard>
					</SettingsGroup>
				);
			})}
		</SettingsShell>
	);
}

function ShortcutRow({ id }: { id: ShortcutId }) {
	const shortcuts = useShortcuts();
	const definition = SHORTCUT_DEFINITIONS[id];
	const custom = shortcuts.isCustom(id);

	return (
		<SettingsRow
			title={definition.title}
			description={definition.description}
			control={
				<div className="flex items-center gap-0.5">
					<Button
						type="button"
						variant="ghost"
						size="icon-xs"
						aria-label={`恢复「${definition.title}」默认快捷键`}
						disabled={!custom}
						onClick={() => {
							shortcuts.resetBinding(id);
						}}
					>
						<RotateCcwIcon />
					</Button>
					<ShortcutRecorder id={id} />
				</div>
			}
		/>
	);
}

function ShortcutRecorder({ id }: { id: ShortcutId }) {
	const shortcuts = useShortcuts();
	const recording = shortcuts.recordingId === id;
	const [error, setError] = useState<string | null>(null);
	const buttonRef = useRef<HTMLButtonElement>(null);
	const label = formatShortcutLabel(shortcuts.bindings[id]);

	useEffect(() => {
		if (!recording) {
			return;
		}
		const onKeyDown = (event: KeyboardEvent) => {
			event.preventDefault();
			event.stopPropagation();
			if (event.repeat) {
				return;
			}
			if (
				event.key === "Escape" &&
				!event.metaKey &&
				!event.ctrlKey &&
				!event.altKey &&
				!event.shiftKey
			) {
				shortcuts.setRecordingId(null);
				setError(null);
				return;
			}
			const binding = bindingFromEvent(event);
			if (!binding) {
				return;
			}
			const message = shortcuts.assignBinding(id, binding);
			if (message) {
				setError(message);
				return;
			}
			setError(null);
		};
		window.addEventListener("keydown", onKeyDown, true);
		return () => {
			window.removeEventListener("keydown", onKeyDown, true);
		};
	}, [id, recording, shortcuts]);

	useEffect(() => {
		if (!recording) {
			return;
		}
		const onPointerDown = (event: PointerEvent) => {
			if (buttonRef.current?.contains(event.target as Node)) {
				return;
			}
			shortcuts.setRecordingId(null);
			setError(null);
		};
		window.addEventListener("pointerdown", onPointerDown, true);
		return () => {
			window.removeEventListener("pointerdown", onPointerDown, true);
		};
	}, [recording, shortcuts]);

	return (
		<button
			ref={buttonRef}
			type="button"
			aria-label={
				recording
					? `正在为「${SHORTCUT_DEFINITIONS[id].title}」录制快捷键`
					: `修改「${SHORTCUT_DEFINITIONS[id].title}」快捷键`
			}
			title={error ?? (recording ? "按下新的快捷键，或按 Esc 取消" : "点击后按下新的快捷键")}
			className={cn(
				"inline-flex h-8 min-w-24 items-center justify-center rounded-lg border bg-background px-2.5 text-xs font-medium",
				recording
					? "border-primary text-foreground ring-2 ring-primary/30"
					: "border-border text-foreground hover:bg-muted",
				error ? "border-destructive text-destructive" : null,
			)}
			onClick={() => {
				setError(null);
				shortcuts.setRecordingId(recording ? null : id);
			}}
		>
			<span className={cn(SHORTCUT_LABEL_CLASS, recording && "text-muted-foreground")}>
				{recording ? "按下快捷键…" : label}
			</span>
		</button>
	);
}
