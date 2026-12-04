export type DiffLineKind = "add" | "del" | "hunk" | "file" | "ctx";

export function diffLineKind(line: string): DiffLineKind {
	if (
		line.startsWith("+++") ||
		line.startsWith("---") ||
		line.startsWith("diff ") ||
		line.startsWith("index ")
	) {
		return "file";
	}
	if (line.startsWith("@@")) {
		return "hunk";
	}
	if (line.startsWith("+")) {
		return "add";
	}
	if (line.startsWith("-")) {
		return "del";
	}
	return "ctx";
}
