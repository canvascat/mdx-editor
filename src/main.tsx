import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import { ThemeProvider } from "@/components/theme-provider";
import { TypographyProvider } from "@/components/typography-provider";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/sonner";
import "./index.css";

createRoot(document.getElementById("root")!).render(
	<StrictMode>
		<ThemeProvider>
			<TypographyProvider>
				<TooltipProvider>
					<App />
					<Toaster />
				</TooltipProvider>
			</TypographyProvider>
		</ThemeProvider>
	</StrictMode>,
);
