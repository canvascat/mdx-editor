import type { Frontmatter } from "satteri";

export type CompileSuccess = {
  html: string;
  frontmatter: Frontmatter | null;
};

export async function compileMarkdown(source: string): Promise<CompileSuccess> {
  const { markdownToHtml } = await import("satteri");
  const { html, frontmatter } = markdownToHtml(source, {
    features: {
      gfm: true,
      frontmatter: true,
      math: true,
    },
  });
  return { html, frontmatter };
}
