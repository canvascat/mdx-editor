import { isImageFileName } from "@/lib/file-system";
import {
	isImageHostConfigured,
	parseGithubRepo,
	type GithubUrlStyle,
	type ImageHostSettings,
} from "@/hooks/use-image-host";

const UPLOAD_TIMEOUT_MS = 30_000;

export class ImageHostError extends Error {
	constructor(message: string) {
		super(message);
		this.name = "ImageHostError";
	}
}

export function getImageFiles(data: DataTransfer | null): File[] {
	if (!data) {
		return [];
	}
	const files: File[] = [];
	const seen = new Set<File>();
	for (const file of Array.from(data.files)) {
		if (isImageFile(file) && !seen.has(file)) {
			seen.add(file);
			files.push(file);
		}
	}
	for (const item of Array.from(data.items)) {
		if (item.kind !== "file") {
			continue;
		}
		const file = item.getAsFile();
		if (file && isImageFile(file) && !seen.has(file)) {
			seen.add(file);
			files.push(file);
		}
	}
	return files;
}

export function isImageFile(file: File): boolean {
	if (file.type.startsWith("image/")) {
		return true;
	}
	return isImageFileName(file.name);
}

export function markdownImageTag(file: File, url: string): string {
	const alt = imageAlt(file.name);
	return `![${alt}](${url})`;
}

export async function uploadImage(file: File, settings: ImageHostSettings): Promise<string> {
	if (!isImageHostConfigured(settings)) {
		throw new ImageHostError("请先配置图床");
	}
	switch (settings.provider) {
		case "see":
			return uploadToSee(file, settings.seeToken);
		case "imgbb":
			return uploadToImgbb(file, settings.imgbbKey);
		case "imgur":
			return uploadToImgur(file, settings.imgurClientId);
		case "cloudinary":
			return uploadToCloudinary(
				file,
				settings.cloudinaryCloudName,
				settings.cloudinaryUploadPreset,
			);
		case "openimg":
			return uploadToOpenimg(file, settings.openimgToken);
		case "github":
			return uploadToGithub(file, settings);
		default:
			throw new ImageHostError("请先配置图床");
	}
}

export function createTestImageFile(): File {
	const bytes = Uint8Array.from(atob(TEST_PNG_BASE64), (char) => char.charCodeAt(0));
	return new File([bytes], "mdx-editor-test.png", { type: "image/png" });
}

function imageAlt(name: string): string {
	const base = name.replace(/\.[^.]+$/, "").trim();
	if (!base || /^image$/i.test(base) || /^blob$/i.test(base)) {
		return "image";
	}
	return base;
}

async function uploadToSee(file: File, token: string): Promise<string> {
	const body = new FormData();
	body.set("file", file, file.name);
	const payload = await requestJson("https://s.ee/api/v1/file/upload", {
		method: "POST",
		headers: { Authorization: bearer(token) },
		body,
	});
	const url = firstString(payload, ["data.url", "url"]);
	if (!url) {
		throw new ImageHostError(apiMessage(payload, "S.EE 上传失败"));
	}
	return url;
}

async function uploadToImgbb(file: File, key: string): Promise<string> {
	const body = new FormData();
	body.set("image", file, file.name);
	const endpoint = new URL("https://api.imgbb.com/1/upload");
	endpoint.searchParams.set("key", key.trim());
	const payload = await requestJson(endpoint.toString(), { method: "POST", body });
	const url = firstString(payload, ["data.url", "data.display_url", "url"]);
	if (!url) {
		throw new ImageHostError(apiMessage(payload, "ImgBB 上传失败"));
	}
	return url;
}

async function uploadToImgur(file: File, clientId: string): Promise<string> {
	const body = new FormData();
	body.set("image", file, file.name);
	const payload = await requestJson("https://api.imgur.com/3/image", {
		method: "POST",
		headers: { Authorization: `Client-ID ${clientId.trim()}` },
		body,
	});
	const url = firstString(payload, ["data.link", "data.url", "link"]);
	if (!url) {
		throw new ImageHostError(apiMessage(payload, "Imgur 上传失败"));
	}
	return url;
}

async function uploadToCloudinary(
	file: File,
	cloudName: string,
	uploadPreset: string,
): Promise<string> {
	const body = new FormData();
	body.set("file", file, file.name);
	body.set("upload_preset", uploadPreset.trim());
	const endpoint = `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName.trim())}/image/upload`;
	const payload = await requestJson(endpoint, { method: "POST", body });
	const url = firstString(payload, ["secure_url", "url"]);
	if (!url) {
		throw new ImageHostError(apiMessage(payload, "Cloudinary 上传失败"));
	}
	return url;
}

async function uploadToOpenimg(file: File, token: string): Promise<string> {
	const body = new FormData();
	body.set("file", file, file.name);
	const payload = await requestJson("https://openimg.io/api/upload", {
		method: "POST",
		headers: { Authorization: bearer(token) },
		body,
	});
	const url = firstString(payload, ["image.url", "image.short_url", "url"]);
	if (!url) {
		throw new ImageHostError(apiMessage(payload, "Openimg 上传失败"));
	}
	return url;
}

async function uploadToGithub(file: File, settings: ImageHostSettings): Promise<string> {
	const repo = parseGithubRepo(settings.githubRepo);
	if (!repo) {
		throw new ImageHostError("请填写 owner/repo 格式的仓库名");
	}
	const branch = settings.githubBranch.trim() || "main";
	const path = githubObjectPath(settings.githubPath, file.name);
	const content = await fileToBase64(file);
	const endpoint = `https://api.github.com/repos/${encodeURIComponent(repo.owner)}/${encodeURIComponent(repo.repo)}/contents/${encodePathSegments(path)}`;
	try {
		const payload = await requestJson(endpoint, {
			method: "PUT",
			headers: {
				Accept: "application/vnd.github+json",
				Authorization: bearer(settings.githubToken),
				"Content-Type": "application/json",
			},
			body: JSON.stringify({
				message: `upload ${path} from mdx-editor`,
				content,
				branch,
			}),
		});
		return githubPublicUrl(repo.owner, repo.repo, branch, path, settings.githubUrlStyle, payload);
	} catch (error) {
		throw mapGithubError(error);
	}
}

function githubPublicUrl(
	owner: string,
	repo: string,
	branch: string,
	path: string,
	style: GithubUrlStyle,
	payload: unknown,
): string {
	const encodedPath = encodePathSegments(path);
	if (style === "github") {
		const downloadUrl = firstString(payload, ["content.download_url"]);
		if (downloadUrl) {
			return downloadUrl;
		}
		return `https://raw.githubusercontent.com/${owner}/${repo}/${encodeURIComponent(branch)}/${encodedPath}`;
	}
	return `https://cdn.jsdelivr.net/gh/${owner}/${repo}@${encodeURIComponent(branch)}/${encodedPath}`;
}

function githubObjectPath(directory: string, fileName: string): string {
	const folder = directory.trim().replace(/^\/+|\/+$/g, "");
	const unique = `${timestampPrefix()}-${sanitizeFileName(fileName)}`;
	return folder ? `${folder}/${unique}` : unique;
}

function sanitizeFileName(name: string): string {
	const trimmed = name.trim() || "image.png";
	const cleaned = trimmed.replace(/[/\\?%*:|"<>]/g, "-").replace(/\s+/g, "-");
	return cleaned || "image.png";
}

function timestampPrefix(): string {
	const now = new Date();
	const pad = (value: number) => String(value).padStart(2, "0");
	const date = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}`;
	const time = `${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
	const random = Math.random().toString(36).slice(2, 6);
	return `${date}-${time}-${random}`;
}

function encodePathSegments(path: string): string {
	return path
		.split("/")
		.filter(Boolean)
		.map((segment) => encodeURIComponent(segment))
		.join("/");
}

async function fileToBase64(file: File): Promise<string> {
	const bytes = new Uint8Array(await file.arrayBuffer());
	let binary = "";
	const chunk = 0x8000;
	for (let index = 0; index < bytes.length; index += chunk) {
		binary += String.fromCharCode(...bytes.subarray(index, index + chunk));
	}
	return btoa(binary);
}

function mapGithubError(error: unknown): ImageHostError {
	if (!(error instanceof ImageHostError)) {
		return new ImageHostError(error instanceof Error ? error.message : "GitHub 上传失败");
	}
	const message = error.message;
	if (/bad credentials/i.test(message)) {
		return new ImageHostError("GitHub Token 无效或已过期");
	}
	if (/not found/i.test(message)) {
		return new ImageHostError("找不到仓库，或 Token 没有写入权限");
	}
	if (/resource not accessible by (personal access token|integration)/i.test(message)) {
		return new ImageHostError("Token 权限不足，需要能写入该仓库的 Contents 权限");
	}
	return error;
}

async function requestJson(url: string, init: RequestInit): Promise<unknown> {
	const controller = new AbortController();
	const timer = window.setTimeout(() => {
		controller.abort();
	}, UPLOAD_TIMEOUT_MS);
	try {
		const response = await fetch(url, {
			...init,
			signal: controller.signal,
			referrerPolicy: "no-referrer",
		});
		const text = await response.text();
		const payload = parseJson(text);
		if (!response.ok || isApiFailure(payload)) {
			throw new ImageHostError(apiMessage(payload, failureFallback(payload, response.status)));
		}
		return payload;
	} catch (error) {
		if (error instanceof ImageHostError) {
			throw error;
		}
		if (error instanceof DOMException && error.name === "AbortError") {
			throw new ImageHostError("上传超时，请稍后重试");
		}
		if (error instanceof TypeError) {
			throw new ImageHostError("无法连接图床，请检查网络或图床服务是否可用");
		}
		throw new ImageHostError(error instanceof Error ? error.message : "上传失败");
	} finally {
		window.clearTimeout(timer);
	}
}

function parseJson(text: string): unknown {
	if (!text.trim()) {
		return null;
	}
	try {
		return JSON.parse(text) as unknown;
	} catch {
		return { message: text.slice(0, 200) };
	}
}

function apiMessage(payload: unknown, fallback: string): string {
	if (isForbiddenError(payload)) {
		return "图床拒绝了这次上传（错误 103）。这通常是当前网络 IP 或账号被限制，可以换网络或密钥后再试，或改用其他图床。";
	}
	const message = firstText(payload, ["error.message", "error", "message", "msg"]);
	return message || fallback;
}

function failureFallback(payload: unknown, httpStatus: number): string {
	const status = getPath(payload, "status_code");
	if (typeof status === "number" && status >= 400) {
		return `上传失败（${status}）`;
	}
	return `上传失败（${httpStatus}）`;
}

function isApiFailure(payload: unknown): boolean {
	const success = getPath(payload, "success");
	if (success === false || success === 0) {
		return true;
	}
	const status = getPath(payload, "status_code");
	return typeof status === "number" && status >= 400;
}

function isForbiddenError(payload: unknown): boolean {
	const code = getPath(payload, "error.code");
	if (code === 103 || code === "103") {
		return true;
	}
	const message = firstText(payload, ["error.message", "message"]);
	return Boolean(message && /forbidden to use this website/i.test(message));
}

function firstText(payload: unknown, paths: string[]): string | null {
	for (const path of paths) {
		const value = getPath(payload, path);
		if (typeof value === "string" && value.trim()) {
			return value.trim();
		}
	}
	return null;
}

function firstString(payload: unknown, paths: string[]): string | null {
	for (const path of paths) {
		const value = getPath(payload, path);
		if (typeof value === "string" && /^https?:\/\//i.test(value.trim())) {
			return value.trim();
		}
	}
	return null;
}

function getPath(value: unknown, path: string): unknown {
	let current = value;
	for (const key of path.split(".")) {
		if (!current || typeof current !== "object") {
			return undefined;
		}
		current = (current as Record<string, unknown>)[key];
	}
	return current;
}

function bearer(token: string): string {
	const trimmed = token.trim();
	return trimmed.toLowerCase().startsWith("bearer ") ? trimmed : `Bearer ${trimmed}`;
}

const TEST_PNG_BASE64 =
	"iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
