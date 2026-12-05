import type { ReactNode } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";

export function SettingsShell({ title, children }: { title: string; children: ReactNode }) {
	return (
		<ScrollArea className="h-full bg-muted/30">
			<div className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-8 py-10">
				<h1 className="text-xl font-medium tracking-tight">{title}</h1>
				{children}
			</div>
		</ScrollArea>
	);
}

export function SettingsGroup({ title, children }: { title: string; children: ReactNode }) {
	return (
		<section className="flex flex-col gap-2">
			<h2 className="px-1 text-xs text-muted-foreground">{title}</h2>
			{children}
		</section>
	);
}

export function SettingsCard({ children }: { children: ReactNode }) {
	return (
		<div className="divide-y divide-border/60 overflow-hidden rounded-xl border border-border/60 bg-card">
			{children}
		</div>
	);
}

export function SettingsRow({
	title,
	description,
	control,
}: {
	title: string;
	description?: ReactNode;
	control: ReactNode;
}) {
	return (
		<div className="flex items-center gap-4 px-4 py-3">
			<div className="min-w-0 flex-1">
				<div className="text-sm font-medium">{title}</div>
				{description ? (
					<p className="text-xs leading-relaxed text-muted-foreground">{description}</p>
				) : null}
			</div>
			<div className="shrink-0">{control}</div>
		</div>
	);
}
