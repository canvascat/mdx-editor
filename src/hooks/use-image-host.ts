import { createContext, useContext } from "react";

export const IMAGE_HOST_STORAGE_KEY = "mdx-editor.image-host";
export const OPEN_IMAGE_HOST_SETTINGS_EVENT = "mdx-editor:open-image-host-settings";

export const IMAGE_HOST_PROVIDERS = [
	"none",
	"see",
	"imgbb",
	"imgur",
	"cloudinary",
	"openimg",
	"github",
] as const;

export const GITHUB_URL_STYLES = ["jsdelivr", "github"] as const;

export type GithubUrlStyle = (typeof GITHUB_URL_STYLES)[number];

export type ImageHostProvider = (typeof IMAGE_HOST_PROVIDERS)[number];

export type ImageHostSettings = {
	provider: ImageHostProvider;
	seeToken: string;
	imgbbKey: string;
	imgurClientId: string;
	cloudinaryCloudName: string;
	cloudinaryUploadPreset: string;
	openimgToken: string;
	githubToken: string;
	githubRepo: string;
	githubBranch: string;
	githubPath: string;
	githubUrlStyle: GithubUrlStyle;
};

export type ImageHostContextValue = ImageHostSettings & {
	configured: boolean;
	setProvider: (provider: ImageHostProvider) => void;
	setSeeToken: (value: string) => void;
	setImgbbKey: (value: string) => void;
	setImgurClientId: (value: string) => void;
	setCloudinaryCloudName: (value: string) => void;
	setCloudinaryUploadPreset: (value: string) => void;
	setOpenimgToken: (value: string) => void;
	setGithubToken: (value: string) => void;
	setGithubRepo: (value: string) => void;
	setGithubBranch: (value: string) => void;
	setGithubPath: (value: string) => void;
	setGithubUrlStyle: (value: GithubUrlStyle) => void;
};

export const IMAGE_HOST_PROVIDER_LABELS: Record<ImageHostProvider, string> = {
	none: "未配置",
	see: "S.EE（原 SM.MS）",
	imgbb: "ImgBB",
	imgur: "Imgur",
	cloudinary: "Cloudinary",
	openimg: "Openimg",
	github: "GitHub",
};

export const GITHUB_URL_STYLE_LABELS: Record<GithubUrlStyle, string> = {
	jsdelivr: "jsDelivr",
	github: "GitHub Raw",
};

export const IMAGE_HOST_PROVIDER_SHORT_LABELS: Record<ImageHostProvider, string> = {
	none: "未配置",
	see: "S.EE",
	imgbb: "ImgBB",
	imgur: "Imgur",
	cloudinary: "Cloudinary",
	openimg: "Openimg",
	github: "GitHub",
};

export const DEFAULT_IMAGE_HOST: ImageHostSettings = {
	provider: "none",
	seeToken: "",
	imgbbKey: "",
	imgurClientId: "",
	cloudinaryCloudName: "",
	cloudinaryUploadPreset: "",
	openimgToken: "",
	githubToken: "",
	githubRepo: "",
	githubBranch: "main",
	githubPath: "images",
	githubUrlStyle: "jsdelivr",
};

export const ImageHostContext = createContext<ImageHostContextValue | null>(null);

export function isImageHostProvider(value: unknown): value is ImageHostProvider {
	return typeof value === "string" && (IMAGE_HOST_PROVIDERS as readonly string[]).includes(value);
}

export function isImageHostConfigured(settings: ImageHostSettings): boolean {
	switch (settings.provider) {
		case "see":
			return settings.seeToken.trim().length > 0;
		case "imgbb":
			return settings.imgbbKey.trim().length > 0;
		case "imgur":
			return settings.imgurClientId.trim().length > 0;
		case "cloudinary":
			return (
				settings.cloudinaryCloudName.trim().length > 0 &&
				settings.cloudinaryUploadPreset.trim().length > 0
			);
		case "openimg":
			return settings.openimgToken.trim().length > 0;
		case "github":
			return (
				settings.githubToken.trim().length > 0 && Boolean(parseGithubRepo(settings.githubRepo))
			);
		default:
			return false;
	}
}

export function readStoredImageHost(): ImageHostSettings {
	try {
		const raw = localStorage.getItem(IMAGE_HOST_STORAGE_KEY);
		if (!raw) {
			return DEFAULT_IMAGE_HOST;
		}
		const value: unknown = JSON.parse(raw);
		if (!value || typeof value !== "object") {
			return DEFAULT_IMAGE_HOST;
		}
		const record = value as Record<string, unknown>;
		return {
			provider: isImageHostProvider(record.provider) ? record.provider : "none",
			seeToken: readSecret(record.seeToken),
			imgbbKey: readSecret(record.imgbbKey),
			imgurClientId: readSecret(record.imgurClientId),
			cloudinaryCloudName: readSecret(record.cloudinaryCloudName, 80),
			cloudinaryUploadPreset: readSecret(record.cloudinaryUploadPreset, 80),
			openimgToken: readSecret(record.openimgToken),
			githubToken: readSecret(record.githubToken, 255),
			githubRepo: readSecret(record.githubRepo, 120),
			githubBranch: readSecret(record.githubBranch, 80) || "main",
			githubPath:
				typeof record.githubPath === "string" ? readSecret(record.githubPath, 200, true) : "images",
			githubUrlStyle: isGithubUrlStyle(record.githubUrlStyle) ? record.githubUrlStyle : "jsdelivr",
		};
	} catch {
		return DEFAULT_IMAGE_HOST;
	}
}

export function persistImageHost(settings: ImageHostSettings): void {
	try {
		localStorage.setItem(IMAGE_HOST_STORAGE_KEY, JSON.stringify(settings));
	} catch {
		// Private mode or disabled storage can throw.
	}
}

export function requestOpenImageHostSettings(): void {
	window.dispatchEvent(new Event(OPEN_IMAGE_HOST_SETTINGS_EVENT));
}

export function getImageHostStatusLabel(
	settings: ImageHostSettings & { configured: boolean },
): string {
	const name = IMAGE_HOST_PROVIDER_SHORT_LABELS[settings.provider];
	if (settings.provider === "none") {
		return "图床：未配置";
	}
	if (!settings.configured) {
		return `图床：${name} · 未完成配置`;
	}
	if (settings.provider === "github") {
		const parsed = parseGithubRepo(settings.githubRepo);
		const repo = parsed ? `${parsed.owner}/${parsed.repo}` : settings.githubRepo.trim();
		return `图床：GitHub · ${repo}`;
	}
	if (settings.provider === "cloudinary") {
		return `图床：Cloudinary · ${settings.cloudinaryCloudName.trim()}`;
	}
	return `图床：${name}`;
}

export function getImageHostStatusTitle(
	settings: ImageHostSettings & { configured: boolean },
): string {
	if (settings.provider === "none") {
		return "尚未配置图床。点击打开设置。";
	}
	const name = IMAGE_HOST_PROVIDER_LABELS[settings.provider];
	if (!settings.configured) {
		return `${name} 尚未完成配置。点击打开设置。`;
	}
	if (settings.provider === "github") {
		const parsed = parseGithubRepo(settings.githubRepo);
		const repo = parsed ? `${parsed.owner}/${parsed.repo}` : settings.githubRepo.trim();
		const branch = settings.githubBranch.trim() || "main";
		const path = settings.githubPath.trim() || "仓库根目录";
		const style = GITHUB_URL_STYLE_LABELS[settings.githubUrlStyle];
		return `${name} · ${repo} · ${branch} · ${path} · ${style}\n点击打开图床设置`;
	}
	if (settings.provider === "cloudinary") {
		return `${name} · ${settings.cloudinaryCloudName.trim()}\n点击打开图床设置`;
	}
	return `当前图床：${name}\n点击打开图床设置`;
}

export function useImageHost(): ImageHostContextValue {
	const value = useContext(ImageHostContext);
	if (!value) {
		throw new Error("useImageHost must be used within ImageHostProvider");
	}
	return value;
}

export function isGithubUrlStyle(value: unknown): value is GithubUrlStyle {
	return typeof value === "string" && (GITHUB_URL_STYLES as readonly string[]).includes(value);
}

export function parseGithubRepo(value: string): { owner: string; repo: string } | null {
	const trimmed = value
		.trim()
		.replace(/^https?:\/\/github\.com\//i, "")
		.replace(/\.git$/i, "")
		.replace(/\/+$/, "");
	const match = /^([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)$/.exec(trimmed);
	if (!match) {
		return null;
	}
	return { owner: match[1], repo: match[2] };
}

function readSecret(value: unknown, max = 200, allowEmpty = false): string {
	if (typeof value !== "string") {
		return "";
	}
	const trimmed = value.trim();
	if (trimmed.length > max) {
		return "";
	}
	if (!trimmed && !allowEmpty) {
		return "";
	}
	return trimmed;
}
