import styles from "./LayerEditor.module.css";
import PortraitPanel from "./PortraitPanel";
import BackgroundPanel from "./BackgroundPanel";
import UploadPanel from "./UploadPanel";
import SliderGroup from "@/components/SliderGroup";
import FilterPanel from "./FilterPanel";
import { Checkbox } from "@/components/ui/Checkbox";
import { Field, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/Field";
import { TextInput } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { loadImageSource } from "@/lib/canvas/imageSource";
// import VolumeSlider from "./VolumeSlider";

import { type FunctionComponent, useEffect, useRef, useState } from "react";

import { useLanguage } from "@/i18n/language-context";
import type { ImageSource, ImageSourceType, Layer, UpdateLayer } from "@/types/data";
import {
  ArrowLeftRight,
  Image,
  ImageUp,
  MoveHorizontal,
  MoveVertical,
  Opacity,
  Pen,
  RotateCw,
  Scaling,
  Shapes,
} from "lucide-react";

const isWebkit = navigator.userAgent.indexOf("AppleWebKit") !== -1;

interface LayerEditorProps {
  layer: Layer;
  updateLayer: UpdateLayer;
}

export interface LayerModifyProps {
  layer: Layer;
  updateLayer: UpdateLayer;
}

/** Source types the user can pick, url is internal */
type PickableSourceType = Exclude<ImageSourceType, "url">;

/** Expects to be keyed by layer id, so state resets when the selected layer changes */
export const LayerEditor: FunctionComponent<LayerEditorProps> = ({ layer, updateLayer }) => {
  // Only picks the panel to show, the image changes when one is picked in the panel
  const [sourceType, setSourceType] = useState<PickableSourceType>(() =>
    !layer.image || layer.image.type === "url" ? "file" : layer.image.type
  );

  const loc = useLanguage().loc.editor.edit;
  return (
    <>
      <div className={styles.editor}>
        <FieldSet>
          <FieldLegend>
            <Shapes /> {loc.properties.label}
          </FieldLegend>
          <Field orientation="horizontal">
            <FieldLabel>
              <Pen /> {loc.name}
            </FieldLabel>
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
                <Opacity /> {loc.opacity}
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
                <MoveHorizontal /> {loc.offsetX}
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
                <MoveVertical /> {loc.offsetY}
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
                <RotateCw /> {loc.rotation}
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
                <Scaling /> {loc.scale}
              </>
            }
            min={0}
            max={3}
            step={0.1}
            value={layer.scale !== undefined ? layer.scale : 1}
            onChange={(e) => updateLayer(layer.id, { scale: parseFloat(e.target.value) })}
          />
          <Field orientation="horizontal">
            <FieldLabel>
              <ArrowLeftRight /> {loc.flipX}
            </FieldLabel>
            <Checkbox
              defaultChecked={layer.flipX}
              onChange={(e) => updateLayer(layer.id, { flipX: e.target.checked })}
            />
          </Field>
          {!isWebkit && <FilterPanel layer={layer} updateLayer={updateLayer} />}
        </FieldSet>
        <FieldSet>
          <FieldLegend>
            <Image /> {loc.image.label}
          </FieldLegend>
          <div className={styles.imgContainer}>
            <LayerPreview image={layer.image} label={loc.image.label} />
          </div>
          <Field orientation="horizontal">
            <FieldLabel>
              <ImageUp /> {loc.image.sourceType.label}
            </FieldLabel>
            <Select
              value={sourceType}
              onChange={(e) => setSourceType(e.target.value as PickableSourceType)}
            >
              <option value="file">{loc.image.sourceType.options.fileUpload}</option>
              <option value="character">{loc.image.sourceType.options.character}</option>
              <option value="background">{loc.image.sourceType.options.background}</option>
            </Select>
          </Field>
        </FieldSet>
      </div>
      {sourceType === "file" && <UploadPanel layer={layer} updateLayer={updateLayer} />}
      {sourceType === "character" && <PortraitPanel layer={layer} updateLayer={updateLayer} />}
      {sourceType === "background" && <BackgroundPanel layer={layer} updateLayer={updateLayer} />}
    </>
  );
};

/** Matches the max size of .imgContainer */
const PREVIEW_SIZE = 256;

/**
 * Shows the image of an image source.
 * Loads its own copy, so it never draws a bitmap the renderer has released.
 */
const LayerPreview: FunctionComponent<{ image?: ImageSource; label: string }> = ({
  image,
  label,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!image) return;
    let stale = false;
    loadImageSource(image)
      .then((bitmap) => {
        const ctx = canvasRef.current?.getContext("2d");
        if (!stale && ctx) {
          // Draw at display size, CSS downscaling a large canvas aliases
          const scale = Math.min(
            1,
            (PREVIEW_SIZE * devicePixelRatio) / Math.max(bitmap.width, bitmap.height)
          );
          ctx.canvas.width = Math.round(bitmap.width * scale);
          ctx.canvas.height = Math.round(bitmap.height * scale);
          ctx.imageSmoothingQuality = "high";
          const source = halveUntil(bitmap, ctx.canvas.width);
          ctx.drawImage(source, 0, 0, ctx.canvas.width, ctx.canvas.height);
        }
        bitmap.close();
      })
      .catch((error) => console.error("Failed to load layer preview", error));
    return () => {
      stale = true;
    };
  }, [image]);

  return <canvas ref={canvasRef} role="img" aria-label={label} />;
};

/**
 * Halves the image until it is within 2x of the target width.
 * Firefox ignores imageSmoothingQuality, so one large downscale aliases there.
 */
function halveUntil(image: ImageBitmap, targetWidth: number): CanvasImageSource {
  let source: CanvasImageSource = image;
  let width = image.width;
  let height = image.height;
  while (width / 2 > targetWidth) {
    width = Math.round(width / 2);
    height = Math.round(height / 2);
    const step = new OffscreenCanvas(width, height);
    step.getContext("2d")?.drawImage(source, 0, 0, width, height);
    source = step;
  }
  return source;
}
