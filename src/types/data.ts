export const Emotion = {
  None: "none",
  Anger: "anger",
  Bad: "bad",
  Exclamation: "exclamation",
  Heart: "heart",
  Inspiration: "inspiration",
  Note: "note",
  Notice: "notice",
  Question: "question",
  Sleep: "sleep",
  Sweat: "sweat",
} as const;

export type Emotion = (typeof Emotion)[keyof typeof Emotion];

export const DialogueType = {
  Dialogue: "dialogue",
  Intro: "intro",
  Caption: "caption",
  Full: "full",
  Narration: "narration",
  Book: "book",
} as const;

export type DialogueType = (typeof DialogueType)[keyof typeof DialogueType];

/** Where a layer's image comes from, enough to load it again */
export type ImageSource =
  /** Not serializable, the file only lives for the session */
  | { type: "file"; file: File }
  /** Internal, for the example layers */
  | { type: "url"; url: string }
  /** fileName from background_data.json */
  | { type: "background"; fileName: string }
  /** Atlas cells as [face, mouth] per head, e.g. [face, mouth, face2, mouth2] */
  | { type: "character"; id: string; parts: number[] };

export type ImageSourceType = ImageSource["type"];
export type CharacterImageSource = Extract<ImageSource, { type: "character" }>;

export interface Layer {
  name?: string;
  id?: number;
  image?: ImageSource;
  offsetX: number;
  offsetY: number;
  rotation?: number;
  scale?: number;
  opacity?: number;
  flipX?: boolean;
  filter?: string;
}

export type UpdateLayer = (updateLayerId: number | undefined, updated: Partial<Layer>) => void;

export interface Dialogue {
  title: string;
  content: string;
  type: DialogueType;
  font: string;
  emotion: Emotion;
  emotionIsLeft: boolean;
  emotionOffsetX: number;
  emotionOffsetY: number;
}

export interface TextProperties {
  bookYPos: number;
  captionSize: number;
  captionYPos: number;
  fontWeight?: number | string;
  dialogueSize: number;
  dialogueXPos: number;
  dialogueYPos: number;
  introNameSize: number;
  introNameYPos: number;
  introTitleSize: number;
  introTitleYPos: number;
  introXPos: number;
  lineHeight: number;
  nameSize: number;
  narrationLineHeight: number;
  narrationYPos: number;
  speakerXPos: number;
  speakerYPos: number;
  titleSize: number;
  titleYPos: number;
}
