import type { EditorView } from "@codemirror/view";
import type { Options, Plugin } from "prettier";
import { toast } from "sonner";

export type FormatLanguage = "markdown" | "css";

export type FormatResult =
	| { status: "formatted" }
	| { status: "unchanged" }
	| { status: "readonly" }
	| { status: "empty" }
	| { status: "unavailable" }
	| { status: "error"; message: string };

type FormatTarget = {
	view: EditorView;
	language: () => FormatLanguage;
	readOnly: () => boolean;
};

let currentTarget: FormatTarget | null = null;

export function registerFormatTarget(target: FormatTarget): () => void {
	currentTarget = target;
	return () => {
		if (currentTarget === target) {
			currentTarget = null;
		}
	};
}

export function canFormatCurrentDocument(): boolean {
	return currentTarget !== null && !currentTarget.readOnly();
}

export async function formatCurrentDocument(): Promise<FormatResult> {
	const target = currentTarget;
	if (!target) {
		return { status: "unavailable" };
	}
	if (target.readOnly()) {
		return { status: "readonly" };
	}

	const { view } = target;
	const source = view.state.doc.toString();
	if (source.trim() === "") {
		return { status: "empty" };
	}

	try {
		const formatted = await formatSource(source, target.language());
		if (view.state.doc.toString() !== source) {
			return { status: "error", message: "文档已更改，请再试一次" };
		}
		if (formatted === source) {
			return { status: "unchanged" };
		}
		const selection = view.state.selection.main;
		const nextLength = formatted.length;
		view.dispatch({
			changes: { from: 0, to: source.length, insert: formatted },
			selection: {
				anchor: Math.min(selection.anchor, nextLength),
				head: Math.min(selection.head, nextLength),
			},
		});
		return { status: "formatted" };
	} catch (error) {
		return {
			status: "error",
			message: error instanceof Error && error.message ? error.message : "格式化失败",
		};
	}
}

export async function formatCurrentDocumentAndNotify(): Promise<FormatResult> {
	const result = await formatCurrentDocument();
	if (result.status === "formatted") {
		toast.success("文档已格式化");
	} else if (result.status === "unchanged") {
		toast.success("已经是格式化后的内容");
	} else if (result.status === "readonly") {
		toast.error("只读文档无法格式化");
	} else if (result.status === "empty") {
		toast.error("没有可格式化的内容");
	} else if (result.status === "unavailable") {
		toast.error("编辑器还没有准备好");
	} else {
		toast.error(result.message);
	}
	return result;
}

async function formatSource(source: string, language: FormatLanguage): Promise<string> {
	const [{ default: prettier }, markdown, estree, postcss, babel, html] = await Promise.all([
		import("prettier/standalone"),
		import("prettier/plugins/markdown"),
		import("prettier/plugins/estree"),
		import("prettier/plugins/postcss"),
		import("prettier/plugins/babel"),
		import("prettier/plugins/html"),
	]);
	const plugins = [markdown, estree, postcss, babel, html] as Plugin[];
	const options: Options = {
		plugins,
		proseWrap: "preserve",
		endOfLine: "lf",
	};

	if (language === "css") {
		return prettier.format(source, { ...options, parser: "css" });
	}

	try {
		return await prettier.format(source, { ...options, parser: "mdx" });
	} catch (error) {
		try {
			return await prettier.format(source, { ...options, parser: "markdown" });
		} catch {
			throw error;
		}
	}
}
