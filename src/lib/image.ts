/**
 * Creates and returns the image element with given source
 * @param {string} src - source of the image
 * @returns {Promise} - resolves to the image element once it has loaded and decoded
 */
async function loadImage(src: string): Promise<HTMLImageElement> {
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.src = src;
  await img.decode();
  return img;
}

export { loadImage };
