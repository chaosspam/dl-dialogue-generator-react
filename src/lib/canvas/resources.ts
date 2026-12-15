import { DialogueType, Emotion, type Dialogue } from "@/types/data";
import type { DrawRequest } from "./renderer";
import { loadBitmap } from "./image";
import { imageSourceKey, loadImageSource } from "./imageSource";

/**
 * Images a draw needs, loaded and ready to paint.
 * A null image is not used by the draw or failed to load, and is skipped.
 */
export interface LoadedResources {
  background: ImageBitmap | null;
  emotion: ImageBitmap | null;
  overlay: ImageBitmap | null;
  skip: ImageBitmap | null;
  /** Bitmap for each layer, in the same order as the request's layers */
  layers: (ImageBitmap | null)[];
}

/**
 * Lifetime of cached resources
 */
const CacheLifetime = {
  /** Resources that are kept for the entire lifetime of the renderer */
  Persistent: "persistent",
  /** Resources that are kept while there is a reference to them */
  WhileRef: "while-ref",
} as const;
type CacheLifetime = (typeof CacheLifetime)[keyof typeof CacheLifetime];

/**
 * Represents a cached resource along with its cache lifetime.
 */
interface Cache<T> {
  resource: T;
  lifetime: CacheLifetime;
}

/**
 * Loads and caches the images and fonts that draws need
 */
export class DrawResources {
  /** A set of images cached for the renderer's lifetime */
  private cache = new Map<string, Cache<ImageBitmap>>();

  /**
   * Loads everything a draw request needs. Await this before painting.
   */
  async load({ dialogue, layers }: DrawRequest): Promise<LoadedResources> {
    const dialogueType = dialogue.type;
    const lang = dialogue.font;

    const textures = Promise.all([
      this.loadCached(backgroundUri(dialogueType), CacheLifetime.Persistent),
      this.loadCached(emotionUri(dialogue), CacheLifetime.Persistent),
      this.loadCached(overlayUri(dialogueType, lang), CacheLifetime.Persistent),
      this.loadCached(`/images/${"skip_" + lang}.png`, CacheLifetime.Persistent),
    ]);
    const layerKeys = layers.map((layer) => layer.image && imageSourceKey(layer.image));
    const layerImages = Promise.all(
      layers.map(({ image }, i) =>
        image
          ? this.loadCached(layerKeys[i], CacheLifetime.WhileRef, () => loadImageSource(image))
          : null
      )
    );
    const font = document.fonts.load(`30px dragalialost_${lang}`);

    const [[background, emotion, overlay, skip], layerBitmaps] = await Promise.all([
      textures,
      layerImages,
      font,
    ]);

    this.pruneUnused(layerKeys);

    return { background, emotion, overlay, skip, layers: layerBitmaps };
  }

  /**
   * Loads an image into the cache, reusing it if already loaded
   * @param key - Cache key, the URI of the image file by default, or null/undefined for none
   * @param load - Loads the image for a key that is not cached yet
   * @returns The image, or null if there is none or it failed to load
   */
  private async loadCached(
    key: string | null | undefined,
    lifetime: CacheLifetime,
    load: (key: string) => Promise<ImageBitmap> = loadBitmap
  ) {
    if (!key) return null;

    const cached = this.cache.get(key);
    if (cached) {
      // If cache lifetime is persistent, upgrade it to the new lifetime if necessary
      if (lifetime === CacheLifetime.Persistent) {
        cached.lifetime = lifetime;
      }
      return cached.resource;
    }

    try {
      const bitmap = await load(key);
      this.cache.set(key, { resource: bitmap, lifetime });
      return bitmap;
    } catch (error) {
      console.error(`Failed to load image: ${key}`, error);
      return null;
    }
  }

  /**
   * Releases images that are no longer used.
   */
  private pruneUnused(inUse: (string | undefined)[]) {
    for (const [key, { lifetime, resource }] of this.cache) {
      if (lifetime === CacheLifetime.Persistent) continue;
      if (!inUse.includes(key)) {
        resource.close();
        this.cache.delete(key);
      }
    }
  }
}

/**
 * Returns the file name of the special background for intro and book type.
 */
function backgroundUri(dialogueType: DialogueType) {
  switch (dialogueType) {
    case DialogueType.Intro:
      return "/images/introBack.png";
    case DialogueType.Book:
      return "/images/book.png";
    default:
      return null;
  }
}

/**
 * Returns the file name of the emotion balloon, or null for no emotion.
 */
function emotionUri(dialogue: Dialogue) {
  if (dialogue.emotion === Emotion.None) return null;
  return `/images/${dialogue.emotion + (dialogue.emotionIsLeft ? "_l" : "_r")}.png`;
}

/**
 * Returns the file name of the overlay for the dialogue type.
 */
function overlayUri(dialogueType: DialogueType, lang: string) {
  switch (dialogueType) {
    case DialogueType.Intro:
      return "/images/introBar.png";
    case DialogueType.Full:
      return "/images/fullscreen.png";
    case DialogueType.Book:
      return "/images/skip_" + lang + ".png";
    case DialogueType.Caption:
    case DialogueType.Narration:
      return "/images/caption.png";
    default:
      return "/images/bar.png";
  }
}
