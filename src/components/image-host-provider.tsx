import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import {
	IMAGE_HOST_STORAGE_KEY,
	ImageHostContext,
	isImageHostConfigured,
	persistImageHost,
	readStoredImageHost,
	type GithubUrlStyle,
	type ImageHostProvider as ImageHostProviderId,
	type ImageHostSettings,
} from "@/hooks/use-image-host";

export function ImageHostProvider({ children }: { children: ReactNode }) {
	const [settings, setSettings] = useState(readStoredImageHost);

	useEffect(() => {
		const onStorage = (event: StorageEvent) => {
			if (event.key === IMAGE_HOST_STORAGE_KEY) {
				setSettings(readStoredImageHost());
			}
		};
		window.addEventListener("storage", onStorage);
		return () => {
			window.removeEventListener("storage", onStorage);
		};
	}, []);

	const update = useCallback((patch: Partial<ImageHostSettings>) => {
		setSettings((current) => {
			const next = { ...current, ...patch };
			persistImageHost(next);
			return next;
		});
	}, []);

	const setProvider = useCallback(
		(provider: ImageHostProviderId) => {
			update({ provider });
		},
		[update],
	);
	const setSeeToken = useCallback(
		(seeToken: string) => {
			update({ seeToken });
		},
		[update],
	);
	const setImgbbKey = useCallback(
		(imgbbKey: string) => {
			update({ imgbbKey });
		},
		[update],
	);
	const setImgurClientId = useCallback(
		(imgurClientId: string) => {
			update({ imgurClientId });
		},
		[update],
	);
	const setCloudinaryCloudName = useCallback(
		(cloudinaryCloudName: string) => {
			update({ cloudinaryCloudName });
		},
		[update],
	);
	const setCloudinaryUploadPreset = useCallback(
		(cloudinaryUploadPreset: string) => {
			update({ cloudinaryUploadPreset });
		},
		[update],
	);
	const setOpenimgToken = useCallback(
		(openimgToken: string) => {
			update({ openimgToken });
		},
		[update],
	);
	const setGithubToken = useCallback(
		(githubToken: string) => {
			update({ githubToken });
		},
		[update],
	);
	const setGithubRepo = useCallback(
		(githubRepo: string) => {
			update({ githubRepo });
		},
		[update],
	);
	const setGithubBranch = useCallback(
		(githubBranch: string) => {
			update({ githubBranch });
		},
		[update],
	);
	const setGithubPath = useCallback(
		(githubPath: string) => {
			update({ githubPath });
		},
		[update],
	);
	const setGithubUrlStyle = useCallback(
		(githubUrlStyle: GithubUrlStyle) => {
			update({ githubUrlStyle });
		},
		[update],
	);

	const value = useMemo(
		() => ({
			...settings,
			configured: isImageHostConfigured(settings),
			setProvider,
			setSeeToken,
			setImgbbKey,
			setImgurClientId,
			setCloudinaryCloudName,
			setCloudinaryUploadPreset,
			setOpenimgToken,
			setGithubToken,
			setGithubRepo,
			setGithubBranch,
			setGithubPath,
			setGithubUrlStyle,
		}),
		[
			setCloudinaryCloudName,
			setCloudinaryUploadPreset,
			setGithubBranch,
			setGithubPath,
			setGithubRepo,
			setGithubToken,
			setGithubUrlStyle,
			setImgbbKey,
			setImgurClientId,
			setOpenimgToken,
			setProvider,
			setSeeToken,
			settings,
		],
	);

	return <ImageHostContext.Provider value={value}>{children}</ImageHostContext.Provider>;
}
