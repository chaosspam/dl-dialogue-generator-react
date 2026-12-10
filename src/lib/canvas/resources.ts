import { DialogueType, Emotion, type Settings } from "@/types/data";
import type { DrawRequest } from "./renderer";
import { loadImage } from "./image";

/**
 * Textures a draw needs, loaded and ready to paint.
 * A null texture is not used by the draw or failed to load, and is skipped.
 */
export interface LoadedResources {
  background: HTMLImageElement | null;
  emotion: HTMLImageElement | null;
  overlay: HTMLImageElement | null;
  skip: HTMLImageElement | null;
}

type Constructor<T = unknown> = new (...args: any[]) => T;

/**
 * Loads and caches the textures, layer images and fonts that draws need
 */
export class DrawResources {
  private assets = new Map<Constructor, { [key: string]: unknown }>();

  /**
   * Loads everything a draw request needs. Await this before painting.
   */
  async load({ settings, layers }: DrawRequest): Promise<LoadedResources> {
    const dialogueType = settings.dialogueType;
    const lang = settings.font;

    const textures = Promise.all([
      this.loadResource(Image, backgroundUri(dialogueType)),
      this.loadResource(Image, emotionUri(settings)),
      this.loadResource(Image, overlayUri(dialogueType, lang)),
      this.loadResource(Image, `/images/${"skip_" + lang}.png`),
    ]);

    const others = Promise.all([
      // If a layer image has not loaded, wait for it to load
      ...layers.map((layer) =>
        layer.image.complete ? null : layer.image.decode()
      ),
      document.fonts.load(`30px dragalialost_${lang}`),
    ]);

    const [[background, emotion, overlay, skip]] = await Promise.all([
      textures,
      others,
    ]);

    return { background, emotion, overlay, skip };
  }

  /**
   * Loads an image from uri, caching it after the first load.
   * @param uri - URI of the image file, or null for none
   * @returns The image, or null if there is none or it failed to load
   */
  private async loadResource<T>(ctor: Constructor<T>, uri: string | null) {
    if (uri === null) return null;

    const pool = this.assets.get(ctor) ?? {};

    switch (ctor) {
      case Image:
        try {
          pool[uri] = await loadImage(uri);
        } catch (error) {
          console.error(`Failed to load image: ${uri}`, error);
          return null;
        }
    }

    this.assets.set(ctor, pool);

    return pool[uri] as T | null;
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
function emotionUri(settings: Settings) {
  if (settings.emotion === Emotion.None) return null;
  return `/images/${settings.emotion + (settings.emotionIsLeft ? "_l" : "_r")}.png`;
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
