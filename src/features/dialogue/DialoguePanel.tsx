import styles from "./DialoguePanel.module.css";

import React, { type FunctionComponent } from "react";
import { useLanguage } from "@/i18n/language-context";
import { DialogueType, Emotion, type Dialogue } from "@/types/data";

import SliderGroup from "@/components/SliderGroup";
import { Button } from "@/components/ui/Button";
import { Radio, RadioGroup } from "@/components/ui/Checkbox";
import { Field, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/Field";
import { TextArea, TextInput } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";

import { BookBookmark, MessageCircle, TextWrap } from "lucide-react";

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
      <FieldSet>
        <FieldLegend>
          <BookBookmark /> {loc.label}
        </FieldLegend>

        <Field>
          <FieldLabel>{loc.type.label}</FieldLabel>
          <Select value={dialogue.type} onChange={updateDialogueType}>
            {Object.values(DialogueType).map((type) => (
              <option key={type} value={type}>
                {loc.type.options[type]}
              </option>
            ))}
          </Select>
        </Field>

        <Field>
          <FieldLabel>{loc.title.label}</FieldLabel>
          <TextInput
            placeholder={loc.title.placeholder}
            value={dialogue.title}
            onChange={(e) => updateDialogue({ title: e.target.value })}
          />
        </Field>

        <Field>
          <FieldLabel>{loc.content.label}</FieldLabel>
          <div>
            <Button id="autoWrap" onClick={autoWrap}>
              <TextWrap /> {loc.autoWrap}
            </Button>
            <TextArea
              cols={45}
              rows={5}
              placeholder={loc.content.placeholder}
              value={dialogue.content}
              onChange={(e) => updateDialogue({ content: e.target.value })}
            />
          </div>
        </Field>

        <Field>
          <FieldLabel>{loc.font.label}</FieldLabel>
          <Select value={dialogue.font} onChange={updateFont}>
            {Object.entries(loc.font.options).map(([font, name]) => (
              <option key={font} value={font}>
                {name}
              </option>
            ))}
          </Select>
        </Field>
      </FieldSet>

      <hr className={styles.separator} />

      <FieldSet>
        <FieldLegend>
          <MessageCircle /> {loc.emotion.label}
        </FieldLegend>

        <Field>
          <FieldLabel>{loc.emotion.type}</FieldLabel>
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

        <FieldSet>
          <FieldLegend variant="label">{loc.emotion.side}</FieldLegend>
          <RadioGroup>
            <Radio
              label={loc.emotion.left}
              name="emotionside"
              checked={dialogue.emotionIsLeft}
              onChange={() => updateEmotionSide(true)}
            />
            <Radio
              label={loc.emotion.right}
              name="emotionside"
              checked={!dialogue.emotionIsLeft}
              onChange={() => updateEmotionSide(false)}
            />
          </RadioGroup>
        </FieldSet>

        <SliderGroup
          label={loc.emotion.offsetX}
          min={-200}
          max={200}
          step={0.1}
          value={dialogue.emotionOffsetX}
          onChange={(e) => updateDialogue({ emotionOffsetX: parseFloat(e.target.value) })}
        />

        <SliderGroup
          label={loc.emotion.offsetY}
          min={-200}
          max={200}
          step={0.1}
          value={dialogue.emotionOffsetY}
          onChange={(e) => updateDialogue({ emotionOffsetY: parseFloat(e.target.value) })}
        />
      </FieldSet>
    </div>
  );
};

export default DialoguePanel;
