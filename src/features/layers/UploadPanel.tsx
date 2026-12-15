import pickerStyles from "./PickerPanel.module.css";
import styles from "./UploadPanel.module.css";

import { useState, type DragEvent, type FunctionComponent } from "react";
import { ImageUp } from "lucide-react";
import { useLanguage } from "@/i18n/language-context";
import type { LayerModifyProps } from "./LayerEditor";

const UploadPanel: FunctionComponent<LayerModifyProps> = ({ layer, updateLayer }) => {
  const loc = useLanguage().loc.editor.edit.image;
  const [dragging, setDragging] = useState(false);

  function upload(file: File | undefined) {
    if (!file?.type.startsWith("image/")) return;
    updateLayer(layer.id, { image: { type: "file", file } });
  }

  function onDragOver(e: DragEvent) {
    e.preventDefault();
    setDragging(true);
  }

  function onDragLeave(e: DragEvent<HTMLElement>) {
    // Leaving into a child still counts as over the zone
    if (e.currentTarget.contains(e.relatedTarget as Node | null)) return;
    setDragging(false);
  }

  function onDrop(e: DragEvent) {
    e.preventDefault();
    setDragging(false);
    upload(e.dataTransfer.files[0]);
  }

  const fileName = layer.image?.type === "file" ? layer.image.file.name : null;

  return (
    <div className={pickerStyles.panel}>
      <h3>{loc.sourceType.options.fileUpload}</h3>
      <label
        className={`${styles.dropZone}${dragging ? ` ${styles.dragging}` : ""}`}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
      >
        <input
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={(e) => upload(e.currentTarget.files?.[0])}
        />
        <ImageUp aria-hidden />
        <span>{loc.dropHint}</span>
        {fileName && <span className={styles.fileName}>{fileName}</span>}
        <small>{loc.recommendedSize}</small>
      </label>
    </div>
  );
};

export default UploadPanel;
