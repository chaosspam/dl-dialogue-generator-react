import styles from "./LayerEditor.module.css";
import PortraitPanel from "./PortraitPanel";
import BackgroundPanel from "./BackgroundPanel";
import SliderGroup from "@/components/SliderGroup";
import FilterPanel from "./FilterPanel";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { Field, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/Field";
import { FileInput, TextInput } from "@/components/ui/Input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/Popover";
// import VolumeSlider from "./VolumeSlider";

import { type FunctionComponent, useState } from "react";

import { useLanguage } from "@/i18n/language-context";
import type { Layer, UpdateLayer } from "@/types/data";
import {
  ArrowLeftRight,
  Image,
  ImageUp,
  Info,
  MoveHorizontal,
  MoveVertical,
  Opacity,
  Pen,
  RotateCw,
  Scaling,
  Shapes,
  WandSparkles,
} from "lucide-react";

const isWebkit = navigator.userAgent.indexOf("AppleWebKit") !== -1;

interface LayerEditorProps {
  layer: Layer;
  updateLayer: UpdateLayer;
}

export interface LayerModifyProps {
  activeLayer: number;
  updateLayer: UpdateLayer;
}

export const LayerEditor: FunctionComponent<LayerEditorProps> = ({ layer, updateLayer }) => {
  const [portraitPanelActive, setPortraitPanelActive] = useState(false);
  const [backgroundPanelActive, setBackgroundPanelActive] = useState(false);

  const togglePortraitPanel = () => {
    setPortraitPanelActive(!portraitPanelActive);
    setBackgroundPanelActive(false);
  };

  const toggleBackgroundPanel = () => {
    setBackgroundPanelActive(!backgroundPanelActive);
    setPortraitPanelActive(false);
  };

  const { loc: allLoc } = useLanguage();
  const loc = allLoc.editor.edit;
  return (
    <>
      {/* Keyed so uncontrolled inputs reset when the selected layer changes */}
      <div key={layer.id} className={styles.editor}>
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
          <FieldLabel>
            <ImageUp /> {loc.image.sourceType.label}
          </FieldLabel>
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
          />{" "}
          <Popover>
            <PopoverTrigger title={allLoc.app.moreInfo}>
              <Info />
            </PopoverTrigger>
            <PopoverContent>{loc.image.recommendedSize}</PopoverContent>
          </Popover>
          <PanelButtons
            togglePortrait={togglePortraitPanel}
            toggleBackground={toggleBackgroundPanel}
            portraitActive={portraitPanelActive}
            backgroundActive={backgroundPanelActive}
          />
        </FieldSet>
      </div>
      {portraitPanelActive && (
        <PortraitPanel activeLayer={layer.id ?? 0} updateLayer={updateLayer} />
      )}
      {backgroundPanelActive && (
        <BackgroundPanel activeLayer={layer.id ?? 0} updateLayer={updateLayer} />
      )}
    </>
  );
};

interface PanelButtonsProps {
  portraitActive: boolean;
  backgroundActive: boolean;
  togglePortrait: React.MouseEventHandler<HTMLButtonElement>;
  toggleBackground: React.MouseEventHandler<HTMLButtonElement>;
}

const PanelButtons: FunctionComponent<PanelButtonsProps> = ({
  portraitActive,
  backgroundActive,
  togglePortrait,
  toggleBackground,
}) => {
  const loc = useLanguage().loc.editor.edit;
  return (
    <div className={styles.panelButtons}>
      <Button selected={portraitActive} onClick={togglePortrait}>
        {loc.panelButtons.portrait}
      </Button>
      <Button selected={backgroundActive} onClick={toggleBackground}>
        {loc.panelButtons.background}
      </Button>
    </div>
  );
};
