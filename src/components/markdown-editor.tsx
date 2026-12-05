import { useEffect, useRef } from "react";
import { css } from "@codemirror/lang-css";
import { markdown } from "@codemirror/lang-markdown";
import { languages } from "@codemirror/language-data";
import { Compartment, EditorState, Prec } from "@codemirror/state";
import { EditorView, keymap } from "@codemirror/view";
import { useImageHost, type ImageHostSettings } from "@/hooks/use-image-host";
import { useTypography } from "@/hooks/use-typography";
import { editorSetup } from "@/lib/editor-setup";
import { formatCurrentDocumentAndNotify, registerFormatTarget } from "@/lib/format-document";
import { handleImageDragOver, handleImageDrop, handleImagePaste } from "@/lib/insert-local-images";

const editorTheme = EditorView.theme({
	"&": {
		height: "100%",
		fontSize: "var(--app-code-font-size, 14px)",
		backgroundColor: "var(--background)",
		color: "var(--foreground)",
	},
	"&.cm-editor": {
		height: "100%",
	},
	".cm-scroller": {
		overflow: "auto",
		fontFamily: "var(--app-code-font, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace)",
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
	onScrollElement?: (element: HTMLElement | null) => void;
};

export function MarkdownEditor({
	value,
	onChange,
	language = "markdown",
	readOnly = false,
	onScrollElement,
}: MarkdownEditorProps) {
	const { codeWordWrap } = useTypography();
	const imageHost = useImageHost();
	const parentRef = useRef<HTMLDivElement>(null);
	const viewRef = useRef<EditorView | null>(null);
	const onChangeRef = useRef(onChange);
	const onScrollElementRef = useRef(onScrollElement);
	const imageHostRef = useRef({
		enabled: language === "markdown" && !readOnly,
		settings: imageHostSettings(imageHost),
	});
	const initialValueRef = useRef(value);
	const languageCompartmentRef = useRef(new Compartment());
	const readOnlyCompartmentRef = useRef(new Compartment());
	const wrapCompartmentRef = useRef(new Compartment());
	const initialLanguageRef = useRef(language);
	const initialReadOnlyRef = useRef(readOnly);
	const initialWrapRef = useRef(codeWordWrap);
	const languageRef = useRef(language);
	const readOnlyRef = useRef(readOnly);

	useEffect(() => {
		onChangeRef.current = onChange;
	}, [onChange]);

	useEffect(() => {
		onScrollElementRef.current = onScrollElement;
	}, [onScrollElement]);

	useEffect(() => {
		languageRef.current = language;
		readOnlyRef.current = readOnly;
	}, [language, readOnly]);

	useEffect(() => {
		imageHostRef.current = {
			enabled: language === "markdown" && !readOnly,
			settings: imageHostSettings(imageHost),
		};
	}, [imageHost, language, readOnly]);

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
					Prec.high(
						keymap.of([
							{
								key: "Shift-Alt-f",
								run: () => {
									void formatCurrentDocumentAndNotify();
									return true;
								},
							},
						]),
					),
					languageCompartmentRef.current.of(languageExtension(initialLanguageRef.current)),
					readOnlyCompartmentRef.current.of(readOnlyExtensions(initialReadOnlyRef.current)),
					wrapCompartmentRef.current.of(initialWrapRef.current ? EditorView.lineWrapping : []),
					editorTheme,
					EditorView.domEventHandlers({
						paste(event, view) {
							return handleImagePaste(event, view, imageHostRef.current);
						},
						drop(event, view) {
							return handleImageDrop(event, view, imageHostRef.current);
						},
						dragover(event) {
							return handleImageDragOver(event, imageHostRef.current);
						},
					}),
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
		onScrollElementRef.current?.(view.scrollDOM);
		const unregisterFormat = registerFormatTarget({
			view,
			language: () => languageRef.current,
			readOnly: () => readOnlyRef.current,
		});

		return () => {
			onScrollElementRef.current?.(null);
			unregisterFormat();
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
				wrapCompartmentRef.current.reconfigure(codeWordWrap ? EditorView.lineWrapping : []),
			],
		});
	}, [codeWordWrap, language, readOnly]);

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
}

function languageExtension(language: EditorLanguage) {
	return language === "css" ? css() : markdown({ codeLanguages: languages });
}

function readOnlyExtensions(readOnly: boolean) {
	return [EditorState.readOnly.of(readOnly), EditorView.editable.of(!readOnly)];
}

function imageHostSettings(host: ImageHostSettings): ImageHostSettings {
	return {
		provider: host.provider,
		seeToken: host.seeToken,
		imgbbKey: host.imgbbKey,
		imgurClientId: host.imgurClientId,
		cloudinaryCloudName: host.cloudinaryCloudName,
		cloudinaryUploadPreset: host.cloudinaryUploadPreset,
		openimgToken: host.openimgToken,
		githubToken: host.githubToken,
		githubRepo: host.githubRepo,
		githubBranch: host.githubBranch,
		githubPath: host.githubPath,
		githubUrlStyle: host.githubUrlStyle,
	};
}
