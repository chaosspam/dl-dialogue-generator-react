import { loadBitmap } from "./image";

type DLPortraitsLanguage = "en_us" | "zh_tw" | "zh_cn" | "jp";
type DLPortraitsKind = "form" | "static";
type DLPortraitsOffset = [x: number, y: number, sizeX: number, sizeY: number];
type DLPortraitsGroup = [
  eyesOpen: number,
  eyesClosed: number,
  mouthOpen: number,
  mouthClosed: number,
];

/**
 * Format for characters.json
 * See https://dlportraits.space/data/characters.json
 */
export interface DLPortraitsCharacters {
  version: string;
  languages: string[];
  characters: Record<string, DLPortraitsPortraitData>;
}

/** Static portraits only have a base image, no atlas or groups */
export interface DLPortraitsPortraitData {
  names: Partial<Record<DLPortraitsLanguage, string>>;
  kind: DLPortraitsKind;
  offset: DLPortraitsOffset;
  groups?: DLPortraitsGroup[];
  /** Second head, for characters with two faces */
  offset2?: DLPortraitsOffset;
  groups2?: DLPortraitsGroup[];
  atlas?: DLPortraitsAtlas;
}

interface DLPortraitsAtlas {
  cell: number;
  cols: number;
  count: number;
}

export const PORTRAIT_URL = "https://dlportraits.space/";
const baseUri = (id: string) => `${PORTRAIT_URL}img/base/${id}.webp`;
export const atlasUri = (id: string) => `${PORTRAIT_URL}img/atlas/${id}.webp`;

const PORTRAIT_SIZE = 1024;

let characters: Promise<DLPortraitsCharacters> | null = null;

/**
 * Fetches data for the available portraits, once; retried after a failure
 */
export function fetchCharacters(): Promise<DLPortraitsCharacters> {
  characters ??= (async () => {
    const res = await fetch(PORTRAIT_URL + "data/characters.json");
    if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
    return (await res.json()) as DLPortraitsCharacters;
  })().catch((e) => {
    characters = null;
    throw e;
  });
  return characters;
}

/**
 * Default parts for a character: the first group of each head
 */
export function defaultParts(data: DLPortraitsPortraitData): number[] {
  return [data.groups?.[0], data.groups2?.[0]].flatMap((group) =>
    group ? [group[0], group[2]] : []
  );
}

/**
 * Gets the pixel offset of a cell in the atlas based on its index
 * @param index Index of the cell in the atlas
 * @param atlas Atlas containing the cell
 * @returns [x, y] pixel offset of the cell in the atlas
 */
export function getCellOffset(index: number, atlas: DLPortraitsAtlas) {
  const x = (index % atlas.cols) * atlas.cell;
  const y = Math.floor(index / atlas.cols) * atlas.cell;
  return [x, y];
}

/**
 * Draws the base of a character's portrait with the given atlas parts on top
 * @param id - id of the character
 * @param parts - Atlas cells as [face, mouth] per head
 */
export async function drawPortrait(id: string, parts: number[]): Promise<ImageBitmap> {
  const data = (await fetchCharacters()).characters[id];
  if (!data) throw new Error(`Unknown character: ${id}`);

  const atlas = data.atlas;
  const [base, atlasImage] = await Promise.all([
    loadBitmap(baseUri(id)),
    atlas && parts.length > 0 ? loadBitmap(atlasUri(id)) : null,
  ]);

  const canvas = new OffscreenCanvas(PORTRAIT_SIZE, PORTRAIT_SIZE);
  const ctx = canvas.getContext("2d");
  if (ctx === null) throw new Error("Canvas 2D context is not available");

  ctx.drawImage(base, 0, 0);
  base.close();

  if (atlas && atlasImage) {
    const heads = [data.offset, data.offset2];
    const cell = atlas.cell;
    parts.forEach((part, i) => {
      const head = heads[Math.floor(i / 2)];
      if (!head) return;
      const [srcX, srcY] = getCellOffset(part, atlas);
      ctx.drawImage(atlasImage, srcX, srcY, cell, cell, head[0], head[1], cell, cell);
    });
    atlasImage.close();
  }

  return canvas.transferToImageBitmap();
}
