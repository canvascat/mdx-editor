import calloutSource from "@/builtins/callout.mdx?raw";
import diffSource from "@/builtins/diff.mdx?raw";
import imageSource from "@/builtins/image.mdx?raw";
import qrSource from "@/builtins/qr.mdx?raw";
import qrCardSource from "@/builtins/qr-card.mdx?raw";

export type BuiltinComponentExample = {
	id: string;
	name: string;
	description: string;
	snippet: string;
	source: string;
};

export const BUILTIN_COMPONENT_EXAMPLES: BuiltinComponentExample[] = [
	{
		id: "qr",
		name: "二维码",
		description: "内置 MDX 组件。加上 title 或改用 QRCodeBlock 会排成卡片。",
		snippet: '<QRCode url="https://example.com" />\n',
		source: qrSource,
	},
	{
		id: "qr-card",
		name: "二维码卡片",
		description: "带标题的二维码卡片。",
		snippet: '<QRCodeBlock url="https://example.com" text="示例" />\n',
		source: qrCardSource,
	},
	{
		id: "diff",
		name: "代码对比",
		description: "用 code 属性传入 diff 文本，避免里面的 + / - 被当成列表。",
		snippet: "<CodeDiff code={`- 旧的一行\n+ 新的一行`} />\n",
		source: diffSource,
	},
	{
		id: "callout",
		name: "提示块",
		description: "Markdown 写法，支持 tip、note、warning、error、success、question 等。",
		snippet: "> [!tip] 标题可选\n> 在这里写提示内容。\n",
		source: calloutSource,
	},
	{
		id: "image",
		name: "图片说明",
		description: "在 alt 里用 说明|宽x高 同时设置题注和尺寸。",
		snippet: "![说明|320x200](./image.png)\n",
		source: imageSource,
	},
];

export function getBuiltinComponentExample(id: string): BuiltinComponentExample {
	return BUILTIN_COMPONENT_EXAMPLES.find((item) => item.id === id) ?? BUILTIN_COMPONENT_EXAMPLES[0];
}
