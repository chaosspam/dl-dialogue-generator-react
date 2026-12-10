import styles from "./App.module.css";

import { LayersPanel } from "@/features/layers/LayersPanel";
import SettingsPanel from "@/features/settings/SettingsPanel";
import Footer from "@/components/Footer";
import Filters from "@/features/layers/Filters";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faAngleUp, faThumbTack } from "@fortawesome/free-solid-svg-icons";

import { DialogueRenderer } from "@/lib/canvas/renderer";

import { DialogueType, Emotion, type Settings } from "@/types/data";
import { type FunctionComponent, useEffect, useRef, useState } from "react";

import i18n from "@/i18n/i18n.json";
import { LanguageContext, useLanguage } from "@/i18n/language-context";
import { useLayers } from "@/features/layers/useLayers";

const App: FunctionComponent = () => {
  const previewRef = useRef<HTMLCanvasElement>(null);
  const [renderer] = useState(() => new DialogueRenderer());

  const [language, changeLanguage] = useLanguage(i18n);
  const { layers, layerOperations } = useLayers(language.loc.layers);

  const [settings, setSettings] = useState<Settings>({
    speaker: language.loc.settings.default.speaker,
    dialogueText: language.loc.settings.default.dialogueText,
    dialogueType: DialogueType.Dialogue,
    font: language.code,
    emotion: Emotion.None,
    emotionIsLeft: true,
    emotionOffsetX: 0,
    emotionOffsetY: 0,
  });

  const [canvasPinned, setCanvasPinned] = useState(false);

  useEffect(() => {
    renderer.draw(settings, layers, previewRef.current ?? undefined);
  }, [renderer, layers, settings]);

  function updateSettings(updated: Partial<Settings>) {
    setSettings((prevSettings) => Object.assign({}, prevSettings, updated));
  }

  /**
   * Generate a download link and click it
   */
  async function downloadImage(
    e: React.MouseEvent<Element, MouseEvent>
  ): Promise<void> {
    const downloadButton = e.currentTarget as HTMLButtonElement;

    const settingsLoc = language.loc.settings;
    downloadButton.innerText = settingsLoc.generating;
    try {
      const blob = await renderer.toBlob();
      if (blob === null) throw new Error("Failed to generate image");
      downloadButton.innerText = settingsLoc.download;
      let link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = `${settings.speaker.toLowerCase()}_dialogue_screen.png`;
      link.click();
    } catch (error) {
      console.error(error);
      downloadButton.innerText = settingsLoc.download;
    }
  }

  return (
    <LanguageContext.Provider value={language}>
      <header className={styles.header}>
        <img
          className={styles.brand}
          src="/images/notice_l.png"
          alt="Dialogue Generator Logo"
        />
        <div>
          <h1 className={styles.title}>{language.loc.headtitle}</h1>
          <h2 className={styles.subtitle}>{language.loc.subtitle}</h2>
        </div>
      </header>
      <canvas
        className={`${styles.previewCanvas}${canvasPinned ? ` ${styles.pinned}` : ""}`}
        ref={previewRef}
        width="500"
        height="890"
        title="Right click to save"
        onContextMenu={(e) => {
          e.preventDefault();
          downloadImage(e);
        }}
      ></canvas>
      {canvasPinned && <div className={styles.dummy}></div>}
      <section className={styles.editSection}>
        <LayersPanel layers={layers} layerOperations={layerOperations} />
        <SettingsPanel
          settings={settings}
          updateSettings={updateSettings}
          downloadImage={downloadImage}
          wrapLines={(dialogue, dialogueType, lang) =>
            renderer.wrapLines(dialogue, dialogueType, lang)
          }
        />
      </section>
      <Footer changeLanguage={changeLanguage} />
      <button
        className={styles.pin}
        onClick={() => setCanvasPinned(!canvasPinned)}
        style={canvasPinned ? { backgroundColor: "#93b8ff" } : undefined}
      >
        <FontAwesomeIcon icon={faThumbTack} />
        <span className="sr-only">Pin</span>
      </button>
      <button
        className={styles.backToTop}
        onClick={() => window.scrollTo({ top: 0 })}
      >
        <FontAwesomeIcon icon={faAngleUp} />
        <span className="sr-only">To Top</span>
      </button>
      <Filters />
    </LanguageContext.Provider>
  );
};

export default App;
