import { FileCodeIcon, FileTextIcon } from "lucide-react";
import type { LibraryTab } from "@/lib/library-tabs";
import { cn } from "@/lib/utils";

type EditorTabsProps = {
	label: string;
	items: LibraryTab[];
	activeId: string | null;
	onSelect: (item: LibraryTab) => void;
};

export function EditorTabs({ label, items, activeId, onSelect }: EditorTabsProps) {
	return (
		<div
			role="tablist"
			aria-label={label}
			className="flex h-9 shrink-0 items-stretch overflow-x-auto border-b border-border bg-muted/40"
		>
			{items.map((item) => {
				const active = item.id === activeId;
				const Icon =
					item.kind === "component" ||
					item.kind === "guide" ||
					item.kind === "welcome" ||
					item.kind === "changelog"
						? FileTextIcon
						: FileCodeIcon;
				return (
					<button
						key={item.id}
						type="button"
						role="tab"
						aria-selected={active}
						className={cn(
							"inline-flex shrink-0 items-center gap-1.5 border-r border-border px-3 text-xs",
							active
								? "bg-background font-medium text-foreground"
								: "text-muted-foreground hover:bg-background/70 hover:text-foreground",
						)}
						onClick={() => {
							onSelect(item);
						}}
					>
						<Icon className="size-3 shrink-0 opacity-70" />
						{item.label}
					</button>
				);
			})}
		</div>
	);
}
