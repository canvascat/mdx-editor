export const FALLBACK_FONTS = [
	"Academy Engraved LET",
	"Andale Mono",
	"Arial",
	"Arial Unicode MS",
	"Avenir",
	"Avenir Next",
	"Baoli SC",
	"Baoli TC",
	"Baskerville",
	"Bodoni 72",
	"Cascadia Code",
	"Cascadia Mono",
	"Comic Sans MS",
	"Consolas",
	"Courier New",
	"DengXian",
	"FangSong",
	"Fira Code",
	"Fira Mono",
	"Futura",
	"GB18030 Bitmap",
	"Geneva",
	"Georgia",
	"Hei",
	"Heiti SC",
	"Heiti TC",
	"Helvetica",
	"Helvetica Neue",
	"Hiragino Maru Gothic ProN",
	"Hiragino Mincho ProN",
	"Hiragino Sans",
	"Hiragino Sans GB",
	"IBM Plex Mono",
	"IBM Plex Sans",
	"IBM Plex Sans SC",
	"Impact",
	"Inconsolata",
	"Iosevka",
	"JetBrains Mono",
	"Kai",
	"Kaiti SC",
	"Kaiti TC",
	"KaiTi",
	"Lantinghei SC",
	"Lantinghei TC",
	"Libian SC",
	"Libian TC",
	"LiHei Pro",
	"LiSong Pro",
	"Lucida Grande",
	"Luminari",
	"LXGW WenKai",
	"LXGW WenKai GB",
	"LXGW WenKai Mono",
	"LXGW WenKai Screen",
	"Menlo",
	"Microsoft JhengHei",
	"Microsoft YaHei",
	"Microsoft YaHei UI",
	"Monaco",
	"Noto Sans Mono",
	"Noto Sans SC",
	"Noto Sans TC",
	"Noto Serif SC",
	"Noto Serif TC",
	"Optima",
	"Palatino",
	"Palatino Linotype",
	"PingFang HK",
	"PingFang SC",
	"PingFang TC",
	"PT Mono",
	"PT Sans",
	"PT Serif",
	"Sarasa Gothic SC",
	"Sarasa Mono SC",
	"Sarasa UI SC",
	"SF Compact",
	"SF Mono",
	"SF Pro",
	"SF Pro Display",
	"SF Pro Text",
	"SimHei",
	"SimSun",
	"Songti SC",
	"Songti TC",
	"Source Code Pro",
	"Source Han Sans SC",
	"Source Han Serif SC",
	"STFangsong",
	"STHeiti",
	"STKaiti",
	"STSong",
	"Tahoma",
	"Times New Roman",
	"Ubuntu Mono",
	"Verdana",
	"Wawati SC",
	"Wawati TC",
	"Xingkai SC",
	"Xingkai TC",
	"Yuanti SC",
	"Yuanti TC",
	"YuGothic",
	"YuMincho",
] as const;

const DETECT_SAMPLE = "mmmmmmmmmmlli ABCDEFG 汉字字体测试";
const DETECT_BASELINES = ["monospace", "serif", "sans-serif"] as const;

export function isFontInstalled(family: string): boolean {
	if (typeof document === "undefined") {
		return false;
	}
	const canvas = document.createElement("canvas");
	const context = canvas.getContext("2d");
	if (!context) {
		return false;
	}
	const quoted = quoteFontFamily(family);
	return DETECT_BASELINES.some((baseline) => {
		context.font = `16px ${baseline}`;
		const fallbackWidth = context.measureText(DETECT_SAMPLE).width;
		context.font = `16px ${quoted}, ${baseline}`;
		return context.measureText(DETECT_SAMPLE).width !== fallbackWidth;
	});
}

export function quoteFontFamily(family: string): string {
	return `"${family.replaceAll('"', '\\"')}"`;
}

let cachedFallbackFonts: string[] | null = null;

export function listDetectedFallbackFonts(): string[] {
	if (cachedFallbackFonts) {
		return cachedFallbackFonts;
	}
	cachedFallbackFonts = FALLBACK_FONTS.filter((family) => isFontInstalled(family));
	return cachedFallbackFonts;
}

type LocalFontData = {
	family: string;
};

export async function querySystemFontFamilies(): Promise<string[] | null> {
	const queryLocalFonts = (
		window as Window & {
			queryLocalFonts?: () => Promise<LocalFontData[]>;
		}
	).queryLocalFonts;
	if (typeof queryLocalFonts !== "function") {
		return null;
	}
	const fonts = await queryLocalFonts();
	const families = new Set<string>();
	for (const font of fonts) {
		const family = font.family.trim();
		if (family) {
			families.add(family);
		}
	}
	return [...families].sort((a, b) => a.localeCompare(b, "zh-Hans-CN"));
}

let cachedSystemFonts: string[] | null = null;
let pendingSystemFonts: Promise<string[] | null> | null = null;

export function loadSystemFontFamilies(): Promise<string[] | null> {
	if (cachedSystemFonts) {
		return Promise.resolve(cachedSystemFonts);
	}
	if (pendingSystemFonts) {
		return pendingSystemFonts;
	}
	pendingSystemFonts = querySystemFontFamilies()
		.then((families) => {
			if (families && families.length > 0) {
				cachedSystemFonts = families;
			}
			return families;
		})
		.finally(() => {
			pendingSystemFonts = null;
		});
	return pendingSystemFonts;
}
