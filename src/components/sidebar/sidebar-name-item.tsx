import type { ReactNode } from "react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

type SidebarNameItemProps = {
	label: string;
	description?: string;
	selected?: boolean;
	disabled?: boolean;
	icon?: ReactNode;
	action?: ReactNode;
	onClick: () => void;
};

export function SidebarNameItem({
	label,
	description,
	selected,
	disabled,
	icon,
	action,
	onClick,
}: SidebarNameItemProps) {
	const button = (
		<button
			type="button"
			aria-pressed={selected}
			disabled={disabled}
			className={cn(
				"flex min-w-0 flex-1 items-center gap-1.5 rounded-md px-2 py-1 text-left text-xs hover:bg-sidebar-accent",
				selected && "bg-sidebar-accent font-medium",
				disabled && "text-muted-foreground",
			)}
			onClick={onClick}
		>
			{icon}
			<span className="min-w-0 flex-1 truncate">{label}</span>
		</button>
	);

	const labeled = description ? (
		<Tooltip>
			<TooltipTrigger render={button} />
			<TooltipContent side="right" className="max-w-56 text-xs leading-relaxed">
				{description}
			</TooltipContent>
		</Tooltip>
	) : (
		button
	);

	if (!action) {
		return labeled;
	}

	return (
		<div className="group flex min-w-0 items-center">
			{labeled}
			{action}
		</div>
	);
}
