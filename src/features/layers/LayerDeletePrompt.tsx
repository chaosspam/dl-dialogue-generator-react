import type { FunctionComponent } from "react";
import { useLanguage } from "@/i18n/language-context";
import { Button } from "@/components/ui/Button";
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
  const loc = useLanguage().loc.editor.layerList.deletePrompt;

  return (
    <div className={`${styles.prompt} ${active ? "" : "hidden"}`}>
      <div>
        <p>{loc.message}</p>
        <Button
          variant="danger"
          onClick={() => {
            removeLayer();
            closePrompt();
          }}
        >
          {loc.confirm}
        </Button>
        <Button onClick={closePrompt}>{loc.cancel}</Button>
      </div>
    </div>
  );
};

export default LayerDeletePrompt;
