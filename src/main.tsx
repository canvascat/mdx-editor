import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import { ThemeProvider } from "@/components/theme-provider";
import { ImageHostProvider } from "@/components/image-host-provider";
import { ShortcutsProvider } from "@/components/shortcuts-provider";
import { TypographyProvider } from "@/components/typography-provider";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/sonner";
import "./index.css";

createRoot(document.getElementById("root")!).render(
	<StrictMode>
		<ThemeProvider>
			<TypographyProvider>
				<ShortcutsProvider>
					<ImageHostProvider>
						<TooltipProvider>
							<App />
							<Toaster />
						</TooltipProvider>
					</ImageHostProvider>
				</ShortcutsProvider>
			</TypographyProvider>
		</ThemeProvider>
	</StrictMode>,
);
