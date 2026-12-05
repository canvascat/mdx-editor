export function attachSyncScroll(first: HTMLElement, second: HTMLElement): () => void {
	let locked: "first" | "second" | null = null;
	let unlockTimer = 0;

	const onFirst = () => {
		sync("first", first, second);
	};
	const onSecond = () => {
		sync("second", second, first);
	};

	function sync(origin: "first" | "second", source: HTMLElement, target: HTMLElement): void {
		if (locked && locked !== origin) {
			return;
		}
		locked = origin;
		setScrollRatio(target, getScrollRatio(source));
		window.clearTimeout(unlockTimer);
		unlockTimer = window.setTimeout(() => {
			locked = null;
		}, 80);
	}

	first.addEventListener("scroll", onFirst, { passive: true });
	second.addEventListener("scroll", onSecond, { passive: true });

	return () => {
		first.removeEventListener("scroll", onFirst);
		second.removeEventListener("scroll", onSecond);
		window.clearTimeout(unlockTimer);
		locked = null;
	};
}

function getScrollRatio(element: HTMLElement): number {
	const max = element.scrollHeight - element.clientHeight;
	if (max <= 0) {
		return 0;
	}
	return element.scrollTop / max;
}

function setScrollRatio(element: HTMLElement, ratio: number): void {
	const max = element.scrollHeight - element.clientHeight;
	if (max <= 0) {
		return;
	}
	element.scrollTop = max * clamp(ratio, 0, 1);
}

function clamp(value: number, min: number, max: number): number {
	return Math.min(max, Math.max(min, value));
}
