import styles from "./App.module.css";

import { EditorPanel } from "@/features/editor/EditorPanel";
import DialoguePanel from "@/features/dialogue/DialoguePanel";
import Footer from "@/components/Footer";
import Filters from "@/features/layers/Filters";
import { Download, LoaderCircle, Pin } from "lucide-react";

import { DialogueRenderer } from "@/lib/canvas/renderer";

import { DialogueType, Emotion, type Settings } from "@/types/data";
import { type FunctionComponent, useEffect, useRef, useState } from "react";

import { useLanguage } from "@/i18n/language-context";
import { useLayers } from "@/features/layers/useLayers";

const App: FunctionComponent = () => {
  const previewRef = useRef<HTMLCanvasElement>(null);
  const [renderer] = useState(() => new DialogueRenderer());

  const { language, loc } = useLanguage();
  const { layers, layerOperations } = useLayers(loc.layers);

  const [settings, setSettings] = useState<Settings>({
    speaker: loc.settings.default.speaker,
    dialogueText: loc.settings.default.dialogueText,
    dialogueType: DialogueType.Dialogue,
    font: language.code,
    emotion: Emotion.None,
    emotionIsLeft: true,
    emotionOffsetX: 0,
    emotionOffsetY: 0,
  });

  const [canvasPinned, setCanvasPinned] = useState(false);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    renderer.draw(settings, layers, previewRef.current ?? undefined);
  }, [renderer, layers, settings]);

  function updateSettings(updated: Partial<Settings>) {
    setSettings((prevSettings) => Object.assign({}, prevSettings, updated));
  }

  /**
   * Generate a download link and click it
   */
  async function downloadImage(): Promise<void> {
    setGenerating(true);
    try {
      const blob = await renderer.toBlob();
      if (blob === null) throw new Error("Failed to generate image");
      let link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = `${settings.speaker.toLowerCase()}_dialogue_screen.png`;
      link.click();
    } catch (error) {
      console.error(error);
    } finally {
      setGenerating(false);
    }
  }

  return (
    <>
      <header className={styles.header}>
        <img className={styles.brand} src="/images/notice_l.png" alt={loc.app.logoAlt} />
        <div>
          <h1 className={styles.title}>{loc.app.header.title}</h1>
          <h2 className={styles.subtitle}>{loc.app.header.subtitle}</h2>
        </div>
      </header>
      <canvas
        className={`${styles.previewCanvas}${canvasPinned ? ` ${styles.pinned}` : ""}`}
        ref={previewRef}
        width="500"
        height="890"
        title={loc.app.saveHint}
        onContextMenu={(e) => {
          e.preventDefault();
          downloadImage();
        }}
      ></canvas>
      {canvasPinned && <div className={styles.dummy}></div>}
      <section className={styles.editSection}>
        <EditorPanel
          layers={layers}
          layerOperations={layerOperations}
          dialoguePanel={
            <DialoguePanel
              settings={settings}
              updateSettings={updateSettings}
              wrapLines={(dialogue, dialogueType, lang) =>
                renderer.wrapLines(dialogue, dialogueType, lang)
              }
            />
          }
        />
      </section>
      <Footer />
      <button
        className={canvasPinned ? `${styles.pin} ${styles.active}` : styles.pin}
        onClick={() => setCanvasPinned(!canvasPinned)}
      >
        <Pin />
        <span className="sr-only">{loc.app.pin}</span>
      </button>
      <button
        className={styles.download}
        onClick={downloadImage}
        disabled={generating}
        title={generating ? loc.settings.generating : loc.settings.download}
      >
        {generating ? <LoaderCircle className={styles.spin} /> : <Download />}
        <span className="sr-only">
          {generating ? loc.settings.generating : loc.settings.download}
        </span>
      </button>
      <Filters />
    </>
  );
};

export default App;
