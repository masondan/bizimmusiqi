// Minimal ambient types for the YouTube IFrame Player API so plain JS files
// using `window.YT` type-check without noise. Not exhaustive — only what
// this project uses.

export {};

declare global {
	interface Window {
		YT: {
			Player: new (elementId: string, options: Record<string, unknown>) => any;
			PlayerState: {
				ENDED: number;
				PLAYING: number;
				PAUSED: number;
				BUFFERING: number;
				CUED: number;
			};
		};
		onYouTubeIframeAPIReady: (() => void) | undefined;
	}
}
