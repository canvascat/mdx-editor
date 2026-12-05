import { ChevronDownIcon, DownloadIcon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
	buildStandaloneArticleHtml,
	downloadTextFile,
	getExportFileName,
	printArticleAsPdf,
} from "@/lib/preview-html";

type ExportMenuProps = {
	source: string;
	sourceName: string;
	sourceLanguage: "markdown" | "css";
	previewHtml: string;
	previewCss: string;
	previewReady: boolean;
};

export function ExportMenu({
	source,
	sourceName,
	sourceLanguage,
	previewHtml,
	previewCss,
	previewReady,
}: ExportMenuProps) {
	const [pending, setPending] = useState<"markdown" | "html" | "pdf" | null>(null);
	const sourceLabel = sourceLanguage === "css" ? "导出 CSS" : "导出 Markdown";
	const sourceExtension = sourceLanguage === "css" ? "css" : sourceFileExtension(sourceName);
	const previewDisabled = pending !== null || !previewReady || !previewHtml.trim();
	const sourceDisabled = pending !== null || !source.trim();

	async function runExport(kind: "markdown" | "html" | "pdf") {
		if (pending) {
			return;
		}
		setPending(kind);
		try {
			if (kind === "markdown") {
				const filename = getExportFileName(sourceName, sourceExtension);
				const mime = sourceLanguage === "css" ? "text/css" : "text/markdown";
				downloadTextFile(filename, source, mime);
				toast.success(`已下载 ${filename}`);
				return;
			}
			const title =
				getExportFileName(sourceName, sourceExtension).replace(/\.[^.]+$/, "") || "未命名";
			if (kind === "html") {
				const filename = getExportFileName(sourceName, "html");
				const html = await buildStandaloneArticleHtml({
					html: previewHtml,
					css: previewCss,
					title,
				});
				downloadTextFile(filename, html, "text/html");
				toast.success(`已下载 ${filename}`);
				return;
			}
			await printArticleAsPdf({
				html: previewHtml,
				css: previewCss,
				title,
			});
			toast.success("请在打印对话框中选择「另存为 PDF」");
		} catch (error) {
			const message = error instanceof Error ? error.message : "导出失败";
			toast.error(message);
		} finally {
			setPending(null);
		}
	}

	return (
		<DropdownMenu>
			<DropdownMenuTrigger
				disabled={pending !== null}
				render={<Button variant="ghost" size="xs" disabled={pending !== null} />}
			>
				<DownloadIcon data-icon="inline-start" />
				{pending ? "正在导出" : "导出"}
				<ChevronDownIcon data-icon="inline-end" />
			</DropdownMenuTrigger>
			<DropdownMenuContent align="end" side="top" sideOffset={6} className="min-w-36">
				<DropdownMenuItem
					disabled={sourceDisabled}
					onClick={() => {
						void runExport("markdown");
					}}
				>
					{sourceLabel}
				</DropdownMenuItem>
				<DropdownMenuItem
					disabled={previewDisabled}
					onClick={() => {
						void runExport("html");
					}}
				>
					导出 HTML
				</DropdownMenuItem>
				<DropdownMenuItem
					disabled={previewDisabled}
					onClick={() => {
						void runExport("pdf");
					}}
				>
					导出 PDF
				</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}

function sourceFileExtension(name: string): string {
	const lower = name.trim().toLowerCase();
	if (lower.endsWith(".mdx")) {
		return "mdx";
	}
	if (lower.endsWith(".markdown")) {
		return "markdown";
	}
	return "md";
}
