import { importPhoto, renderPhoto } from "./image.ts";

export type Source = { canvas: HTMLCanvasElement; frame: ReturnType<typeof renderPhoto> };
export type PhotoError = "photoLarge" | "photoInvalid";
export function release(canvas: HTMLCanvasElement) {
	canvas.width = 0;
	canvas.height = 0;
}

// Own the canvas until the editor takes over. A late decoder may not revive a
// removed image or overwrite a more recent selection.
export function createImporter(decode = importPhoto, render = renderPhoto) {
	let revision = 0;
	return {
		cancel: () => {
			revision++;
		},
		async load(file: File): Promise<Source | PhotoError | undefined> {
			const token = ++revision;
			let canvas: HTMLCanvasElement | undefined;
			try {
				canvas = await decode(file);
				if (token !== revision) {
					release(canvas);
					return;
				}
				return { canvas, frame: render(canvas, 50) };
			} catch (error) {
				if (canvas) release(canvas);
				if (token !== revision) return;
				return error instanceof Error && error.message === "size" ? "photoLarge" : "photoInvalid";
			}
		},
	};
}
