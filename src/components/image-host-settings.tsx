import { useState, type ReactNode } from "react";
import { toast } from "sonner";
import { ChevronsUpDownIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuRadioGroup,
	DropdownMenuRadioItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { SettingsCard, SettingsRow, SettingsShell } from "@/components/settings-layout";
import {
	GITHUB_URL_STYLE_LABELS,
	GITHUB_URL_STYLES,
	IMAGE_HOST_PROVIDER_LABELS,
	IMAGE_HOST_PROVIDERS,
	isGithubUrlStyle,
	useImageHost,
	type ImageHostProvider,
} from "@/hooks/use-image-host";
import { createTestImageFile, uploadImage } from "@/lib/image-host";

const PROVIDER_DOCS: Partial<Record<ImageHostProvider, { href: string; label: string }>> = {
	see: { href: "https://s.ee/home/api", label: "S.EE API Token" },
	imgbb: { href: "https://api.imgbb.com/", label: "ImgBB API Key" },
	imgur: { href: "https://apidocs.imgur.com/", label: "Imgur Client ID" },
	cloudinary: {
		href: "https://cloudinary.com/documentation/unsigned_uploads",
		label: "Cloudinary 未签名上传说明",
	},
	openimg: { href: "https://openimg.io/docs", label: "Openimg 文档" },
	github: { href: "https://github.com/settings/tokens", label: "创建 GitHub Token" },
};

export function ImageHostSettings() {
	const host = useImageHost();
	const [testing, setTesting] = useState(false);

	return (
		<SettingsShell title="图床">
			<SettingsCard>
				<SettingsRow
					title="服务"
					description="插入本地图片时会上传到所选图床，并写入返回的地址。未配置时会先提示来这里设置。默认只处理本地图片，不会改写远程地址。"
					control={
						<DropdownMenu>
							<DropdownMenuTrigger
								render={
									<button
										type="button"
										className="inline-flex h-8 max-w-52 items-center gap-1 rounded-lg border border-border bg-background px-2.5 text-xs font-medium text-foreground hover:bg-muted"
									/>
								}
							>
								<span className="truncate">{IMAGE_HOST_PROVIDER_LABELS[host.provider]}</span>
								<ChevronsUpDownIcon className="size-3 shrink-0 opacity-70" />
							</DropdownMenuTrigger>
							<DropdownMenuContent align="end" sideOffset={6} className="w-44 min-w-44">
								<DropdownMenuRadioGroup
									value={host.provider}
									onValueChange={(next) => {
										if (isProvider(next)) {
											host.setProvider(next);
										}
									}}
								>
									{IMAGE_HOST_PROVIDERS.map((provider) => (
										<DropdownMenuRadioItem key={provider} value={provider} className="text-xs">
											{IMAGE_HOST_PROVIDER_LABELS[provider]}
										</DropdownMenuRadioItem>
									))}
								</DropdownMenuRadioGroup>
							</DropdownMenuContent>
						</DropdownMenu>
					}
				/>
				{host.provider === "see" ? (
					<CredentialRow
						title="API Token"
						description={docsLink("see", "密钥只保存在本机浏览器中。")}
						value={host.seeToken}
						onChange={host.setSeeToken}
					/>
				) : null}
				{host.provider === "imgbb" ? (
					<CredentialRow
						title="API Key"
						description={docsLink(
							"imgbb",
							"密钥只保存在本机浏览器中。若出现错误 103，多半是当前网络被 ImgBB 限制，可换网络或改用其他图床。",
						)}
						value={host.imgbbKey}
						onChange={host.setImgbbKey}
					/>
				) : null}
				{host.provider === "imgur" ? (
					<CredentialRow
						title="Client ID"
						description={docsLink("imgur", "使用匿名上传的 Client ID，只保存在本机浏览器中。")}
						value={host.imgurClientId}
						onChange={host.setImgurClientId}
					/>
				) : null}
				{host.provider === "cloudinary" ? (
					<>
						<CredentialRow
							title="Cloud Name"
							description={docsLink(
								"cloudinary",
								"填写云名称，以及控制台里开启的 unsigned 上传预设。",
							)}
							value={host.cloudinaryCloudName}
							onChange={host.setCloudinaryCloudName}
							secret={false}
						/>
						<CredentialRow
							title="Upload Preset"
							value={host.cloudinaryUploadPreset}
							onChange={host.setCloudinaryUploadPreset}
							secret={false}
						/>
					</>
				) : null}
				{host.provider === "openimg" ? (
					<CredentialRow
						title="API Token"
						description={docsLink("openimg", "密钥只保存在本机浏览器中。")}
						value={host.openimgToken}
						onChange={host.setOpenimgToken}
					/>
				) : null}
				{host.provider === "github" ? (
					<>
						<CredentialRow
							title="Token"
							description={docsLink(
								"github",
								"密钥只保存在本机浏览器中。需要能写入仓库的 Contents 权限。仓库需公开，图片才能在预览和公众号里打开。",
							)}
							value={host.githubToken}
							onChange={host.setGithubToken}
							maxLength={255}
						/>
						<CredentialRow
							title="仓库"
							description="填写 owner/repo，也可以粘贴仓库地址。"
							value={host.githubRepo}
							onChange={host.setGithubRepo}
							secret={false}
							placeholder="owner/repo"
						/>
						<CredentialRow
							title="分支"
							value={host.githubBranch}
							onChange={host.setGithubBranch}
							secret={false}
							placeholder="main"
							maxLength={80}
						/>
						<CredentialRow
							title="目录"
							description="图片会上传到该目录下，并自动加上时间戳以免重名。留空则放到仓库根目录。"
							value={host.githubPath}
							onChange={host.setGithubPath}
							secret={false}
							placeholder="images"
						/>
						<SettingsRow
							title="链接格式"
							description="jsDelivr 在国内通常更快；也可以使用 GitHub 的原始地址。"
							control={
								<DropdownMenu>
									<DropdownMenuTrigger
										render={
											<button
												type="button"
												className="inline-flex h-8 max-w-52 items-center gap-1 rounded-lg border border-border bg-background px-2.5 text-xs font-medium text-foreground hover:bg-muted"
											/>
										}
									>
										<span className="truncate">{GITHUB_URL_STYLE_LABELS[host.githubUrlStyle]}</span>
										<ChevronsUpDownIcon className="size-3 shrink-0 opacity-70" />
									</DropdownMenuTrigger>
									<DropdownMenuContent align="end" sideOffset={6} className="w-36 min-w-36">
										<DropdownMenuRadioGroup
											value={host.githubUrlStyle}
											onValueChange={(next) => {
												if (isGithubUrlStyle(next)) {
													host.setGithubUrlStyle(next);
												}
											}}
										>
											{GITHUB_URL_STYLES.map((style) => (
												<DropdownMenuRadioItem key={style} value={style} className="text-xs">
													{GITHUB_URL_STYLE_LABELS[style]}
												</DropdownMenuRadioItem>
											))}
										</DropdownMenuRadioGroup>
									</DropdownMenuContent>
								</DropdownMenu>
							}
						/>
					</>
				) : null}
				{host.provider !== "none" ? (
					<SettingsRow
						title="测试上传"
						description="上传一张 1×1 的测试图片，用来确认当前配置可用。"
						control={
							<Button
								type="button"
								variant="outline"
								size="sm"
								disabled={!host.configured || testing}
								onClick={() => {
									void runTestUpload(host, setTesting);
								}}
							>
								{testing ? "正在上传…" : "测试上传"}
							</Button>
						}
					/>
				) : null}
			</SettingsCard>
		</SettingsShell>
	);
}

function CredentialRow({
	title,
	description,
	value,
	onChange,
	secret = true,
	placeholder,
	maxLength = 200,
}: {
	title: string;
	description?: ReactNode;
	value: string;
	onChange: (value: string) => void;
	secret?: boolean;
	placeholder?: string;
	maxLength?: number;
}) {
	return (
		<SettingsRow
			title={title}
			description={description}
			control={
				<Input
					type={secret ? "password" : "text"}
					value={value}
					placeholder={placeholder}
					autoComplete="off"
					spellCheck={false}
					maxLength={maxLength}
					className="h-8 w-52"
					onChange={(event) => {
						onChange(event.target.value);
					}}
				/>
			}
		/>
	);
}

function docsLink(provider: ImageHostProvider, text: string) {
	const docs = PROVIDER_DOCS[provider];
	if (!docs) {
		return text;
	}
	return (
		<>
			{text}{" "}
			<a
				href={docs.href}
				target="_blank"
				rel="noreferrer"
				className="text-foreground underline-offset-2 hover:underline"
			>
				{docs.label}
			</a>
		</>
	);
}

function isProvider(value: string): value is ImageHostProvider {
	return (IMAGE_HOST_PROVIDERS as readonly string[]).includes(value);
}

async function runTestUpload(
	host: ReturnType<typeof useImageHost>,
	setTesting: (value: boolean) => void,
): Promise<void> {
	setTesting(true);
	const toastId = toast.loading("正在测试上传…");
	try {
		const url = await uploadImage(createTestImageFile(), host);
		toast.success("测试上传成功", { id: toastId, description: url });
	} catch (error) {
		toast.error(error instanceof Error ? error.message : "测试上传失败", { id: toastId });
	} finally {
		setTesting(false);
	}
}
