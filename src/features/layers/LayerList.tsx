import styles from "./LayerList.module.css";
import LayerDeletePrompt from "./LayerDeletePrompt";
import { Button } from "@/components/ui/Button";

import { type FunctionComponent, useState } from "react";

import {
  DndContext,
  useSensor,
  useSensors,
  MouseSensor,
  TouchSensor,
  closestCenter,
} from "@dnd-kit/core";
import { SortableContext, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { restrictToParentElement, restrictToVerticalAxis } from "@dnd-kit/modifiers";

import { useLanguage } from "@/i18n/language-context";
import type { Layer } from "@/types/data";
import type { LayerOperations } from "./useLayers";
import { Layers2, GripVertical, Plus, Trash2 } from "lucide-react";
import { FieldLegend, FieldSet } from "@/components/ui/Field";

interface LayerListProps {
  layers: Layer[];
  activeLayerId: number;
  selectLayer: (layerId: number) => void;
  layerOperations: LayerOperations;
}

export const LayerList: FunctionComponent<LayerListProps> = ({
  layers,
  activeLayerId,
  selectLayer,
  layerOperations,
}) => {
  const [deleteTargetId, setDeleteTargetId] = useState<number | null>(null);
  const { addLayerDefault, removeLayer, reorderLayer } = layerOperations;
  const loc = useLanguage().loc.layers;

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

  // Layers are drawn in array order, so the topmost layer is last; list it first
  const displayed = layers.toReversed();
  const canDelete = layers.length > 1;

  return (
    <div className={styles.layerList}>
      <FieldSet>
        <FieldLegend>
          <Layers2 /> {loc.newLayer}
        </FieldLegend>
        <Button
          onClick={addLayerDefault}
          title={loc.addLayer}
          style={{ position: "relative", top: 0, marginTop: "-var(--space-2)" }}
        >
          <Plus /> {loc.addLayer}
        </Button>
        <DndContext
          sensors={sensors}
          onDragEnd={reorderLayer}
          collisionDetection={closestCenter}
          modifiers={[restrictToVerticalAxis, restrictToParentElement]}
        >
          <ul className={styles.list}>
            <SortableContext
              items={displayed.map((layer) => `tab_${layer.id}`)}
              strategy={verticalListSortingStrategy}
            >
              {displayed.map((layer) => (
                <LayerListItem
                  key={layer.id}
                  layer={layer}
                  active={layer.id === activeLayerId}
                  canDelete={canDelete}
                  onSelect={selectLayer}
                  onDelete={setDeleteTargetId}
                />
              ))}
            </SortableContext>
          </ul>
        </DndContext>
      </FieldSet>
      <LayerDeletePrompt
        active={deleteTargetId !== null}
        removeLayer={() => {
          if (deleteTargetId !== null) removeLayer(deleteTargetId);
        }}
        closePrompt={() => setDeleteTargetId(null)}
      />
    </div>
  );
};

interface LayerListItemProps {
  layer: Layer;
  active: boolean;
  canDelete: boolean;
  onSelect: (layerId: number) => void;
  onDelete: (layerId: number) => void;
}

const LayerListItem: FunctionComponent<LayerListItemProps> = ({
  layer,
  active,
  canDelete,
  onSelect,
  onDelete,
}) => {
  const loc = useLanguage().loc.layers;
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: `tab_${layer.id}` });

  const style = {
    transform: transform ? `translate3d(${transform.x}px, ${transform.y}px, 0)` : undefined,
    transition,
  };

  const classes = [styles.item, active && styles.active, isDragging && styles.dragging];

  return (
    <li ref={setNodeRef} style={style} className={classes.filter(Boolean).join(" ")}>
      <button
        ref={setActivatorNodeRef}
        className={styles.handle}
        title={loc.reorder}
        {...listeners}
        {...attributes}
      >
        <GripVertical />
        <span className="sr-only">{loc.reorder}</span>
      </button>
      <button className={styles.name} aria-pressed={active} onClick={() => onSelect(layer.id ?? 0)}>
        {layer.name}
      </button>
      <button
        className={styles.delete}
        title={loc.panelButtons.delete}
        disabled={!canDelete}
        onClick={() => onDelete(layer.id ?? 0)}
      >
        <Trash2 />
        <span className="sr-only">{loc.panelButtons.delete}</span>
      </button>
    </li>
  );
};
