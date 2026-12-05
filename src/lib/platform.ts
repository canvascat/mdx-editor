export function isApplePlatform(): boolean {
	if (typeof navigator === "undefined") {
		return false;
	}
	return /mac|iphone|ipad|ipod/i.test(navigator.platform) || /mac os/i.test(navigator.userAgent);
}
