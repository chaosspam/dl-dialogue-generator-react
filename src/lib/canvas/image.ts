/**
 * Fetches an image and decodes it into an ImageBitmap
 * @param src - URL of the image, including blob: URLs
 * @returns The decoded bitmap, ready to draw
 */
async function loadBitmap(src: string): Promise<ImageBitmap> {
  const response = await fetch(src);
  if (!response.ok) {
    throw new Error(`${response.status} ${response.statusText}: ${src}`);
  }
  return createImageBitmap(await response.blob());
}

export { loadBitmap };
