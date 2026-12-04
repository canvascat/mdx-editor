import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import { css } from "@codemirror/lang-css";
import { markdown } from "@codemirror/lang-markdown";
import { languages } from "@codemirror/language-data";
import { Compartment, EditorState } from "@codemirror/state";
import { EditorView } from "@codemirror/view";
import { editorSetup } from "@/lib/editor-setup";

const editorTheme = EditorView.theme({
	"&": {
		height: "100%",
		fontSize: "14px",
		backgroundColor: "var(--background)",
		color: "var(--foreground)",
	},
	"&.cm-editor": {
		height: "100%",
	},
	".cm-scroller": {
		overflow: "auto",
		fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
	},
	".cm-gutters": {
		backgroundColor: "var(--background)",
		color: "var(--muted-foreground)",
		borderRight: "1px solid var(--border)",
	},
	".cm-activeLine": {
		backgroundColor: "color-mix(in oklch, var(--muted) 80%, transparent)",
	},
	".cm-activeLineGutter": {
		backgroundColor: "color-mix(in oklch, var(--muted) 80%, transparent)",
	},
	".cm-cursor": {
		borderLeftColor: "var(--foreground)",
	},
	"&.cm-focused .cm-selectionBackground, .cm-selectionBackground": {
		backgroundColor: "color-mix(in oklch, var(--primary) 24%, transparent) !important",
	},
});

export type EditorLanguage = "markdown" | "css";

type MarkdownEditorProps = {
	value: string;
	onChange: (value: string) => void;
	language?: EditorLanguage;
	readOnly?: boolean;
};

export type MarkdownEditorHandle = {
	insertSnippet: (text: string) => void;
};

export const MarkdownEditor = forwardRef<MarkdownEditorHandle, MarkdownEditorProps>(
	function MarkdownEditor({ value, onChange, language = "markdown", readOnly = false }, ref) {
		const parentRef = useRef<HTMLDivElement>(null);
		const viewRef = useRef<EditorView | null>(null);
		const onChangeRef = useRef(onChange);
		const initialValueRef = useRef(value);
		const languageCompartmentRef = useRef(new Compartment());
		const readOnlyCompartmentRef = useRef(new Compartment());
		const initialLanguageRef = useRef(language);
		const initialReadOnlyRef = useRef(readOnly);

		useImperativeHandle(ref, () => ({
			insertSnippet(text: string) {
				const view = viewRef.current;
				if (!view || view.state.readOnly) {
					return;
				}
				const selection = view.state.selection.main;
				const insert = normalizeSnippet(view.state.doc.toString(), selection.from, text);
				view.dispatch({
					changes: { from: selection.from, to: selection.to, insert },
					selection: { anchor: selection.from + insert.length },
				});
				view.focus();
			},
		}));

		useEffect(() => {
			onChangeRef.current = onChange;
		}, [onChange]);

		useEffect(() => {
			const parent = parentRef.current;
			if (!parent) {
				return;
			}

			const view = new EditorView({
				state: EditorState.create({
					doc: initialValueRef.current,
					extensions: [
						editorSetup,
						languageCompartmentRef.current.of(languageExtension(initialLanguageRef.current)),
						readOnlyCompartmentRef.current.of(readOnlyExtensions(initialReadOnlyRef.current)),
						editorTheme,
						EditorView.lineWrapping,
						EditorView.updateListener.of((update) => {
							if (update.docChanged) {
								onChangeRef.current(update.state.doc.toString());
							}
						}),
					],
				}),
				parent,
			});
			viewRef.current = view;

			return () => {
				view.destroy();
				viewRef.current = null;
			};
		}, []);

		useEffect(() => {
			const view = viewRef.current;
			if (!view) {
				return;
			}
			view.dispatch({
				effects: [
					languageCompartmentRef.current.reconfigure(languageExtension(language)),
					readOnlyCompartmentRef.current.reconfigure(readOnlyExtensions(readOnly)),
				],
			});
		}, [language, readOnly]);

		useEffect(() => {
			const view = viewRef.current;
			if (!view) {
				return;
			}
			const current = view.state.doc.toString();
			if (current !== value) {
				view.dispatch({
					changes: { from: 0, to: current.length, insert: value },
				});
			}
		}, [value]);

		return <div ref={parentRef} className="h-full min-h-0 overflow-hidden" />;
	},
);

function languageExtension(language: EditorLanguage) {
	return language === "css" ? css() : markdown({ codeLanguages: languages });
}

function readOnlyExtensions(readOnly: boolean) {
	return [EditorState.readOnly.of(readOnly), EditorView.editable.of(!readOnly)];
}

function normalizeSnippet(doc: string, index: number, text: string): string {
	const snippet = text.replace(/^\n+/, "").replace(/\n+$/, "") + "\n";
	if (index === 0) {
		return snippet;
	}
	const prefix = doc.slice(0, index).endsWith("\n") ? "" : "\n";
	return `${prefix}${snippet}`;
}
