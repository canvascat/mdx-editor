import { createElement, type ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import type { Frontmatter } from "satteri";
import { renderBuiltinBlocks } from "@/lib/builtin-blocks";
import { BUILTIN_MDX_COMPONENT_NAMES, builtinMdxComponents } from "@/lib/builtin-mdx-components";

export type CompileSuccess = {
	html: string;
	frontmatter: Frontmatter | null;
};

const FEATURES = {
	gfm: true,
	frontmatter: true,
	math: true,
} as const;

const COMPONENT_LIST = BUILTIN_MDX_COMPONENT_NAMES.join("、");

type MdxModule = {
	default?: ComponentType<{ components?: typeof builtinMdxComponents }>;
};

export async function compileMarkdown(source: string): Promise<CompileSuccess> {
	const { mdxToJs, mdxToMdast } = await import("satteri");
	const { jsx, jsxs, Fragment } = await import("react/jsx-runtime");

	assertNoUserImports(source, mdxToMdast);

	const result = mdxToJs(source, {
		features: FEATURES,
		outputFormat: "function-body",
	});
	if (result instanceof Promise) {
		throw new Error("MDX 编译返回了异步结果，当前预览不支持异步插件。");
	}

	let exported: MdxModule;
	try {
		// Sätteri function-body output is meant to be run with `new Function`, same as official `evaluate()`.
		// eslint-disable-next-line no-implied-eval, @typescript-eslint/no-implied-eval -- see above
		const run = new Function(result.code) as (runtime: unknown) => MdxModule;
		exported = run({ jsx, jsxs, Fragment });
	} catch (error) {
		throw formatCompileError(error);
	}

	const Content = exported.default;
	if (!Content) {
		throw new Error("MDX 编译结果里没有默认组件。");
	}

	let html: string;
	try {
		html = renderToStaticMarkup(createElement(Content, { components: builtinMdxComponents }));
	} catch (error) {
		throw formatCompileError(error);
	}

	return { html: await renderBuiltinBlocks(html), frontmatter: result.frontmatter };
}

function assertNoUserImports(
	source: string,
	mdxToMdast: (typeof import("satteri"))["mdxToMdast"],
): void {
	const tree = mdxToMdast(source, { features: FEATURES, position: false });
	const imports: string[] = [];
	visit(tree, imports);
	if (imports.length === 0) {
		return;
	}
	const first = imports[0]?.trim().split("\n")[0] ?? "import";
	throw new Error(
		`暂不支持导入自定义模块（${first}）。当前可用的内置组件：${COMPONENT_LIST}。可以直接写 <QRCode /> 这类标签，无需 import。`,
	);
}

function visit(node: unknown, imports: string[]): void {
	if (!node || typeof node !== "object") {
		return;
	}
	const record = node as { type?: string; value?: string; children?: unknown[] };
	if (
		record.type === "mdxjsEsm" &&
		typeof record.value === "string" &&
		isDisallowedImport(record.value)
	) {
		imports.push(record.value);
		return;
	}
	if (Array.isArray(record.children)) {
		for (const child of record.children) {
			visit(child, imports);
		}
	}
}

function isDisallowedImport(value: string): boolean {
	return (
		/(?:^|[\r\n])\s*import\b/.test(value) || /(?:^|[\r\n])\s*export\s[\s\S]*?\bfrom\b/.test(value)
	);
}

function formatCompileError(error: unknown): Error {
	const message = error instanceof Error ? error.message : String(error);
	const missing = /Expected component `([^`]+)` to be defined/.exec(message);
	if (missing?.[1]) {
		return new Error(
			`未注册的组件 ${missing[1]}。当前内置组件：${COMPONENT_LIST}。暂不支持 import 自定义文件。`,
		);
	}
	return error instanceof Error ? error : new Error(message);
}
