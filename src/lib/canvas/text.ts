import { DialogueType, type Settings, type TextProperties } from "@/types/data";
import textPropData from "@/data/text_properties.json";

const textProperties = textPropData as { [key: string]: TextProperties };

const furiganaSize = 15;
const introSlant = (-6.25 * Math.PI) / 180;

/**
 * Matches furigana markup `(base){furigana}`.
 * Groups: 1 = base text, 2 = furigana.
 */
const furiganaPattern = /\(([^)]+)\)\{([^}]+)\}/g;

/**
 * Removes furigana markup, leaving only the base text
 */
function stripFurigana(text: string) {
  return text.replace(furiganaPattern, (_match, base) => base);
}

/**
 * Draws the dialogue text using context from canvas to draw on
 * @param ctx - Context of the canvas to draw on
 * @param lang - Language of the font to draw with
 */
function drawDialogueText(
  settings: Settings,
  dialogueType: DialogueType,
  ctx: CanvasRenderingContext2D,
  lang: string
) {
  // Get text property and text to draw
  const textProp = textProperties[lang];
  const speakerName = settings.speaker;
  const dialogue = settings.dialogueText;

  // Draw speaker name
  ctx.textAlign = "left";

  ctx.font = `${textProp.nameSize}px dragalialost_${lang}`;
  ctx.fillStyle = "white";

  switch (dialogueType) {
    case DialogueType.Caption:
      ctx.font = `${textProp.titleSize}px dragalialost_${lang}`;
      ctx.fillText(
        speakerName,
        (ctx.canvas.width - ctx.measureText(speakerName).width) / 2,
        textProp.titleYPos
      );
      ctx.fillRect(0, 430, ctx.canvas.width, 1);
      break;
    case DialogueType.Intro:
      drawSpeakerNameIntro(ctx, textProp, lang, speakerName);
      break;
    case DialogueType.Dialogue:
      ctx.fillText(speakerName, textProp.speakerXPos, textProp.speakerYPos);
      break;
  }

  // Draw dialogue
  let lines = dialogue.split("\n");

  let fontSize = textProp.dialogueSize;
  let fontWeight = textProp.fontWeight ? textProp.fontWeight : "";
  let lineHeight = textProp.lineHeight;
  let startX = textProp.dialogueXPos;
  let startY = textProp.dialogueYPos;

  ctx.fillStyle = "#012231";

  if (dialogueType === DialogueType.Intro) {
    drawTitleIntro(ctx, textProp, lang, dialogue);
    return;
  }

  let center = false;

  if (dialogueType === DialogueType.Caption) {
    fontSize = textProp.captionSize;
    startY = textProp.captionYPos;
    ctx.fillStyle = "white";
    center = true;
  } else if (
    dialogueType === DialogueType.Narration ||
    dialogueType === DialogueType.Full
  ) {
    fontSize = textProp.dialogueSize;
    lineHeight = textProp.narrationLineHeight;
    startY =
      textProp.narrationYPos - (fontSize + (lines.length - 1) * lineHeight) / 2;
    ctx.fillStyle = "white";
    center = true;
  } else if (dialogueType === DialogueType.Book) {
    fontSize = textProp.dialogueSize;
    lineHeight = textProp.narrationLineHeight;
    startY = ctx.canvas.height / 2 - ((lines.length - 1) * lineHeight) / 2;
    ctx.fillStyle = "#412c29";
    center = true;
  }

  ctx.font = `${fontWeight} ${fontSize}px dragalialost_${lang}`;

  // Draw line by line
  for (let i = 0; i < lines.length; i++) {
    let x = startX;
    if (center) {
      let base = stripFurigana(lines[i]);
      x = (ctx.canvas.width - ctx.measureText(base).width) / 2;
    }
    let y = startY + i * lineHeight;
    drawDialogueLine(ctx, lang, lines[i], fontWeight, fontSize, x, y);
  }
}

/**
 * Draws a line of text starting at the provided position
 * @param ctx - Context of the canvas to draw on
 * @param lang - Language of the font to draw with
 * @param text - Text to draw
 * @param fontWeight - Default font weight of the dialogue text in provided language
 * @param fontSize - Default size of the dialogue text in provided language
 * @param startX - Starting x position to draw text from
 * @param startY - Starting y position to draw text from
 */
function drawDialogueLine(
  ctx: CanvasRenderingContext2D,
  lang: string,
  text: string,
  fontWeight: number | string,
  fontSize: number,
  startX: number,
  startY: number
) {
  let tmp = "";
  let last = 0;
  const normalFont = `${fontWeight} ${fontSize}px dragalialost_${lang}`;
  const furiganaFont = `${furiganaSize}px dragalialost_${lang}`;

  // Draw the furigana first by removing them from the line
  text = text.replace(
    furiganaPattern,
    (_match, base, furigana, offset, _string) => {
      tmp += text.substring(last, offset);

      // Use normal font size first
      ctx.font = normalFont;
      // Measure the length so far, add the half of the text below the furigana for the center
      let center =
        startX + ctx.measureText(tmp).width + ctx.measureText(base).width / 2;

      // Change to smaller font, measure where to start the furigana
      ctx.font = furiganaFont;
      let furiganaX = center - ctx.measureText(furigana).width / 2;
      let furiganaY = startY - fontSize + 2;
      ctx.fillText(furigana, furiganaX, furiganaY);

      tmp += base;
      last = offset + base.length + furigana.length + 4;

      return base;
    }
  );

  // Draw text without furigana
  ctx.font = normalFont;
  ctx.fillText(text, startX, startY);
}

/**
 * Rotates the context for the slanted intro text, pivoting on the right edge
 * of the canvas at the given y position
 */
function applyIntroSlant(ctx: CanvasRenderingContext2D, y: number) {
  const x = ctx.canvas.width;
  ctx.translate(x, y);
  ctx.rotate(introSlant);
  ctx.translate(-x, -y);
}

/**
 * Draws the speaker's name slanted for intro
 * @param textProp - Property of the text
 * @param lang - Language of the font to draw with
 * @param speakerName - Text to draw
 */
function drawSpeakerNameIntro(
  ctx: CanvasRenderingContext2D,
  textProp: TextProperties,
  lang: string,
  speakerName: string
) {
  ctx.save();

  ctx.font = `${textProp.introNameSize}px dragalialost_${lang}`;
  let textWidth = ctx.measureText(speakerName).width;

  applyIntroSlant(ctx, textProp.introNameYPos);

  ctx.strokeStyle = "#333333";
  ctx.lineWidth = 8;
  ctx.miterLimit = 2;
  ctx.strokeText(
    speakerName,
    ctx.canvas.width - textWidth - textProp.introXPos,
    textProp.introNameYPos
  );
  ctx.fillText(
    speakerName,
    ctx.canvas.width - textWidth - textProp.introXPos,
    textProp.introNameYPos
  );

  ctx.restore();
}

/**
 * Draws the title slanted for intro
 * @param textProp - Property of the text
 * @param lang - Language of the font to draw with
 * @param text - Text to draw
 */
function drawTitleIntro(
  ctx: CanvasRenderingContext2D,
  textProp: TextProperties,
  lang: string,
  text: string
) {
  ctx.save();

  ctx.font = `${textProp.introTitleSize}px dragalialost_${lang}`;
  let textWidth = ctx.measureText(text).width;

  applyIntroSlant(ctx, textProp.introTitleYPos);

  ctx.fillStyle = "#333333";
  ctx.fillText(
    text,
    ctx.canvas.width - textWidth - textProp.introXPos,
    textProp.introTitleYPos
  );

  ctx.restore();
}

export { drawDialogueText, stripFurigana, furiganaPattern, textProperties };
