import styles from "./DialoguePanel.module.css";

import React, { type FunctionComponent } from "react";
import { useLanguage } from "@/i18n/language-context";
import { DialogueType, Emotion, type Dialogue } from "@/types/data";

import SliderGroup from "@/components/SliderGroup";
import { Button } from "@/components/ui/Button";
import { Radio } from "@/components/ui/Checkbox";
import { Field, FieldSet } from "@/components/ui/Field";
import { TextArea, TextInput } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";

interface DialoguePanelProps {
  dialogue: Dialogue;
  updateDialogue: (updated: Partial<Dialogue>) => void;
  wrapLines: (dialogue: string, dialogueType: DialogueType, lang: string) => string;
}

const DialoguePanel: FunctionComponent<DialoguePanelProps> = ({
  dialogue,
  updateDialogue,
  wrapLines,
}) => {
  const { language } = useLanguage();
  const loc = language.loc.dialogue;

  function autoWrap() {
    const wrapped = wrapLines(dialogue.content, dialogue.type, language.code);
    updateDialogue({ content: wrapped });
  }

  function updateDialogueType(e: React.ChangeEvent<HTMLSelectElement>) {
    updateDialogue({ type: e.currentTarget.value as DialogueType });
  }

  function updateFont(e: React.ChangeEvent<HTMLSelectElement>) {
    updateDialogue({ font: e.currentTarget.value });
  }

  function updateEmotionSide(left: boolean) {
    updateDialogue({ emotionIsLeft: left });
  }

  return (
    <div id="dialogueArea" className={styles.panel}>
      <Field label={loc.title}>
        <TextInput
          placeholder={loc.title}
          value={dialogue.title}
          onChange={(e) => updateDialogue({ title: e.target.value })}
        />
      </Field>

      <Field label={loc.content}>
        <TextArea
          cols={45}
          rows={5}
          value={dialogue.content}
          onChange={(e) => updateDialogue({ content: e.target.value })}
        />
      </Field>

      <div>
        <Button id="autoWrap" onClick={autoWrap}>
          {loc.autoWrap}
        </Button>
      </div>

      <Field label={loc.type.label}>
        <Select value={dialogue.type} onChange={updateDialogueType}>
          {Object.values(DialogueType).map((type) => (
            <option key={type} value={type}>
              {loc.type.options[type]}
            </option>
          ))}
        </Select>
      </Field>

      <Field label={loc.font.label}>
        <Select value={dialogue.font} onChange={updateFont}>
          {Object.entries(loc.font.options).map(([font, name]) => (
            <option key={font} value={font}>
              {name}
            </option>
          ))}
        </Select>
      </Field>

      <Field label={loc.emotion.label}>
        <Select
          value={dialogue.emotion}
          onChange={(e) => updateDialogue({ emotion: e.target.value as Emotion })}
        >
          {Object.values(Emotion).map((emotion) => (
            <option key={emotion} value={emotion}>
              {loc.emotion.options[emotion]}
            </option>
          ))}
        </Select>
      </Field>

      <FieldSet label={loc.emotionSide}>
        <Radio
          label={loc.left}
          name="emotionside"
          checked={dialogue.emotionIsLeft}
          onChange={() => updateEmotionSide(true)}
        />
        <Radio
          label={loc.right}
          name="emotionside"
          checked={!dialogue.emotionIsLeft}
          onChange={() => updateEmotionSide(false)}
        />
      </FieldSet>

      <SliderGroup
        label={loc.emotionOffsetX}
        min={-200}
        max={200}
        step={0.1}
        value={dialogue.emotionOffsetX}
        onChange={(e) => updateDialogue({ emotionOffsetX: parseFloat(e.target.value) })}
      />

      <SliderGroup
        label={loc.emotionOffsetY}
        min={-200}
        max={200}
        step={0.1}
        value={dialogue.emotionOffsetY}
        onChange={(e) => updateDialogue({ emotionOffsetY: parseFloat(e.target.value) })}
      />
    </div>
  );
};

export default DialoguePanel;
