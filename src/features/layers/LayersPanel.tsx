import styles from "./LayersPanel.module.css";
import PortraitPanel from "./PortraitPanel";
import BackgroundPanel from "./BackgroundPanel";
import LayerDeletePrompt from "./LayerDeletePrompt";
import SliderGroup from "@/components/SliderGroup";
import FilterPanel from "./FilterPanel";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { Field } from "@/components/ui/Field";
import { FileInput, TextInput } from "@/components/ui/Input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/Popover";
// import VolumeSlider from "./VolumeSlider";

import { type FunctionComponent, type JSX, useState } from "react";

import {
  DndContext,
  useSensor,
  useSensors,
  MouseSensor,
  TouchSensor,
  closestCenter,
} from "@dnd-kit/core";
import { SortableContext, useSortable, rectSortingStrategy } from "@dnd-kit/sortable";
import { restrictToWindowEdges, snapCenterToCursor } from "@dnd-kit/modifiers";

import { useLanguage } from "@/i18n/language-context";
import type { Layer, UpdateLayer } from "@/types/data";
import type { LayerOperations } from "./useLayers";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowRightArrowLeft,
  faArrowsLeftRight,
  faArrowsUpDown,
  faCircleInfo,
  faEye,
  faImage,
  faMaximize,
  faPen,
  faRotate,
} from "@fortawesome/free-solid-svg-icons";

const isWebkit = navigator.userAgent.indexOf("AppleWebKit") !== -1;

interface LayersPanelProps {
  layers: Layer[];
  layerOperations: LayerOperations;
}

export interface LayerModifyProps {
  activeLayer: number;
  updateLayer: UpdateLayer;
}

export const LayersPanel: FunctionComponent<LayersPanelProps> = ({ layers, layerOperations }) => {
  const [activeTabId, setActiveTab] = useState(() => layers.at(-1)?.id ?? 0);
  const [portraitPanelActive, setPortraitPanelActive] = useState(false);
  const [backgroundPanelActive, setBackgroundPanelActive] = useState(false);
  const [deletePanelActive, setDeletePanelActive] = useState(false);

  const { addLayerDefault, removeLayer, updateLayer, reorderLayer } = layerOperations;

  // Switch to the last layer whenever a layer is added or removed
  const [prevLayerCount, setPrevLayerCount] = useState(layers.length);
  if (layers.length !== prevLayerCount) {
    setPrevLayerCount(layers.length);
    const lastId = layers.at(-1)?.id;
    if (lastId !== undefined) {
      setActiveTab(lastId);
    }
  }

  const togglePortraitPanel = () => {
    setPortraitPanelActive(!portraitPanelActive);
    setBackgroundPanelActive(false);
  };

  const toggleBackgroundPanel = () => {
    setBackgroundPanelActive(!backgroundPanelActive);
    setPortraitPanelActive(false);
  };

  const mouseSensor = useSensor(MouseSensor, {
    activationConstraint: {
      distance: 10,
    },
  });

  const touchSensor = useSensor(TouchSensor, {
    activationConstraint: {
      distance: 5,
    },
  });

  const sensors = useSensors(mouseSensor, touchSensor);

  const items: string[] = [];

  const panelButtons = (
    <PanelButtons
      togglePortrait={togglePortraitPanel}
      toggleBackground={toggleBackgroundPanel}
      openPrompt={() => setDeletePanelActive(true)}
      portraitActive={portraitPanelActive}
      backgroundActive={backgroundPanelActive}
    />
  );

  const tabContents = layers.map((lyr) => {
    items.push(`tab_${lyr.id}`);
    return (
      <LayerTabPane
        key={lyr.id}
        layer={lyr}
        active={lyr.id === activeTabId}
        panelButtons={panelButtons}
        updateLayer={updateLayer}
      />
    );
  });

  const tabs = tabContents.map((tabContent, index) => (
    <LayerTab
      key={`tab_${tabContent.props.layer.id}`}
      layer={tabContent.props.layer}
      onClick={setActiveTab}
      activeTab={tabContent.props.layer.id === activeTabId}
      index={index}
    />
  ));

  return (
    <DndContext
      sensors={sensors}
      onDragEnd={reorderLayer}
      collisionDetection={closestCenter}
      modifiers={[snapCenterToCursor, restrictToWindowEdges]}
    >
      <div className={styles.tab}>
        <ul className={styles.tabBar}>
          <SortableContext items={items} strategy={rectSortingStrategy}>
            {tabs}
          </SortableContext>
          <li onClick={addLayerDefault} className={styles.addLayer}>
            +
          </li>
        </ul>
        <div>{tabContents}</div>
        {portraitPanelActive && (
          <PortraitPanel activeLayer={activeTabId} updateLayer={updateLayer} />
        )}
        {backgroundPanelActive && (
          <BackgroundPanel activeLayer={activeTabId} updateLayer={updateLayer} />
        )}
      </div>
      <LayerDeletePrompt
        active={deletePanelActive}
        removeLayer={() => removeLayer(activeTabId)}
        closePrompt={() => setDeletePanelActive(false)}
      />
    </DndContext>
  );
};

interface LayerTabProps {
  index: number;
  activeTab: boolean;
  layer: Layer;
  onClick: (layerId: number) => void;
}

const LayerTab: FunctionComponent<LayerTabProps> = ({ index, activeTab, layer, onClick }) => {
  const { active, attributes, listeners, setNodeRef, transform, transition } = useSortable({
    id: `tab_${layer.id}`,
    data: {
      index: index,
    },
  });

  const isActive = active !== null && active.id === `tab_${layer.id}`;

  const style = {
    transform: transform ? `translate3d(${transform.x}px, ${transform.y}px, 0)` : undefined,
    transition,
  };

  return (
    <li
      ref={setNodeRef}
      style={style}
      onClick={() => {
        onClick(layer.id ? layer.id : 0);
      }}
      {...listeners}
      {...attributes}
      id={`tab_${layer.id}`}
      className={`${activeTab ? styles.active : ""} ${isActive ? styles.dragging : ""}`}
    >
      {layer.name ? layer.name.substring(0, 10) : ""}
    </li>
  );
};

interface LayerTabPaneProps {
  layer: Layer;
  updateLayer: UpdateLayer;
  active: boolean;
  panelButtons: JSX.Element;
}

const LayerTabPane: FunctionComponent<LayerTabPaneProps> = ({
  layer,
  updateLayer,
  active,
  panelButtons,
}) => {
  const { loc: allLoc } = useLanguage();
  const loc = allLoc.layers;
  return (
    <div className={`${styles.tabPane} ${active ? styles.active : ""}`}>
      <div>
        <h2>
          <FontAwesomeIcon icon={faImage} /> {loc.image.label}{" "}
          <Popover>
            <PopoverTrigger title={allLoc.app.moreInfo}>
              <FontAwesomeIcon icon={faCircleInfo} />
            </PopoverTrigger>
            <PopoverContent>{loc.image.recommendedSize}</PopoverContent>
          </Popover>
        </h2>
        <div className={styles.imgContainer}>
          <img
            src={layer.src}
            alt={loc.image.label}
            id={`img_${layer.id}`}
            crossOrigin="anonymous"
          />
        </div>
        <FileInput
          accept="image/*"
          onChange={(e) => {
            const input: HTMLInputElement = e.currentTarget;
            if (!input || !input.files) return;
            updateLayer(layer.id, {
              src: window.URL.createObjectURL(input.files[0]),
            });
          }}
        />
        {panelButtons}
      </div>
      <div className={styles.fields}>
        <Field
          label={
            <>
              <FontAwesomeIcon icon={faPen} /> {loc.name}
            </>
          }
        >
          <TextInput
            placeholder={loc.name}
            defaultValue={layer.name}
            onChange={(e) => {
              updateLayer(layer.id, { name: e.target.value });
            }}
          />
        </Field>
        <SliderGroup
          label={
            <>
              <FontAwesomeIcon icon={faEye} /> {loc.opacity}
            </>
          }
          min={0}
          max={1}
          step={0.01}
          value={layer.opacity !== undefined ? layer.opacity : 1}
          onChange={(e) => updateLayer(layer.id, { opacity: parseFloat(e.target.value) })}
        />
        <SliderGroup
          label={
            <>
              <FontAwesomeIcon icon={faArrowsLeftRight} /> {loc.offsetX}
            </>
          }
          min={-400}
          max={400}
          step={1}
          value={layer.offsetX}
          onChange={(e) => updateLayer(layer.id, { offsetX: parseFloat(e.target.value) })}
        />
        <SliderGroup
          label={
            <>
              <FontAwesomeIcon icon={faArrowsUpDown} /> {loc.offsetY}
            </>
          }
          min={-400}
          max={400}
          step={1}
          value={layer.offsetY}
          onChange={(e) => updateLayer(layer.id, { offsetY: parseFloat(e.target.value) })}
        />
        <SliderGroup
          label={
            <>
              <FontAwesomeIcon icon={faRotate} /> {loc.rotation}
            </>
          }
          min={-180}
          max={180}
          step={0.1}
          value={layer.rotation !== undefined ? layer.rotation : 0}
          onChange={(e) => updateLayer(layer.id, { rotation: parseFloat(e.target.value) })}
        />
        <SliderGroup
          label={
            <>
              <FontAwesomeIcon icon={faMaximize} /> {loc.scale}
            </>
          }
          min={0}
          max={3}
          step={0.1}
          value={layer.scale !== undefined ? layer.scale : 1}
          onChange={(e) => updateLayer(layer.id, { scale: parseFloat(e.target.value) })}
        />
        <Field
          inline
          label={
            <>
              <FontAwesomeIcon icon={faArrowRightArrowLeft} /> {loc.flipX}
            </>
          }
        >
          <Checkbox
            defaultChecked={layer.flipX}
            onChange={(e) => updateLayer(layer.id, { flipX: e.target.checked })}
          />
        </Field>
        {!isWebkit && <FilterPanel layer={layer} updateLayer={updateLayer} />}
      </div>
    </div>
  );
};

interface PanelButtonsProps {
  portraitActive: boolean;
  backgroundActive: boolean;
  togglePortrait: React.MouseEventHandler<HTMLButtonElement>;
  toggleBackground: React.MouseEventHandler<HTMLButtonElement>;
  openPrompt: React.MouseEventHandler<HTMLButtonElement>;
}

const PanelButtons: FunctionComponent<PanelButtonsProps> = ({
  portraitActive,
  backgroundActive,
  togglePortrait,
  toggleBackground,
  openPrompt,
}) => {
  const loc = useLanguage().loc.layers;
  return (
    <div className={styles.panelButtons}>
      <Button variant="danger" onClick={openPrompt}>
        {loc.panelButtons.delete}
      </Button>
      <Button selected={portraitActive} onClick={togglePortrait}>
        {loc.panelButtons.portrait}
      </Button>
      <Button selected={backgroundActive} onClick={toggleBackground}>
        {loc.panelButtons.background}
      </Button>
    </div>
  );
};
