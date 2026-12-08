import {
	ChevronsUpDownIcon,
	ExternalLinkIcon,
	MinusIcon,
	PlusIcon,
	RotateCcwIcon,
} from "lucide-react";
import { FontPicker } from "@/components/font-picker";
import { ImageHostSettings } from "@/components/image-host-settings";
import { ShortcutSettings } from "@/components/shortcut-settings";
import { Button } from "@/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuRadioGroup,
	DropdownMenuRadioItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
	SettingsCard,
	SettingsGroup,
	SettingsRow,
	SettingsShell,
} from "@/components/settings-layout";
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

const REPO_URL = "https://github.com/canvascat/mdx-editor";

const APPEARANCE_OPTIONS = [
	{ id: "system", label: "跟随系统" },
	{ id: "light", label: "浅色" },
	{ id: "dark", label: "深色" },
] as const;

type SettingsPageProps = {
	section: Extract<SettingsSection, "appearance" | "about" | "imageHost" | "shortcuts">;
};

export function SettingsPage({ section }: SettingsPageProps) {
	if (section === "imageHost") {
		return <ImageHostSettings />;
	}

	if (section === "shortcuts") {
		return <ShortcutSettings />;
	}

	if (section === "about") {
		return (
			<SettingsShell title="关于">
				<SettingsCard>
					<div className="px-4 py-3 text-sm leading-relaxed text-muted-foreground">
						mdx-editor 是本地优先的笔记编辑器。文件保存在你的电脑上，主题和自定义 CSS
						记在浏览器本地。
					</div>
					<SettingsRow
						title="版本"
						control={
							<span className="text-sm text-muted-foreground tabular-nums">v{__APP_VERSION__}</span>
						}
					/>
					<SettingsRow
						title="GitHub"
						description="查看源码、提 issue 或参与贡献。"
						control={
							<Button
								variant="outline"
								size="sm"
								render={<a href={REPO_URL} target="_blank" rel="noreferrer" />}
							>
								打开仓库
								<ExternalLinkIcon data-icon="inline-end" />
							</Button>
						}
					/>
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
