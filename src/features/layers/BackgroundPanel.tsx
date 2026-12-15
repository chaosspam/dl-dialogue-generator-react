import styles from "./PickerPanel.module.css";

import type { FunctionComponent } from "react";
import { useLanguage } from "@/i18n/language-context";
import { LocText } from "@/i18n/LocText";
import { Carousel, CarouselItem } from "@/components/Carousel";
import type { LayerModifyProps } from "./LayerEditor";
import type { Layer, UpdateLayer } from "@/types/data";
import backgroundData from "@/data/background_data.json";

const THUMB_URL = "images/background_images/downsized/";
const CAROUSEL_SIZE = 12;

interface BackgroundItem {
  fileName: string;
  url: string;
}

const BackgroundPanel: FunctionComponent<LayerModifyProps> = ({ layer, updateLayer }) => {
  const loc = useLanguage().loc.editor.edit.background;
  const activeLayer = layer.id ?? 0;
  const backgroundItems = getBackgroundItems(backgroundData.background, activeLayer, updateLayer);
  const skyboxItems = getBackgroundItems(backgroundData.skybox, activeLayer, updateLayer);
  const cloudItems = getBackgroundItems(backgroundData.cloud, activeLayer, updateLayer);
  const overlayItems = getBackgroundItems(backgroundData.overlay, activeLayer, updateLayer);

  return (
    <div className={styles.panel}>
      <h3>{loc.title}</h3>
      <div>
        <h4 className={styles.sectionTitle}>{loc.full}</h4>
        <hr />
        <Carousel items={backgroundItems} carouselSize={CAROUSEL_SIZE} />
        <details>
          <summary>
            {loc.skybox}
            <hr />
          </summary>
          <Carousel items={skyboxItems} carouselSize={CAROUSEL_SIZE} />
        </details>
        <details>
          <summary>
            {loc.cloud}
            <hr />
          </summary>
          <Carousel items={cloudItems} carouselSize={CAROUSEL_SIZE} />
        </details>
        <details>
          <summary>
            {loc.overlay}
            <hr />
          </summary>
          <Carousel items={overlayItems} carouselSize={CAROUSEL_SIZE} />
        </details>
      </div>

      <p>
        <small>
          <LocText
            text={loc.attribution}
            values={{
              link: (
                <a
                  href="https://dragalialost.wiki/w/Category:Background_Art"
                  target="_blank"
                  rel="noreferrer"
                >
                  {loc.link}
                </a>
              ),
            }}
          />
        </small>
      </p>
    </div>
  );
};

function defaultSettings(image: BackgroundItem): Partial<Layer> {
  return { image: { type: "background", fileName: image.fileName }, offsetY: 65, scale: 1.2 };
}

function getBackgroundItems(
  images: BackgroundItem[],
  activeLayer: number,
  updateLayer: UpdateLayer
) {
  return images.map((image) => {
    const onClick = () => updateLayer(activeLayer, defaultSettings(image));
    return (
      <CarouselItem
        key={image.fileName}
        src={`${THUMB_URL}${image.fileName}.webp`}
        alt={image.fileName}
        className={styles.item}
        onClick={onClick}
      />
    );
  });
}

export default BackgroundPanel;
