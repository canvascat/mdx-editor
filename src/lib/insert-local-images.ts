import type { EditorView } from "@codemirror/view";
import { toast } from "sonner";
import {
	isImageHostConfigured,
	requestOpenImageHostSettings,
	type ImageHostSettings,
} from "@/hooks/use-image-host";
import { getImageFiles, markdownImageTag, uploadImage } from "@/lib/image-host";

export type ImageInsertHost = {
	enabled: boolean;
	settings: ImageHostSettings;
};

export function handleImagePaste(
	event: ClipboardEvent,
	view: EditorView,
	host: ImageInsertHost,
): boolean {
	return handleImageTransfer(
		event,
		event.clipboardData,
		view,
		view.state.selection.main.head,
		host,
	);
}

export function handleImageDrop(
	event: DragEvent,
	view: EditorView,
	host: ImageInsertHost,
): boolean {
	const position =
		view.posAtCoords({ x: event.clientX, y: event.clientY }) ?? view.state.selection.main.head;
	return handleImageTransfer(event, event.dataTransfer, view, position, host);
}

export function handleImageDragOver(event: DragEvent, host: ImageInsertHost): boolean {
	if (!host.enabled || getImageFiles(event.dataTransfer).length === 0) {
		return false;
	}
	event.preventDefault();
	if (event.dataTransfer) {
		event.dataTransfer.dropEffect = "copy";
	}
	return true;
}

function handleImageTransfer(
	event: Event,
	data: DataTransfer | null,
	view: EditorView,
	position: number,
	host: ImageInsertHost,
): boolean {
	if (!host.enabled) {
		return false;
	}
	const files = getImageFiles(data);
	if (files.length === 0) {
		return false;
	}
	event.preventDefault();
	if (!isImageHostConfigured(host.settings)) {
		toast.warning("请先配置图床", {
			description: "插入本地图片前需要先选择图床并填写密钥。",
			action: {
				label: "去设置",
				onClick: () => {
					requestOpenImageHostSettings();
				},
			},
		});
		return true;
	}
	void insertUploadedImages(view, files, position, host.settings);
	return true;
}

async function insertUploadedImages(
	view: EditorView,
	files: File[],
	position: number,
	settings: ImageHostSettings,
): Promise<void> {
	const toastId = toast.loading(
		files.length > 1 ? `正在上传 ${files.length} 张图片…` : "正在上传图片…",
	);
	const tags: string[] = [];
	try {
		for (const file of files) {
			const url = await uploadImage(file, settings);
			tags.push(markdownImageTag(file, url));
		}
		const text = tags.join("\n");
		const from = Math.min(Math.max(position, 0), view.state.doc.length);
		view.dispatch({
			changes: { from, insert: text },
			selection: { anchor: from + text.length },
			scrollIntoView: true,
		});
		toast.success(files.length > 1 ? "图片已上传" : "图片已上传", { id: toastId });
	} catch (error) {
		const message = error instanceof Error ? error.message : "上传失败";
		toast.error(message, { id: toastId });
	}
}
