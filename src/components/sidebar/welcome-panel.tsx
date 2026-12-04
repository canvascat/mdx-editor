import { ScrollArea } from "@/components/ui/scroll-area";

export function WelcomePanel() {
	return (
		<ScrollArea className="h-full">
			<div className="space-y-4 px-3 py-3 text-xs leading-relaxed text-sidebar-foreground">
				<div>
					<h2 className="text-sm font-medium">欢迎使用 mdx-editor</h2>
					<p className="mt-1 text-muted-foreground">
						本地优先的 Markdown / MDX
						编辑器。左边写，右边实时预览，也可以把排好版的正文复制到微信公众号。
					</p>
				</div>
				<section className="space-y-1.5">
					<h3 className="font-medium">工作区</h3>
					<p className="text-muted-foreground">
						侧边栏里可以添加多个工作区，每个工作区是一个本地文件夹或文件。点开文件夹会展开目录树，支持新建、重命名和删除；编辑后约
						0.8 秒会自动保存，也可以用 <kbd className="rounded bg-muted px-1">Ctrl</kbd>/
						<kbd className="rounded bg-muted px-1">Cmd</kbd> +{" "}
						<kbd className="rounded bg-muted px-1">S</kbd> 立即保存。
					</p>
					<p className="text-muted-foreground">
						打开整个文件夹需要桌面版 Chrome 或
						Edge。其他浏览器会降级为打开单个文件，并用下载的方式保存。
					</p>
				</section>
				<section className="space-y-1.5">
					<h3 className="font-medium">主题和组件</h3>
					<p className="text-muted-foreground">
						点侧边栏的「主题」或「组件」，会在下方展开名称列表。把鼠标移到名称上可以看到说明；点名称会在编辑器里预览对应内容。内置主题和组件示例只读；自定义
						CSS 可以改。把组件写法写进正文，再点名称右侧的插入。用哪套排版，在右下角状态栏切换。
					</p>
				</section>
				<section className="space-y-1.5">
					<h3 className="font-medium">预览和复制</h3>
					<p className="text-muted-foreground">
						预览在隔离的 iframe
						里渲染，不受编辑器亮暗色影响。底部状态栏可以看到保存状态，右下角可以切换预览主题。编译完成后，可以用状态栏里的「复制到公众号」。
					</p>
				</section>
				<section className="space-y-1.5">
					<h3 className="font-medium">请注意</h3>
					<p className="text-muted-foreground">
						文章按 MDX 编译，可以直接写 <code>{"<QRCode />"}</code>、
						<code>{"<QRCodeBlock />"}</code>、<code>{"<CodeDiff />"}</code>{" "}
						这些内置组件。花括号里的表达式会作为 JavaScript 运行，暂不支持 import 自定义文件。
					</p>
				</section>
			</div>
		</ScrollArea>
	);
}
