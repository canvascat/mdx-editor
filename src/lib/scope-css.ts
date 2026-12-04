export function scopeCss(cssText: string, scope: string): string {
	const cleaned = cssText.replace(/\/\*[\s\S]*?\*\//g, "").trim();
	if (!cleaned) {
		return "";
	}
	return scopeBlock(cleaned, scope);
}

function scopeBlock(cssText: string, scope: string): string {
	const rules: string[] = [];
	let rest = cssText.trim();
	while (rest) {
		if (rest.startsWith("@")) {
			const headerEnd = rest.indexOf("{");
			if (headerEnd === -1) {
				break;
			}
			const header = rest.slice(0, headerEnd).trim();
			const { body, end } = extractBlock(rest, headerEnd);
			if (
				header.startsWith("@media") ||
				header.startsWith("@supports") ||
				header.startsWith("@layer")
			) {
				const inner = scopeBlock(body, scope);
				rules.push(`${header} {\n${inner}\n}`);
			} else {
				rules.push(`${header} {${body}}`);
			}
			rest = rest.slice(end).trim();
			continue;
		}

		const divider = rest.indexOf("{");
		if (divider === -1) {
			break;
		}
		const selectors = rest
			.slice(0, divider)
			.split(",")
			.map((selector) => scopeSelector(selector.trim(), scope))
			.filter(Boolean)
			.join(", ");
		const { body, end } = extractBlock(rest, divider);
		if (selectors) {
			rules.push(`${selectors} {${body}}`);
		}
		rest = rest.slice(end).trim();
	}
	return rules.join("\n");
}

function extractBlock(cssText: string, openIndex: number): { body: string; end: number } {
	let depth = 0;
	for (let index = openIndex; index < cssText.length; index += 1) {
		const char = cssText[index];
		if (char === "{") {
			depth += 1;
		} else if (char === "}") {
			depth -= 1;
			if (depth === 0) {
				return {
					body: cssText.slice(openIndex + 1, index),
					end: index + 1,
				};
			}
		}
	}
	return { body: cssText.slice(openIndex + 1), end: cssText.length };
}

function scopeSelector(selector: string, scope: string): string {
	if (!selector) {
		return "";
	}
	if (selector === "&" || selector === ":scope") {
		return scope;
	}
	if (selector.startsWith("&")) {
		return `${scope}${selector.slice(1)}`;
	}
	if (
		selector.startsWith(scope) &&
		(selector.length === scope.length || isCombinator(selector[scope.length] ?? ""))
	) {
		return selector;
	}
	const rewritten = selector.replace(/^\.(?:markdown-preview|wechat-article)\b/, scope);
	if (rewritten !== selector) {
		return rewritten;
	}
	return `${scope} ${selector}`;
}

function isCombinator(char: string): boolean {
	return (
		char === " " ||
		char === "." ||
		char === "#" ||
		char === ":" ||
		char === "[" ||
		char === ">" ||
		char === "+" ||
		char === "~"
	);
}
