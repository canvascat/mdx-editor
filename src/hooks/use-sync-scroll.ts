import { useEffect, useState } from "react";
import { attachSyncScroll } from "@/lib/sync-scroll";

export function useSyncScroll(): {
	setFirstElement: (element: HTMLElement | null) => void;
	setSecondElement: (element: HTMLElement | null) => void;
} {
	const [first, setFirst] = useState<HTMLElement | null>(null);
	const [second, setSecond] = useState<HTMLElement | null>(null);

	useEffect(() => {
		if (!first || !second || first === second) {
			return;
		}
		return attachSyncScroll(first, second);
	}, [first, second]);

	return {
		setFirstElement: setFirst,
		setSecondElement: setSecond,
	};
}
