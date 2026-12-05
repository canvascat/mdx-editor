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
] as const;

export type ImageHostProvider = (typeof IMAGE_HOST_PROVIDERS)[number];

export type ImageHostSettings = {
	provider: ImageHostProvider;
	seeToken: string;
	imgbbKey: string;
	imgurClientId: string;
	cloudinaryCloudName: string;
	cloudinaryUploadPreset: string;
	openimgToken: string;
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
};

export const IMAGE_HOST_PROVIDER_LABELS: Record<ImageHostProvider, string> = {
	none: "未配置",
	see: "S.EE（原 SM.MS）",
	imgbb: "ImgBB",
	imgur: "Imgur",
	cloudinary: "Cloudinary",
	openimg: "Openimg",
};

export const DEFAULT_IMAGE_HOST: ImageHostSettings = {
	provider: "none",
	seeToken: "",
	imgbbKey: "",
	imgurClientId: "",
	cloudinaryCloudName: "",
	cloudinaryUploadPreset: "",
	openimgToken: "",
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

export function useImageHost(): ImageHostContextValue {
	const value = useContext(ImageHostContext);
	if (!value) {
		throw new Error("useImageHost must be used within ImageHostProvider");
	}
	return value;
}

function readSecret(value: unknown, max = 200): string {
	if (typeof value !== "string") {
		return "";
	}
	const trimmed = value.trim();
	if (!trimmed || trimmed.length > max) {
		return "";
	}
	return trimmed;
}
