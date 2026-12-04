import { useEffect, useState } from "react";
import { MarkdownEditor } from "@/components/markdown-editor";
import { MarkdownPreview } from "@/components/markdown-preview";
import { PwaToasts } from "@/components/pwa-toasts";
import { ThemeToggle } from "@/components/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import { compileMarkdown } from "@/lib/compile-markdown";
import { SAMPLE_DOCUMENT } from "@/lib/sample-document";

type PreviewState =
  | { status: "loading" }
  | { status: "ready"; html: string }
  | { status: "error"; message: string };

function App() {
  const [source, setSource] = useState(SAMPLE_DOCUMENT);
  const [preview, setPreview] = useState<PreviewState>({ status: "loading" });

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      void compileMarkdown(source)
        .then((result) => {
          if (!controller.signal.aborted) {
            setPreview({ status: "ready", html: result.html });
          }
        })
        .catch((error: unknown) => {
          if (!controller.signal.aborted) {
            const message = error instanceof Error ? error.message : "未知错误";
            setPreview({ status: "error", message });
          }
        });
    }, 200);

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [source]);

  return (
    <div className="flex h-svh min-h-0 flex-col bg-background">
      <PwaToasts />
      <header className="flex h-12 shrink-0 items-center justify-between gap-3 px-3">
        <div className="flex items-center gap-2">
          <h1 className="text-sm font-medium">mdx-editor</h1>
          <Badge variant="secondary">
            {preview.status === "loading"
              ? "编译中"
              : preview.status === "error"
                ? "出错"
                : "预览已更新"}
          </Badge>
        </div>
        <ThemeToggle />
      </header>
      <Separator />
      <div className="min-h-0 flex-1">
        <ResizablePanelGroup orientation="horizontal" className="h-full">
          <ResizablePanel defaultSize="50" minSize="20">
            <MarkdownEditor value={source} onChange={setSource} />
          </ResizablePanel>
          <ResizableHandle withHandle />
          <ResizablePanel defaultSize="50" minSize="20">
            <MarkdownPreview
              html={preview.status === "ready" ? preview.html : ""}
              error={preview.status === "error" ? preview.message : null}
            />
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>
    </div>
  );
}

export default App;
