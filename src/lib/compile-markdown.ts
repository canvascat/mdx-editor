import type { Frontmatter } from "satteri";
import { renderBuiltinBlocks, rewriteBuiltinTags } from "@/lib/builtin-blocks";

export type CompileSuccess = {
	html: string;
	frontmatter: Frontmatter | null;
};

export async function compileMarkdown(source: string): Promise<CompileSuccess> {
	const { markdownToHtml } = await import("satteri");
	const { html, frontmatter } = markdownToHtml(rewriteBuiltinTags(source), {
		features: {
			gfm: true,
			frontmatter: true,
			math: true,
		},
	});
	return { html: await renderBuiltinBlocks(html), frontmatter };
}
