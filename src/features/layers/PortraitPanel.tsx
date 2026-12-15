import styles from "./PickerPanel.module.css";

import { loadBitmap } from "@/lib/canvas/image";
import React, { useEffect, useState } from "react";
import { useLanguage } from "@/i18n/language-context";
import { LocText } from "@/i18n/LocText";
import { Checkbox } from "@/components/ui/Checkbox";
import { TextInput } from "@/components/ui/Input";
import { Field, FieldLabel } from "@/components/ui/Field";
import type { LayerModifyProps } from "./LayerEditor";
import type { UpdateLayer } from "@/types/data";
import type { FunctionComponent } from "react";

type DLPortraitsLanguage = "en_us" | "zh_tw" | "zh_cn" | "jp";
type DLPortraitsKind = "form" | "static";

/**
 * Format for characters.json
 * See https://dlportraits.space/data/characters.json
 */
interface DLPortraitsCharacters {
  version: string;
  languages: string[];
  characters: Record<string, DLPortraitsPortraitData>;
}

interface DLPortraitsPortraitData {
  names: Partial<Record<DLPortraitsLanguage, string>>;
  kind: DLPortraitsKind;
  offset: [x: number, y: number, sizeX: number, sizeY: number];
  groups: [eyesOpen: number, eyesClosed: number, mouthOpen: number, mouthClosed: number][];
  atlas: DLPortraitsAtlas;
}

interface DLPortraitsAtlas {
  cell: number;
  cols: number;
  count: number;
}

interface PortraitDrawOptions {
  id: string;
  face: number;
  mouth: number;
}

// Language map for API
const codeMap: {
  [key: string]: DLPortraitsLanguage;
} = {
  en: "en_us",
  zh_tw: "zh_tw",
  zh_cn: "zh_cn",
  ja: "jp",
};

// Portrait drawing data
const PORTRAIT_URL = "https://dlportraits.space/";
const baseUri = (id: string) => `${PORTRAIT_URL}img/base/${id}.webp`;
const atlasUri = (id: string) => `${PORTRAIT_URL}img/atlas/${id}.webp`;

const portraitCanvas = document.createElement("canvas");
portraitCanvas.width = 1024;
portraitCanvas.height = 1024;

const PortraitPanel: FunctionComponent<LayerModifyProps> = ({ activeLayer, updateLayer }) => {
  const { language, loc } = useLanguage();
  const portraitLoc = loc.editor.edit.portrait;

  const [response, setResponse] = useState<DLPortraitsCharacters | null>(null);
  const [drawOptions, setDrawOptions] = useState<PortraitDrawOptions | null>(null);
  const [faces, setFaces] = useState<number[]>([]);
  const [mouths, setMouths] = useState<number[]>([]);
  const [useGroups, setUseGroups] = useState<boolean>(false);
  const [eyesClosed, setEyesClosed] = useState<boolean>(false);
  const [mouthOpen, setMouthOpen] = useState<boolean>(false);

  useEffect(() => {
    populatePortraitData();
  }, []);

  function applyDrawOptions(newDrawOptions: PortraitDrawOptions) {
    setDrawOptions(newDrawOptions);
    if (!response) return;
    drawPortraitAndRender(
      response.characters[newDrawOptions.id],
      newDrawOptions,
      updateLayer,
      activeLayer
    );
  }

  function updateDrawOptions(updatedValue: Partial<PortraitDrawOptions>) {
    if (!drawOptions) return;
    applyDrawOptions({ ...drawOptions, ...updatedValue });
  }

  const options = response
    ? Object.keys(response.characters).map((key) => {
        const name = response.characters[key].names[codeMap[language.code]];
        return <option key={key} value={`${key} ${name}`} data-id={key} />;
      })
    : [];

  const faceParts =
    response && drawOptions
      ? faces.map((face) => {
          const { cell, cols } = response.characters[drawOptions.id].atlas;
          const src = atlasUri(drawOptions.id);
          return (
            <button
              key={face}
              type="button"
              className={`${styles.item} ${styles.part}`}
              aria-label={`Face part ${face}`}
              style={{
                width: cell,
                height: cell,
                backgroundImage: `url(${src})`,
                backgroundSize: `${cols * cell}px auto`,
                backgroundPosition: `-${(face % cols) * cell}px -${
                  Math.floor(face / cols) * cell
                }px`,
                backgroundRepeat: "no-repeat",
              }}
              onClick={() => updateDrawOptions({ face })}
            />
          );
        })
      : [];

  const mouthParts =
    response && drawOptions
      ? mouths.map((mouth) => {
          const { cell, cols } = response.characters[drawOptions.id].atlas;
          const src = atlasUri(drawOptions.id);
          return (
            <button
              key={mouth}
              type="button"
              className={`${styles.item} ${styles.part}`}
              aria-label={`Mouth part ${mouth}`}
              style={{
                width: cell,
                height: cell,
                backgroundImage: `url(${src})`,
                backgroundSize: `${cols * cell}px auto`,
                backgroundPosition: `-${(mouth % cols) * cell}px -${
                  Math.floor(mouth / cols) * cell
                }px`,
                backgroundRepeat: "no-repeat",
              }}
              onClick={() => updateDrawOptions({ mouth })}
            />
          );
        })
      : [];

  const groupItems =
    useGroups && response && drawOptions
      ? response.characters[drawOptions.id].groups.map((group, i) => {
          const { cell, cols } = response.characters[drawOptions.id].atlas;
          const src = atlasUri(drawOptions.id);
          const face = eyesClosed ? group[1] : group[0];
          const mouth = mouthOpen ? group[3] : group[2];
          return (
            <button
              key={i}
              type="button"
              className={`${styles.item} ${styles.part}`}
              aria-label={`Group ${i}`}
              style={{
                position: "relative",
                width: cell,
                height: cell,
              }}
              onClick={() => updateDrawOptions({ face, mouth })}
            >
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  top: 0,
                  width: cell,
                  height: cell,
                  backgroundImage: `url(${src})`,
                  backgroundSize: `${cols * cell}px auto`,
                  backgroundPosition: `-${(face % cols) * cell}px -${
                    Math.floor(face / cols) * cell
                  }px`,
                  backgroundRepeat: "no-repeat",
                }}
              ></div>
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  top: 0,
                  width: cell,
                  height: cell,
                  backgroundImage: `url(${src})`,
                  backgroundSize: `${cols * cell}px auto`,
                  backgroundPosition: `-${(mouth % cols) * cell}px -${
                    Math.floor(mouth / cols) * cell
                  }px`,
                  backgroundRepeat: "no-repeat",
                }}
              ></div>
            </button>
          );
        })
      : [];

  return (
    <div className={styles.panel}>
      <h3>{portraitLoc.title}</h3>
      <Field>
        <FieldLabel>{portraitLoc.search}</FieldLabel>
        <TextInput autoComplete="off" list="portraitList" onChange={validateDatalistInput} />
      </Field>
      <datalist id="portraitList">{options}</datalist>
      <div className={styles.toggles}>
        <Checkbox
          label={portraitLoc.useGroups}
          checked={useGroups}
          onChange={(e) => setUseGroups(e.target.checked)}
        />
        {useGroups && (
          <div className={styles.toggleRow}>
            <Checkbox
              label={portraitLoc.mouthOpen}
              checked={mouthOpen}
              onChange={(e) => setMouthOpen(e.target.checked)}
            />
            <Checkbox
              label={portraitLoc.eyesClosed}
              checked={eyesClosed}
              onChange={(e) => setEyesClosed(e.target.checked)}
            />
          </div>
        )}
      </div>

      {useGroups ? (
        <>
          <h4 className={styles.sectionTitle}>{portraitLoc.groups}</h4>
          <hr />
          <div className={styles.container}>{groupItems}</div>
        </>
      ) : (
        <>
          <h4 className={styles.sectionTitle}>{portraitLoc.face}</h4>
          <hr />
          <div className={styles.container}>{faceParts}</div>

          <h4 className={styles.sectionTitle}>{portraitLoc.mouth}</h4>
          <hr />
          <div className={styles.container}>{mouthParts}</div>
        </>
      )}

      <p>
        <small>
          <LocText
            text={portraitLoc.attribution}
            values={{
              link: (
                <a href="https://dlportraits.space/" target="_blank" rel="noreferrer">
                  {portraitLoc.link}
                </a>
              ),
              author: (
                <a href="https://github.com/sh0wer1ee/" target="_blank" rel="noreferrer">
                  {portraitLoc.author}
                </a>
              ),
            }}
          />
        </small>
      </p>
    </div>
  );
  /**
   * Fetches data for the available portraits
   */
  async function populatePortraitData() {
    try {
      const res = await fetch(PORTRAIT_URL + "data/characters.json");
      if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
      setResponse((await res.json()) as DLPortraitsCharacters);
    } catch (e) {
      console.error(`Failed to fetch portrait data from ${PORTRAIT_URL}: `, e);
    }
  }

  /**
   * Validates the portrait input to match options in datalist
   */
  function validateDatalistInput(e: React.ChangeEvent<HTMLInputElement>) {
    const option: HTMLOptionElement | null = document.querySelector(
      `#portraitList option[value='${e.currentTarget.value}']`
    );
    if (!response) return;
    if (!option) return;
    if (!option.dataset.id) return;
    initDrawOptions(option.dataset.id);
  }

  /**
   * Gets data about the portrait of the character with the given id
   * @param {string | undefined} charId - id of the character
   */
  function initDrawOptions(charId: string | undefined) {
    if (!charId) return;
    if (!response) return;

    const newFaces = [
      ...new Set(response.characters[charId].groups.map((group) => [group[0], group[1]]).flat()),
    ];
    const newMouths = [
      ...new Set(response.characters[charId].groups.map((group) => [group[2], group[3]]).flat()),
    ];

    setFaces(newFaces);
    setMouths(newMouths);
    setDrawOptions({
      id: charId,
      face: newFaces[0],
      mouth: newMouths[0],
    });
  }
};

/**
 * Gets the pixel offset of a cell in the atlas based on its index
 * @param index Index of the cell in the atlas
 * @param atlas Atlas containing the cell
 * @returns [x, y] pixel offset of the cell in the atlas
 */
function getCellOffset(index: number, atlas: DLPortraitsAtlas) {
  const x = (index % atlas.cols) * atlas.cell;
  const y = Math.floor(index / atlas.cols) * atlas.cell;
  return [x, y];
}

/**
 * Draws the portrait on the portrait canvas and sets the image source of the
 * current tab to the portrait canvas
 * @param data {DLPortraitsPortraitData | null} - Data for the portrait to be drawn
 * @param options {PortraitDrawOptions | null} - Options for what portrait parts should be drawn
 * @param updateLayer {UpdateLayer}
 * @param activeLayer {number} - Active Layer
 */
async function drawPortraitAndRender(
  data: DLPortraitsPortraitData | null,
  options: PortraitDrawOptions | null,
  updateLayer: UpdateLayer,
  activeLayer: number
) {
  if (data === null) return;
  if (options === null) return;

  const [base, atlas] = await Promise.all([
    loadBitmap(baseUri(options.id)),
    loadBitmap(atlasUri(options.id)),
  ]);

  const ctx = portraitCanvas.getContext("2d");
  if (ctx === null) return;

  ctx.clearRect(0, 0, portraitCanvas.width, portraitCanvas.height);

  ctx.drawImage(base, 0, 0);

  const [dstX, dstY] = data.offset;

  const cell = data.atlas.cell;
  const [faceX, faceY] = getCellOffset(options.face, data.atlas);
  const [mouthX, mouthY] = getCellOffset(options.mouth, data.atlas);

  ctx.drawImage(atlas, faceX, faceY, cell, cell, dstX, dstY, cell, cell);
  ctx.drawImage(atlas, mouthX, mouthY, cell, cell, dstX, dstY, cell, cell);
  base.close();
  atlas.close();

  const blob = await new Promise<Blob | null>((resolve) => portraitCanvas.toBlob(resolve));
  if (blob === null) return;
  const url = URL.createObjectURL(blob);

  updateLayer(activeLayer, { src: url, offsetY: 70, scale: 1.175 });
}

export default PortraitPanel;
