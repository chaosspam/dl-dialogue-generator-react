import styles from "./PickerPanel.module.css";

import { useEffect, useState } from "react";
import { useLanguage } from "@/i18n/language-context";
import { LocText } from "@/i18n/LocText";
import { Checkbox } from "@/components/ui/Checkbox";
import { TextInput } from "@/components/ui/Input";
import { Field, FieldLabel } from "@/components/ui/Field";
import type { LayerModifyProps } from "./LayerEditor";
import type { ChangeEvent, FunctionComponent } from "react";
import {
  atlasUri,
  defaultParts,
  fetchCharacters,
  PORTRAIT_URL,
  type DLPortraitsCharacters,
} from "@/lib/canvas/portrait";

type DLPortraitsLanguage = "en_us" | "zh_tw" | "zh_cn" | "jp";

// Language map for API
const codeMap: {
  [key: string]: DLPortraitsLanguage;
} = {
  en: "en_us",
  zh_tw: "zh_tw",
  zh_cn: "zh_cn",
  ja: "jp",
};

const PortraitPanel: FunctionComponent<LayerModifyProps> = ({ layer, updateLayer }) => {
  const { language, loc } = useLanguage();
  const portraitLoc = loc.editor.edit.portrait;

  const [response, setResponse] = useState<DLPortraitsCharacters | null>(null);
  const [useGroups, setUseGroups] = useState<boolean>(false);
  const [eyesClosed, setEyesClosed] = useState<boolean>(false);
  const [mouthOpen, setMouthOpen] = useState<boolean>(false);

  useEffect(() => {
    fetchCharacters()
      .then(setResponse)
      .catch((e) => console.error(`Failed to fetch portrait data from ${PORTRAIT_URL}: `, e));
  }, []);

  const selected = layer.image?.type === "character" ? layer.image : null;
  const character = selected && response?.characters[selected.id];
  const atlas = character?.atlas;
  const groups = character?.groups ?? [];
  const faces = [...new Set(groups.flatMap((group) => [group[0], group[1]]))];
  const mouths = [...new Set(groups.flatMap((group) => [group[2], group[3]]))];

  /**
   * Sets the face and mouth of the first head, keeping the other heads
   */
  function updateParts(face: number, mouth: number) {
    if (!selected) return;
    updateLayer(layer.id, {
      image: { ...selected, parts: [face, mouth, ...selected.parts.slice(2)] },
    });
  }

  const options = response
    ? Object.keys(response.characters).map((key) => {
        const name = response.characters[key].names[codeMap[language.code]];
        return <option key={key} value={`${key} ${name}`} data-id={key} />;
      })
    : [];

  const faceParts =
    selected && atlas
      ? faces.map((face) => {
          const { cell, cols } = atlas;
          const src = atlasUri(selected.id);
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
              onClick={() => updateParts(face, selected.parts[1])}
            />
          );
        })
      : [];

  const mouthParts =
    selected && atlas
      ? mouths.map((mouth) => {
          const { cell, cols } = atlas;
          const src = atlasUri(selected.id);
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
              onClick={() => updateParts(selected.parts[0], mouth)}
            />
          );
        })
      : [];

  const groupItems =
    useGroups && selected && atlas
      ? groups.map((group, i) => {
          const { cell, cols } = atlas;
          const src = atlasUri(selected.id);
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
              onClick={() => updateParts(face, mouth)}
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
   * Validates the portrait input to match options in datalist
   */
  function validateDatalistInput(e: ChangeEvent<HTMLInputElement>) {
    const option: HTMLOptionElement | null = document.querySelector(
      `#portraitList option[value='${e.currentTarget.value}']`
    );
    if (!response) return;
    if (!option) return;
    if (!option.dataset.id) return;
    selectCharacter(option.dataset.id);
  }

  /**
   * Sets the layer to the character with the given id, with its default parts
   * @param {string} charId - id of the character
   */
  function selectCharacter(charId: string) {
    const data = response?.characters[charId];
    if (!data) return;
    updateLayer(layer.id, {
      image: { type: "character", id: charId, parts: defaultParts(data) },
      offsetY: 70,
      scale: 1.175,
    });
  }
};

export default PortraitPanel;
