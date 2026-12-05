import { SidebarNameItem } from "@/components/sidebar/sidebar-name-item";
import { BUILTIN_COMPONENT_EXAMPLES } from "@/lib/builtin-component-examples";
import type { EditorDocument } from "@/lib/editor-document";
import { isComponentOpen } from "@/lib/editor-document";

type ComponentsPanelProps = {
	editorDocument: EditorDocument;
	onOpen: (id: string) => void;
};

export function ComponentsPanel({ editorDocument, onOpen }: ComponentsPanelProps) {
	return (
		<div className="flex flex-col gap-0.5 px-1 pb-1">
			{BUILTIN_COMPONENT_EXAMPLES.map((item) => (
				<SidebarNameItem
					key={item.id}
					label={item.name}
					description={item.description}
					selected={isComponentOpen(editorDocument, item.id)}
					onClick={() => {
						onOpen(item.id);
					}}
				/>
			))}
		</div>
	);
}
