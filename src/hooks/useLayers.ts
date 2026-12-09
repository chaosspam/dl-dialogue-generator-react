import { useState } from "react";
import type { DragEndEvent } from "@dnd-kit/core";
import type { Language } from "../context/language-context";
import type { Layer, UpdateLayer } from "../types/data";

export interface LayerOperations {
  addLayerDefault: () => Layer;
  removeLayer: (id: number) => void;
  reorderLayer: (result: DragEndEvent) => void;
  updateLayer: UpdateLayer;
}

let layerId = 0;

/**
 * Layer list state and the operations that modify it
 * @param loc - Localized layer strings, used for default layer names
 */
export function useLayers(loc: Language["loc"]["layers"]) {
  const [layers, setLayers] = useState<Layer[]>(() => [
    newLayer(loc.default.background, "images/exampleBackground.png"),
    newLayer(loc.default.portrait, "images/examplePortrait.png"),
  ]);

  /**
   * Add a new default layer
   */
  function addLayerDefault(): Layer {
    return addLayer(
      `${loc.layer} ${layers.length + 1}`,
      "images/examplePortrait.png"
    );
  }

  /**
   * Add a new layer
   * @param {string} layerName - Name of the new layer to add
   * @param {string} imgSrc - Image source for the new layer
   */
  function addLayer(layerName: string, imgSrc: string): Layer {
    const toAdd = newLayer(layerName, imgSrc);
    setLayers([...layers, toAdd]);
    return toAdd;
  }

  /**
   * Remove the layer that is set to be removed
   */
  function removeLayer(id: number) {
    if (layers.length <= 1) return;
    setLayers(layers.filter((layer) => layer.id !== id));
  }

  /**
   * Reorder the layers based on the document order
   */
  function reorderLayer(result: DragEndEvent) {
    if (result.over) {
      const over = result.over;
      // Get the tabs
      setLayers((prevLayers) => {
        const layers = [...prevLayers];
        const fromIndex = layers.findIndex(
          (x) => `tab_${x.id}` === result.active.id
        );
        const toIndex = layers.findIndex((x) => `tab_${x.id}` === over.id);
        if (fromIndex !== -1 && toIndex !== -1 && fromIndex !== toIndex) {
          const tmp = layers[fromIndex];
          const dir = toIndex < fromIndex ? -1 : 1;
          for (let i = fromIndex; i !== toIndex; i += dir) {
            layers[i] = layers[i + dir];
          }
          layers[toIndex] = tmp;
        }
        return layers;
      });
    }
  }

  function updateLayer(
    updateLayerId: number | undefined,
    updated: Partial<Layer>
  ) {
    setLayers((prevLayers) =>
      prevLayers.map((layer) =>
        layer.id === updateLayerId ? Object.assign({}, layer, updated) : layer
      )
    );
  }

  const layerOperations: LayerOperations = {
    updateLayer,
    addLayerDefault,
    removeLayer,
    reorderLayer,
  };

  return { layers, layerOperations };
}

/**
 * Returns a new layer object
 * @param {string} layerName - Name of the new layer to add
 * @param {string} imgSrc - Image source for the new layer
 */
function newLayer(layerName: string, imgSrc: string): Layer {
  // Get a new id
  const layerId = getNewId();
  const image = new Image();
  image.src = imgSrc;

  // Create data for new layer
  let newLayer: Layer = {
    name: layerName,
    id: layerId,
    image: image,
    src: imgSrc,
    offsetX: 0,
    offsetY: 0,
    rotation: 0,
    scale: 1,
    opacity: 1,
    flipX: false,
    filter: "",
  };

  return newLayer;
}

/**
 * Generate a new id to associate with a new layer
 * @returns {number} A new number id
 */
function getNewId() {
  layerId++;
  return layerId;
}
