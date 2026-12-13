import { faVolumeUp } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { type FunctionComponent, type MutableRefObject, useEffect, useRef, useState } from "react";
import { useLanguage } from "@/i18n/language-context";
import { Field } from "./ui/Field";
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
    <Field
      label={
        <>
          <FontAwesomeIcon icon={faVolumeUp} /> {loc.layers.volume}
        </>
      }
    >
      <div className="input-group">
        <NumberInput
          min={0}
          max={1}
          step={0.01}
          value={volume}
          onChange={(e) => setVolume(parseFloat(e.currentTarget.value))}
          onClickCapture={startPlaying}
          onTouchStartCapture={startPlaying}
        />
        <Slider
          min={0}
          max={1}
          step={0.01}
          value={volume}
          onChange={(e) => setVolume(parseFloat(e.currentTarget.value))}
          onClickCapture={startPlaying}
          onTouchStartCapture={startPlaying}
        />
      </div>
    </Field>
  );
};

export default VolumeSlider;
