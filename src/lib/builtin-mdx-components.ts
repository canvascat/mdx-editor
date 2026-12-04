import { CodeDiff, QRCode, QRCodeBlock } from "@/lib/mdx-components";

export const builtinMdxComponents = {
	QRCode,
	QRCodeBlock,
	CodeDiff,
};

export const BUILTIN_MDX_COMPONENT_NAMES = ["QRCode", "QRCodeBlock", "CodeDiff"] as const;
