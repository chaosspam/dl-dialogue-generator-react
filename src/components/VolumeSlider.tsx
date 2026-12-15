import { Volume2 } from "lucide-react";
import { type FunctionComponent, type MutableRefObject, useEffect, useRef, useState } from "react";
import { useLanguage } from "@/i18n/language-context";
import { Field, FieldLabel } from "./ui/Field";
import { NumberInput } from "./ui/Input";
import { Slider } from "./ui/Slider";

const VolumeSlider: FunctionComponent = () => {
  const [volume, setVolume] = useState(0);
  const { loc } = useLanguage();
  const audioSource: MutableRefObject<null | HTMLAudioElement> = useRef(null);

  const startPlaying = () => {
    if (!audioSource || !audioSource.current) {
      audioSource.current = new Audio("ngn.mp3");
      audioSource.current.loop = true;
    }
    audioSource.current.play();
  };

  useEffect(() => {
    if (audioSource && audioSource.current) {
      audioSource.current.volume = volume;

      if (volume === 0) {
        audioSource.current.pause();
      } else {
        audioSource.current.play();
      }
    }
  }, [volume]);

  return (
    <Field orientation="horizontal">
      <FieldLabel>
        <Volume2 /> {loc.editor.edit.volume}
      </FieldLabel>
      <Slider
        min={0}
        max={1}
        step={0.01}
        value={volume}
        onChange={(e) => setVolume(parseFloat(e.currentTarget.value))}
        onClickCapture={startPlaying}
        onTouchStartCapture={startPlaying}
      />
      <NumberInput
        min={0}
        max={1}
        step={0.01}
        value={volume}
        onChange={(e) => setVolume(parseFloat(e.currentTarget.value))}
        onClickCapture={startPlaying}
        onTouchStartCapture={startPlaying}
      />
    </Field>
  );
};

export default VolumeSlider;
