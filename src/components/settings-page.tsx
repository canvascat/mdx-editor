import type { ReactNode } from "react";
import { ChevronsUpDownIcon, MinusIcon, PlusIcon, RotateCcwIcon } from "lucide-react";
import { FontPicker } from "@/components/font-picker";
import { Button } from "@/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuRadioGroup,
	DropdownMenuRadioItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Switch } from "@/components/ui/switch";
import { useTheme } from "@/hooks/use-theme";
import type { SettingsSection } from "@/hooks/use-sidebar-nav";
import {
	DEFAULT_CODE_FONT_SIZE,
	DEFAULT_CODE_FONT_STACK,
	MAX_CODE_FONT_SIZE,
	MIN_CODE_FONT_SIZE,
	useTypography,
} from "@/hooks/use-typography";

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
			<SettingsGroup title="排版">
				<SettingsCard>
					<TypographySection />
				</SettingsCard>
			</SettingsGroup>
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
							onValueChange={(next) => {
								if (next === "system" || next === "light" || next === "dark") {
									setTheme(next);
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

function TypographySection() {
	const typography = useTypography();
	const codeIsDefault =
		typography.codeFont === null && typography.codeFontSize === DEFAULT_CODE_FONT_SIZE;

	return (
		<>
			<SettingsRow
				title="用户界面"
				control={
					<FontPicker
						value={typography.uiFont}
						onChange={typography.setUiFont}
						defaultPreviewFamily="Geist Variable"
					/>
				}
			/>
			<SettingsRow
				title="代码"
				control={
					<div className="flex items-center gap-0.5">
						<Button
							type="button"
							variant="ghost"
							size="icon-xs"
							aria-label="重置代码字体"
							disabled={codeIsDefault}
							onClick={typography.resetCodeTypography}
						>
							<RotateCcwIcon />
						</Button>
						<Button
							type="button"
							variant="ghost"
							size="icon-xs"
							aria-label="减小代码字号"
							disabled={typography.codeFontSize <= MIN_CODE_FONT_SIZE}
							onClick={() => {
								typography.setCodeFontSize(typography.codeFontSize - 1);
							}}
						>
							<MinusIcon />
						</Button>
						<span className="w-5 text-center text-xs tabular-nums">{typography.codeFontSize}</span>
						<Button
							type="button"
							variant="ghost"
							size="icon-xs"
							aria-label="增大代码字号"
							disabled={typography.codeFontSize >= MAX_CODE_FONT_SIZE}
							onClick={() => {
								typography.setCodeFontSize(typography.codeFontSize + 1);
							}}
						>
							<PlusIcon />
						</Button>
						<FontPicker
							value={typography.codeFont}
							onChange={typography.setCodeFont}
							defaultPreviewFamily={DEFAULT_CODE_FONT_STACK}
						/>
					</div>
				}
			/>
			<SettingsRow
				title="代码块中自动换行"
				control={
					<Switch
						checked={typography.codeWordWrap}
						onCheckedChange={typography.setCodeWordWrap}
						aria-label="代码块中自动换行"
					/>
				}
			/>
			<SettingsRow
				title="字体平滑"
				control={
					<Switch
						checked={typography.fontSmoothing}
						onCheckedChange={typography.setFontSmoothing}
						aria-label="字体平滑"
					/>
				}
			/>
		</>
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

function SettingsGroup({ title, children }: { title: string; children: ReactNode }) {
	return (
		<section className="flex flex-col gap-2">
			<h2 className="px-1 text-xs text-muted-foreground">{title}</h2>
			{children}
		</section>
	);
}

function SettingsCard({ children }: { children: ReactNode }) {
	return (
		<div className="divide-y divide-border/60 overflow-hidden rounded-xl border border-border/60 bg-card">
			{children}
		</div>
	);
}

function SettingsRow({
	title,
	description,
	control,
}: {
	title: string;
	description?: string;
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
