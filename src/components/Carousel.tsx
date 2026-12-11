import styles from "./Carousel.module.css";
import arrow_prev_off from "@/assets/arrow_prev_off.png";
import arrow_next_off from "@/assets/arrow_next_off.png";
import arrow_prev_on from "@/assets/arrow_prev_on.png";
import arrow_next_on from "@/assets/arrow_next_on.png";

import { type FunctionComponent, type JSX, useState } from "react";

interface CarouselProps {
  items: JSX.Element[];
  carouselSize: number;
}

export const Carousel: FunctionComponent<CarouselProps> = ({
  items,
  carouselSize,
}) => {
  const [index, setIndex] = useState(0);
  const [leftOver, setLeftOver] = useState(false);
  const [rightOver, setRightOver] = useState(false);

  const backgroundImages = items.slice(index, index + carouselSize);

  function prev() {
    let newIndex = index - carouselSize;
    if (newIndex < 0) {
      newIndex = 0;
    }
    return newIndex;
  }

  function next() {
    let newIndex = index + carouselSize;
    if (newIndex >= items.length) {
      return index;
    } else {
      return newIndex;
    }
  }

  return (
    <div className={styles.carousel}>
      <img
        className={styles.arrow}
        role="button"
        onClick={() => setIndex(prev())}
        onMouseEnter={() => setLeftOver(true)}
        onMouseLeave={() => setLeftOver(false)}
        src={leftOver ? arrow_prev_on : arrow_prev_off}
        alt="Previous"
      />
      <div className={styles.container}>{backgroundImages}</div>
      <img
        className={styles.arrow}
        role="button"
        onClick={() => setIndex(next())}
        onMouseEnter={() => setRightOver(true)}
        onMouseLeave={() => setRightOver(false)}
        src={rightOver ? arrow_next_on : arrow_next_off}
        alt="Next"
      />
    </div>
  );
};

interface CarouselItemProps {
  src: string;
  alt: string;
  className?: string;
  onClick: React.MouseEventHandler<HTMLImageElement> | undefined;
}

export const CarouselItem: FunctionComponent<CarouselItemProps> = ({
  src,
  alt,
  className,
  onClick,
}) => {
  return <img src={src} alt={alt} className={className} onClick={onClick} />;
};
