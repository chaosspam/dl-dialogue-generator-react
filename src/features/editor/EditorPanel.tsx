import styles from "./EditorPanel.module.css";

import { LayerList } from "@/features/layers/LayerList";
import { LayerEditor } from "@/features/layers/LayerEditor";

import { type FunctionComponent, type ReactNode, useState } from "react";

import { useLanguage } from "@/i18n/language-context";
import type { Layer } from "@/types/data";
import type { LayerOperations } from "@/features/layers/useLayers";

import { Layers2, WandSparkles, MessageSquareText } from "lucide-react";

type Tab = "layerList" | "edit" | "dialogue";

interface EditorPanelProps {
  layers: Layer[];
  layerOperations: LayerOperations;
  dialoguePanel: ReactNode;
}

export const EditorPanel: FunctionComponent<EditorPanelProps> = ({
  layers,
  layerOperations,
  dialoguePanel,
}) => {
  const [activeTab, setActiveTab] = useState<Tab>("dialogue");
  const [activeLayerId, setActiveLayerId] = useState(() => layers.at(-1)?.id ?? 0);
  const loc = useLanguage().loc.editor.tabs;

  // Select a newly added layer, or the topmost layer if the selected one was removed
  const [prevLayerCount, setPrevLayerCount] = useState(layers.length);
  if (layers.length !== prevLayerCount) {
    setPrevLayerCount(layers.length);
    if (layers.length > prevLayerCount || !layers.some((layer) => layer.id === activeLayerId)) {
      setActiveLayerId(layers.at(-1)?.id ?? 0);
    }
  }

  const activeLayer = layers.find((layer) => layer.id === activeLayerId);

  const tabs: { icon: ReactNode; id: Tab; content: ReactNode }[] = [
    { icon: <MessageSquareText />, id: "dialogue", content: dialoguePanel },
    {
      icon: <Layers2 />,
      id: "layerList",
      content: (
        <LayerList
          layers={layers}
          activeLayerId={activeLayerId}
          selectLayer={setActiveLayerId}
          layerOperations={layerOperations}
        />
      ),
    },
    {
      icon: <WandSparkles />,
      id: "edit",
      content: activeLayer && (
        <LayerEditor
          key={activeLayer.id}
          layer={activeLayer}
          updateLayer={layerOperations.updateLayer}
        />
      ),
    },
  ];

  return (
    <div className={styles.editorPanel}>
      <div role="tablist" className={styles.tabBar}>
        {tabs.map(({ id, icon }) => (
          <button
            key={id}
            role="tab"
            id={`editorTab_${id}`}
            aria-selected={id === activeTab}
            aria-controls={`editorPanel_${id}`}
            onClick={() => setActiveTab(id)}
          >
            {icon} {loc[id]}
          </button>
        ))}
      </div>
      {/* Inactive tabs stay mounted so their local state (e.g. picker results) survives */}
      {tabs.map(({ id, content }) => (
        <div
          key={id}
          role="tabpanel"
          id={`editorPanel_${id}`}
          aria-labelledby={`editorTab_${id}`}
          className={styles.tabPanel}
          hidden={id !== activeTab}
        >
          {content}
        </div>
      ))}
    </div>
  );
};
