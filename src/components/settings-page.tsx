import type { ReactNode } from "react";
import { ChevronsUpDownIcon } from "lucide-react";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuRadioGroup,
	DropdownMenuRadioItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useTheme } from "@/hooks/use-theme";
import type { SettingsSection } from "@/hooks/use-sidebar-nav";

const APPEARANCE_OPTIONS = [
	{ id: "system", label: "跟随系统" },
	{ id: "light", label: "浅色" },
	{ id: "dark", label: "深色" },
] as const;

type SettingsPageProps = {
	section: Extract<SettingsSection, "appearance" | "about">;
};

export function SettingsPage({ section }: SettingsPageProps) {
	if (section === "about") {
		return (
			<SettingsShell title="关于">
				<SettingsCard>
					<div className="px-4 py-3 text-sm leading-relaxed text-muted-foreground">
						mdx-editor 是本地优先的笔记编辑器。文件保存在你的电脑上，主题和自定义 CSS
						记在浏览器本地。
					</div>
				</SettingsCard>
			</SettingsShell>
		);
	}

	return (
		<SettingsShell title="外观">
			<SettingsCard>
				<AppearanceThemeRow />
			</SettingsCard>
		</SettingsShell>
	);
}

function AppearanceThemeRow() {
	const { theme, setTheme } = useTheme();
	const current = theme ?? "system";
	const currentLabel =
		APPEARANCE_OPTIONS.find((option) => option.id === current)?.label ?? "跟随系统";

	return (
		<SettingsRow
			title="主题"
			description="在浅色、深色或跟随系统之间选择。只影响编辑器外壳，正文预览始终使用文章主题。"
			control={
				<DropdownMenu>
					<DropdownMenuTrigger
						render={
							<button
								type="button"
								className="inline-flex h-8 max-w-44 items-center gap-1 rounded-lg border border-border bg-background px-2.5 text-xs font-medium text-foreground hover:bg-muted"
							/>
						}
					>
						<span className="truncate">{currentLabel}</span>
						<ChevronsUpDownIcon className="size-3 shrink-0 opacity-70" />
					</DropdownMenuTrigger>
					<DropdownMenuContent align="end" sideOffset={6} className="w-36 min-w-36">
						<DropdownMenuRadioGroup
							value={current}
							onValueChange={(value) => {
								if (value === "system" || value === "light" || value === "dark") {
									setTheme(value);
								}
							}}
						>
							{APPEARANCE_OPTIONS.map((option) => (
								<DropdownMenuRadioItem key={option.id} value={option.id} className="text-xs">
									{option.label}
								</DropdownMenuRadioItem>
							))}
						</DropdownMenuRadioGroup>
					</DropdownMenuContent>
				</DropdownMenu>
			}
		/>
	);
}

function SettingsShell({ title, children }: { title: string; children: ReactNode }) {
	return (
		<ScrollArea className="h-full bg-muted/30">
			<div className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-8 py-10">
				<h1 className="text-xl font-medium tracking-tight">{title}</h1>
				{children}
			</div>
		</ScrollArea>
	);
}

function SettingsCard({ children }: { children: ReactNode }) {
	return (
		<div className="overflow-hidden rounded-xl border border-border/60 bg-card">{children}</div>
	);
}

function SettingsRow({
	title,
	description,
	control,
}: {
	title: string;
	description: string;
	control: ReactNode;
}) {
	return (
		<div className="flex items-center gap-4 px-4 py-3">
			<div className="min-w-0 flex-1">
				<div className="text-sm font-medium">{title}</div>
				<p className="text-xs leading-relaxed text-muted-foreground">{description}</p>
			</div>
			<div className="shrink-0">{control}</div>
		</div>
	);
}
