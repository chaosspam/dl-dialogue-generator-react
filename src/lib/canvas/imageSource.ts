import type { ImageSource } from "@/types/data";
import backgroundData from "@/data/background_data.json";
import { loadBitmap } from "./image";
import { drawPortrait } from "./portrait";

const backgroundUrls = new Map(
  Object.values(backgroundData)
    .flat()
    .map((item) => [item.fileName, item.url])
);

let nextFileId = 0;
const fileKeys = new WeakMap<File, string>();

/**
 * Returns a key that is the same for sources that load the same image
 */
export function imageSourceKey(source: ImageSource): string {
  switch (source.type) {
    case "file": {
      let key = fileKeys.get(source.file);
      if (key === undefined) {
        key = `file:${nextFileId++}`;
        fileKeys.set(source.file, key);
      }
      return key;
    }
    case "url":
      return `url:${source.url}`;
    case "background":
      return `background:${source.fileName}`;
    case "character":
      return `character:${source.id}:${source.parts.join(",")}`;
  }
}

/**
 * Loads the image an image source describes
 */
export async function loadImageSource(source: ImageSource): Promise<ImageBitmap> {
  switch (source.type) {
    case "file":
      return createImageBitmap(source.file);
    case "url":
      return loadBitmap(source.url);
    case "background": {
      const url = backgroundUrls.get(source.fileName);
      if (url === undefined) throw new Error(`Unknown background: ${source.fileName}`);
      return loadBitmap(url);
    }
    case "character":
      return drawPortrait(source.id, source.parts);
  }
}
