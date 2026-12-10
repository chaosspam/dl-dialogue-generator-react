import { loadImage } from "./image";

const textures: { [key: string]: HTMLImageElement } = {};

/**
 * Loads a texture from /images/<key>.png, caching it after the first load
 * @param key - Name of the texture file without extension
 * @returns The texture, or null if it failed to load
 */
async function loadTexture(key: string) {
  if (!textures[key]) {
    try {
      textures[key] = await loadImage(`/images/${key}.png`);
    } catch (error) {
      console.error(`Failed to retrieve texture of key: ${key}`, error);
      return null;
    }
  }
  return textures[key];
}

export { loadTexture };
