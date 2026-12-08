import {
	BoxesIcon,
	CircleHelpIcon,
	ImageIcon,
	InfoIcon,
	KeyboardIcon,
	PaletteIcon,
	SwatchBookIcon,
} from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { SETTINGS_SECTION_LABELS, type SettingsSection } from "@/hooks/use-sidebar-nav";
import { cn } from "@/lib/utils";

const SECTIONS: { id: SettingsSection; icon: typeof PaletteIcon }[] = [
	{ id: "appearance", icon: PaletteIcon },
	{ id: "shortcuts", icon: KeyboardIcon },
	{ id: "imageHost", icon: ImageIcon },
	{ id: "themes", icon: SwatchBookIcon },
	{ id: "components", icon: BoxesIcon },
	{ id: "help", icon: CircleHelpIcon },
	{ id: "about", icon: InfoIcon },
];

type SettingsNavProps = {
	section: SettingsSection;
	onSelect: (section: SettingsSection) => void;
};

export function SettingsNav({ section, onSelect }: SettingsNavProps) {
	return (
		<ScrollArea className="h-full">
			<nav aria-label="设置分类" className="flex flex-col gap-0.5 px-2 py-2">
				{SECTIONS.map((item) => {
					const selected = item.id === section;
					const Icon = item.icon;
					return (
						<button
							key={item.id}
							type="button"
							aria-current={selected ? "page" : undefined}
							className={cn(
								"flex h-8 items-center gap-2 rounded-md px-2 text-left text-xs",
								selected
									? "bg-sidebar-accent font-medium text-sidebar-accent-foreground"
									: "text-sidebar-foreground hover:bg-sidebar-accent/70",
							)}
							onClick={() => {
								onSelect(item.id);
							}}
						>
							<Icon className="size-3.5 shrink-0 opacity-80" />
							{SETTINGS_SECTION_LABELS[item.id]}
						</button>
					);
				})}
			</nav>
		</ScrollArea>
	);
}
