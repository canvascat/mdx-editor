import { useMemo, useState } from "react";
import { CheckIcon, ChevronsUpDownIcon } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Input } from "@/components/ui/input";
import { listDetectedFallbackFonts, loadSystemFontFamilies } from "@/lib/local-fonts";

type FontPickerProps = {
	value: string | null;
	onChange: (font: string | null) => void;
	defaultPreviewFamily: string;
};

export function FontPicker({ value, onChange, defaultPreviewFamily }: FontPickerProps) {
	const [open, setOpen] = useState(false);
	const [query, setQuery] = useState("");
	const [fonts, setFonts] = useState<string[]>(listDetectedFallbackFonts);

	const filtered = useMemo(() => {
		const keyword = query.trim().toLowerCase();
		if (!keyword) {
			return fonts;
		}
		return fonts.filter((font) => font.toLowerCase().includes(keyword));
	}, [fonts, query]);

	const label = value ?? "默认";

	return (
		<Popover
			open={open}
			onOpenChange={(next) => {
				setOpen(next);
				if (next) {
					setQuery("");
					void loadSystemFontFamilies()
						.then((families) => {
							if (families && families.length > 0) {
								setFonts(families);
							}
						})
						.catch(() => {
							// Permission denied or the API is unavailable; keep the fallback list.
						});
				}
			}}
		>
			<PopoverTrigger
				render={
					<button
						type="button"
						className="inline-flex h-8 max-w-44 items-center gap-1 rounded-lg border border-border bg-background px-2.5 text-xs font-medium text-foreground hover:bg-muted"
						style={{ fontFamily: value ?? defaultPreviewFamily }}
					/>
				}
			>
				<span className="truncate">{label}</span>
				<ChevronsUpDownIcon className="size-3 shrink-0 opacity-70" />
			</PopoverTrigger>
			<PopoverContent align="end" sideOffset={6} className="flex w-64 flex-col overflow-hidden p-0">
				<div className="border-b border-border p-2">
					<Input
						value={query}
						onChange={(event) => {
							setQuery(event.target.value);
						}}
						placeholder="搜索字体"
						aria-label="搜索字体"
						className="h-7 text-xs"
					/>
				</div>
				<div className="max-h-64 overflow-y-auto p-1">
					<FontOption
						label="默认"
						previewFamily={defaultPreviewFamily}
						selected={value === null}
						onSelect={() => {
							onChange(null);
							setOpen(false);
						}}
					/>
					{filtered.map((font) => (
						<FontOption
							key={font}
							label={font}
							previewFamily={font}
							selected={value === font}
							onSelect={() => {
								onChange(font);
								setOpen(false);
							}}
						/>
					))}
					{filtered.length === 0 ? (
						<div className="px-2 py-6 text-center text-xs text-muted-foreground">
							没有匹配的字体
						</div>
					) : null}
				</div>
			</PopoverContent>
		</Popover>
	);
}

function FontOption({
	label,
	previewFamily,
	selected,
	onSelect,
}: {
	label: string;
	previewFamily: string;
	selected: boolean;
	onSelect: () => void;
}) {
	return (
		<button
			type="button"
			className="flex w-full items-center rounded-md px-2 py-1.5 text-left text-sm hover:bg-accent hover:text-accent-foreground"
			style={{ fontFamily: previewFamily }}
			onClick={onSelect}
		>
			<span className="min-w-0 flex-1 truncate">{label}</span>
			{selected ? <CheckIcon className="size-3.5 shrink-0 opacity-80" /> : null}
		</button>
	);
}
