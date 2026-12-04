import {
	autocompletion,
	closeBrackets,
	closeBracketsKeymap,
	completionKeymap,
} from "@codemirror/autocomplete";
import { defaultKeymap, history, historyKeymap } from "@codemirror/commands";
import {
	bracketMatching,
	codeFolding,
	defaultHighlightStyle,
	foldGutter,
	foldKeymap,
	indentOnInput,
	syntaxHighlighting,
} from "@codemirror/language";
import { lintKeymap } from "@codemirror/lint";
import { highlightSelectionMatches, searchKeymap } from "@codemirror/search";
import { EditorState, type Extension, Prec } from "@codemirror/state";
import {
	crosshairCursor,
	drawSelection,
	dropCursor,
	EditorView,
	highlightActiveLine,
	highlightActiveLineGutter,
	highlightSpecialChars,
	keymap,
	lineNumbers,
	rectangularSelection,
} from "@codemirror/view";

const foldTheme = EditorView.theme({
	".cm-foldGutter": {
		width: "16px",
	},
	".cm-foldGutter .cm-gutterElement": {
		display: "flex",
		alignItems: "center",
		justifyContent: "center",
		padding: "0",
	},
	".cm-foldMarker": {
		display: "inline-flex",
		alignItems: "center",
		justifyContent: "center",
		width: "16px",
		height: "16px",
		borderRadius: "3px",
		color: "var(--muted-foreground)",
		cursor: "pointer",
		opacity: "0",
		transition: "opacity 120ms ease, color 120ms ease, background-color 120ms ease",
	},
	".cm-foldMarker-closed, .cm-gutters:hover .cm-foldMarker, .cm-activeLineGutter .cm-foldMarker": {
		opacity: "1",
	},
	".cm-foldMarker:hover": {
		color: "var(--foreground)",
		backgroundColor: "color-mix(in oklch, var(--muted) 80%, transparent)",
	},
	".cm-foldPlaceholder": {
		backgroundColor: "color-mix(in oklch, var(--muted) 70%, transparent)",
		border: "1px solid var(--border)",
		color: "var(--muted-foreground)",
		borderRadius: "4px",
		margin: "0 4px",
		padding: "0 6px",
		fontFamily: "inherit",
		fontSize: "12px",
		lineHeight: "1.4",
		verticalAlign: "middle",
		cursor: "pointer",
	},
	".cm-foldPlaceholder:hover": {
		color: "var(--foreground)",
		backgroundColor: "var(--muted)",
	},
});

function foldMarker(open: boolean): HTMLElement {
	const marker = document.createElement("span");
	marker.className = open
		? "cm-foldMarker cm-foldMarker-open"
		: "cm-foldMarker cm-foldMarker-closed";
	marker.title = open ? "折叠" : "展开";
	marker.setAttribute("aria-label", marker.title);
	marker.append(chevronIcon(open));
	return marker;
}

function chevronIcon(open: boolean): SVGSVGElement {
	const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
	svg.setAttribute("viewBox", "0 0 24 24");
	svg.setAttribute("width", "14");
	svg.setAttribute("height", "14");
	svg.setAttribute("fill", "none");
	svg.setAttribute("stroke", "currentColor");
	svg.setAttribute("stroke-width", "2");
	svg.setAttribute("stroke-linecap", "round");
	svg.setAttribute("stroke-linejoin", "round");
	svg.setAttribute("aria-hidden", "true");
	const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
	path.setAttribute("d", open ? "m6 9 6 6 6-6" : "m9 18 6-6-6-6");
	svg.append(path);
	return svg;
}

function editorFolding(): Extension {
	return [
		foldGutter({
			markerDOM: foldMarker,
		}),
		codeFolding({
			placeholderDOM(_view, onclick) {
				const element = document.createElement("span");
				element.className = "cm-foldPlaceholder";
				element.textContent = "…";
				element.setAttribute("aria-label", "已折叠的内容");
				element.title = "展开";
				element.onclick = onclick;
				return element;
			},
		}),
		foldTheme,
	];
}

export const editorSetup: Extension = [
	Prec.high(editorFolding()),
	lineNumbers(),
	highlightActiveLineGutter(),
	highlightSpecialChars(),
	history(),
	drawSelection(),
	dropCursor(),
	EditorState.allowMultipleSelections.of(true),
	indentOnInput(),
	syntaxHighlighting(defaultHighlightStyle, { fallback: true }),
	bracketMatching(),
	closeBrackets(),
	autocompletion(),
	rectangularSelection(),
	crosshairCursor(),
	highlightActiveLine(),
	highlightSelectionMatches(),
	keymap.of([
		...closeBracketsKeymap,
		...defaultKeymap,
		...searchKeymap,
		...historyKeymap,
		...foldKeymap,
		...completionKeymap,
		...lintKeymap,
	]),
];
