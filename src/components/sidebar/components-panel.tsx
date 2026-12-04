import { PlusIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SidebarNameItem } from "@/components/sidebar/sidebar-name-item";
import { BUILTIN_COMPONENT_EXAMPLES } from "@/lib/builtin-component-examples";
import type { EditorDocument } from "@/lib/editor-document";
import { isComponentOpen } from "@/lib/editor-document";

type ComponentsPanelProps = {
	editorDocument: EditorDocument;
	onOpen: (id: string) => void;
	onInsert: (snippet: string) => void;
};

export function ComponentsPanel({ editorDocument, onOpen, onInsert }: ComponentsPanelProps) {
	return (
		<div className="flex flex-col gap-0.5 px-1 pb-1">
			{BUILTIN_COMPONENT_EXAMPLES.map((item) => {
				const open = isComponentOpen(editorDocument, item.id);
				return (
					<div key={item.id} className="group relative">
						<SidebarNameItem
							label={item.name}
							description={item.description}
							selected={open}
							onClick={() => {
								onOpen(item.id);
							}}
							action={
								<Button
									type="button"
									variant="ghost"
									size="icon-xs"
									aria-label={`插入${item.name}`}
									className="opacity-0 group-hover:opacity-100 group-focus-within:opacity-100"
									onClick={(event) => {
										event.stopPropagation();
										onInsert(item.snippet);
									}}
								>
									<PlusIcon />
								</Button>
							}
						/>
					</div>
				);
			})}
		</div>
	);
}
