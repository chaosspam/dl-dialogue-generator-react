import styles from "./SettingsPanel.module.css";

import React, { type FunctionComponent } from "react";
import { useLanguage } from "@/i18n/language-context";
import { DialogueType, Emotion, type Settings } from "@/types/data";

import SliderGroup from "@/components/SliderGroup";
import { Button } from "@/components/ui/Button";
import { Radio } from "@/components/ui/Checkbox";
import { TextArea, TextInput } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";

interface SettingPanelProps {
  settings: Settings;
  updateSettings: (updated: Partial<Settings>) => void;
  downloadImage: (e: React.MouseEvent<Element, MouseEvent>) => Promise<void>;
  wrapLines: (dialogue: string, dialogueType: DialogueType, lang: string) => string;
}

const SettingsPanel: FunctionComponent<SettingPanelProps> = ({
  settings,
  updateSettings,
  downloadImage,
  wrapLines,
}) => {
  const { language } = useLanguage();
  const loc = language.loc.settings;

  function autoWrap() {
    const wrapped = wrapLines(settings.dialogueText, settings.dialogueType, language.code);
    updateSettings({ dialogueText: wrapped });
  }

  function updateDialogueType(e: React.ChangeEvent<HTMLSelectElement>) {
    updateSettings({ dialogueType: e.currentTarget.value as DialogueType });
  }

  function updateFont(e: React.ChangeEvent<HTMLSelectElement>) {
    updateSettings({ font: e.currentTarget.value });
  }

  function updateEmotionSide(left: boolean) {
    updateSettings({ emotionIsLeft: left });
  }

  return (
    <div id="dialogueArea" className="settings">
      <div>
        <label>{loc.speakerName}</label>
        <TextInput
          placeholder={loc.speakerName}
          id="name"
          value={settings.speaker}
          onChange={(e) => updateSettings({ speaker: e.target.value })}
        />
      </div>

      <div>
        <label>{loc.dialogueText}</label>
        <TextArea
          id="dialogue"
          cols={45}
          rows={5}
          value={settings.dialogueText}
          onChange={(e) => updateSettings({ dialogueText: e.target.value })}
        />
      </div>

      <div>
        <Button id="autoWrap" className={styles.button} onClick={autoWrap}>
          {loc.autoWrap}
        </Button>
      </div>

      <div>
        <label>{loc.dialogueType.label}</label>
        <Select value={settings.dialogueType} onChange={updateDialogueType}>
          {Object.values(DialogueType).map((type) => (
            <option key={type} value={type}>
              {loc.dialogueType.options[type]}
            </option>
          ))}
        </Select>
      </div>

      <div>
        <label>{loc.font.label}</label>
        <Select value={settings.font} onChange={updateFont}>
          {Object.entries(loc.font.options).map(([font, name]) => (
            <option key={font} value={font}>
              {name}
            </option>
          ))}
        </Select>
      </div>

      <div>
        <label>{loc.emotion.label}</label>
        <Select
          id="emotion"
          value={settings.emotion}
          onChange={(e) => updateSettings({ emotion: e.target.value as Emotion })}
        >
          {Object.values(Emotion).map((emotion) => (
            <option key={emotion} value={emotion}>
              {loc.emotion.options[emotion]}
            </option>
          ))}
        </Select>
      </div>

      <div>
        <label>{loc.emotionSide}</label>
        <Radio
          id="left"
          name="emotionside"
          checked={settings.emotionIsLeft}
          onChange={() => updateEmotionSide(true)}
        />
        <label htmlFor="left">{loc.left}</label>
        <Radio
          id="right"
          name="emotionside"
          checked={!settings.emotionIsLeft}
          onChange={() => updateEmotionSide(false)}
        />
        <label htmlFor="right">{loc.right}</label>
      </div>

      <SliderGroup
        label={loc.emotionOffsetX}
        min={-200}
        max={200}
        step={0.1}
        value={settings.emotionOffsetX}
        onChange={(e) => updateSettings({ emotionOffsetX: parseFloat(e.target.value) })}
      />

      <SliderGroup
        label={loc.emotionOffsetY}
        min={-200}
        max={200}
        step={0.1}
        value={settings.emotionOffsetY}
        onChange={(e) => updateSettings({ emotionOffsetY: parseFloat(e.target.value) })}
      />

      <div>
        <Button id="download" className={styles.button} onClick={downloadImage}>
          {loc.download}
        </Button>
      </div>
    </div>
  );
};

export default SettingsPanel;
