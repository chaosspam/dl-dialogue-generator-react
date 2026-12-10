import { DialogueType, Emotion, type Layer, type Settings } from "@/types/data";
import { loadTexture } from "./textures";
import { drawDialogueText } from "./text";

const emotionFromSide = 180;
const emotionYPos = 250;
const canvasWidth = 750;
const canvasHeight = 1334;
let drawing = false;

const canvas = document.createElement("canvas");
canvas.width = canvasWidth;
canvas.height = canvasHeight;

/**
 * Draws the dialogue screen based on inputs
 */
async function drawDialogueScreen(
  settings: Settings,
  layers: Layer[],
  preview?: HTMLCanvasElement
) {
  if (drawing) return;
  drawing = true;

  try {
    // Get canvas context
    const ctx: CanvasRenderingContext2D | null = canvas.getContext("2d");
    if (ctx === null) {
      throw new Error("Canvas is null");
    }

    // Get draw type
    const dialogueType = settings.dialogueType;
    const lang = settings.font;

    // Clear the canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw special background for intro and book type
    switch (dialogueType) {
      case DialogueType.Intro: {
        const introBack = await loadTexture("introBack");
        if (introBack !== null) ctx.drawImage(introBack, 0, 0);
        break;
      }
      case DialogueType.Book: {
        const book = await loadTexture("book");
        if (book !== null) ctx.drawImage(book, 0, 0);
        break;
      }
    }

    // Draw Layers
    if (layers) {
      for (let i = 0; i < layers.length; i++) {
        let layer = layers[i];
        let image = layer.image;
        if (!image.complete) {
          // If image has not loaded wait for image to load
          await new Promise((resolve, reject) => {
            image.onload = resolve;
            image.onerror = reject;
          });
        }
        drawImageWithData(
          ctx,
          canvas.width / 2,
          canvas.height / 2,
          layer,
          dialogueType === DialogueType.Intro
        );
      }
    }

    await drawEmotion(settings, ctx);

    let overlay = await loadTexture("bar");

    // Handle special overlay types

    switch (dialogueType) {
      case DialogueType.Intro:
        overlay = await loadTexture("introBar");
        break;
      case DialogueType.Full:
        overlay = await loadTexture("fullscreen");
        break;
      case DialogueType.Book:
        overlay = await loadTexture("skip_" + lang);
        break;
      case DialogueType.Caption:
      case DialogueType.Narration:
        overlay = await loadTexture("caption");
        break;
    }

    if (overlay) ctx.drawImage(overlay, 0, 0);

    // If language is not English, we draw the skip button in other language
    if (lang !== "en") {
      const skipImage = await loadTexture("skip_" + lang);
      if (skipImage) ctx.drawImage(skipImage, 0, 0);
    }

    // Wait for font load
    await document.fonts.load(`30px dragalialost_${lang}`);
    drawDialogueText(settings, dialogueType, ctx, lang);

    // Draw the editor canvas on the smaller preview canvas
    if (preview) {
      const ctxPreview = preview.getContext("2d");
      if (ctxPreview) {
        ctxPreview.clearRect(0, 0, preview.width, preview.height);
        ctxPreview.drawImage(canvas, 0, 0, preview.width, preview.height);
      }
    }
  } catch (error) {
    console.error("Failed to draw canvas", error);
  }
  drawing = false;
}

/**
 * Draws the image with given data
 * @param ctx - Context of the canvas to draw on
 * @param centerX - Where to center the image's x position at
 * @param centerY - Where to center the image y position at
 * @param layer - Data of the image
 * @param dropShadow - Whether to draw a drop shadow behind the image
 */
function drawImageWithData(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  layer: Layer,
  dropShadow: boolean = false
) {
  // Sanitize the data passed in
  const offsetX = layer.offsetX;
  const offsetY = -layer.offsetY;
  const scale = layer.scale !== undefined ? layer.scale : 1;
  const rotation = layer.rotation !== undefined ? layer.rotation : 0;

  const width = layer.image.naturalWidth * scale;
  const height = layer.image.naturalHeight * scale;
  const x = centerX - width / 2 + offsetX;
  const y = centerY - height / 2 + offsetY;

  // Save current context state
  ctx.save();

  if (layer.filter !== undefined) ctx.filter = layer.filter;

  // Move the context to the pivot before rotating
  ctx.translate(centerX + offsetX, centerY + offsetY);

  if (layer.flipX) {
    ctx.scale(-1, 1);
  }

  if (rotation !== 0) {
    ctx.rotate((rotation * Math.PI) / 180);
  }

  if (dropShadow) {
    ctx.shadowColor = "rgba(0, 0, 0, .25)";
    ctx.shadowOffsetX = 20;
    ctx.shadowOffsetY = 20;
  }

  if (layer.opacity !== undefined) ctx.globalAlpha = layer.opacity;

  ctx.translate(-centerX - offsetX, -centerY - offsetY);

  ctx.drawImage(layer.image, x, y, width, height);

  // Restore original state
  ctx.restore();
}

/**
 * Draws the emotion balloon using context from canvas to draw on
 * @param ctx - Context of the canvas to draw on
 */
async function drawEmotion(settings: Settings, ctx: CanvasRenderingContext2D) {
  const emotion: Emotion = settings.emotion;
  if (emotion !== Emotion.None) {
    const emotionImage = await loadTexture(
      emotion + (settings.emotionIsLeft ? "_l" : "_r")
    );
    if (!emotionImage) return;
    drawImageWithData(
      ctx,
      settings.emotionIsLeft
        ? emotionFromSide
        : ctx.canvas.width - emotionFromSide,
      emotionYPos,
      {
        image: emotionImage,
        offsetX: settings.emotionOffsetX,
        offsetY: settings.emotionOffsetY,
        scale: 1,
      }
    );
  }
}

export { drawDialogueScreen, canvas };
