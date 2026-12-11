import type { FunctionComponent } from "react";
import { useLanguage } from "@/i18n/language-context";
import styles from "./LayerDeletePrompt.module.css";

interface LayerDeletePromptProps {
  active: boolean;
  removeLayer: () => void;
  closePrompt: () => void;
}

const LayerDeletePrompt: FunctionComponent<LayerDeletePromptProps> = ({
  active,
  removeLayer,
  closePrompt,
}) => {
  const loc = useLanguage().loc.layers.deletePrompt;

  return (
    <div className={`${styles.prompt} ${active ? "" : "hidden"}`}>
      <div>
        <p>{loc.message}</p>
        <button
          className="button delete"
          onClick={() => {
            removeLayer();
            closePrompt();
          }}
        >
          {loc.confirm}
        </button>
        <button className="button" onClick={closePrompt}>
          {loc.cancel}
        </button>
      </div>
    </div>
  );
};

export default LayerDeletePrompt;
