import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { ScrollArea } from "@/components/ui/scroll-area";

type MarkdownPreviewProps = {
	html: string;
	css?: string;
	error: string | null;
};

export function MarkdownPreview({ html, css, error }: MarkdownPreviewProps) {
	if (error) {
		return (
			<div className="p-4">
				<Alert variant="destructive">
					<AlertTitle>预览失败</AlertTitle>
					<AlertDescription>{error}</AlertDescription>
				</Alert>
			</div>
		);
	}

	return (
		<ScrollArea className="h-full">
			{css ? <style>{css}</style> : null}
			<div className="markdown-preview px-6 py-5" dangerouslySetInnerHTML={{ __html: html }} />
		</ScrollArea>
	);
}
