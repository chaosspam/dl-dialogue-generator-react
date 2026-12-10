import { DialogueType, type Layer, type Settings } from "@/types/data";
import { DrawResources, type LoadedResources } from "./resources";
import { drawDialogueText } from "./text";
import { wrapLines } from "./wrap";

/**
 * 2D context the renderer draws with. Includes the OffscreenCanvas context so
 * the drawing code is ready for a switch to OffscreenCanvas.
 */
export type Context2D =
  | CanvasRenderingContext2D
  | OffscreenCanvasRenderingContext2D;

const emotionFromSide = 180;
const emotionYPos = 250;
const canvasWidth = 750;
const canvasHeight = 1334;

export interface DrawRequest {
  settings: Settings;
  layers: Layer[];
  preview?: HTMLCanvasElement;
}

/**
 * Renders dialogue screens onto a full size canvas.
 *
 * Draw requests are queued: only the latest pending request is kept, its
 * resources are loaded, and then it is painted synchronously. A request that
 * is superseded while its resources load is skipped.
 */
export class DialogueRenderer {
  readonly canvas: HTMLCanvasElement;
  private readonly ctx: Context2D;
  private readonly resources = new DrawResources();
  private pending: DrawRequest | null = null;
  /** Runs while there are draw requests to process, null when idle */
  private queue: Promise<void> | null = null;

  constructor() {
    this.canvas = document.createElement("canvas");
    this.canvas.width = canvasWidth;
    this.canvas.height = canvasHeight;

    const ctx = this.canvas.getContext("2d");
    if (ctx === null) throw new Error("Canvas 2D context is not available");
    this.ctx = ctx;
  }

  /**
   * Requests a draw of the dialogue screen, replacing any request that has not
   * started painting yet
   * @param preview - Canvas to copy the result onto, scaled to fit
   */
  draw(settings: Settings, layers: Layer[], preview?: HTMLCanvasElement) {
    this.pending = { settings, layers, preview };
    this.queue ??= this.processQueue();
  }

  /**
   * Returns the canvas content as a PNG, once all requested draws are done
   */
  async toBlob(): Promise<Blob | null> {
    await this.queue;
    return new Promise((resolve) => this.canvas.toBlob(resolve, "image/png"));
  }

  /**
   * Wraps dialogue to fit the dialogue box, see {@link wrapLines}
   */
  wrapLines(dialogue: string, dialogueType: DialogueType, lang: string) {
    return wrapLines(this.ctx, dialogue, dialogueType, lang);
  }

  private async processQueue() {
    while (this.pending !== null) {
      const request = this.pending;
      this.pending = null;
      try {
        const resources = await this.resources.load(request);
        // A newer request came in while loading, so this one is stale
        if (this.pending !== null) continue;
        this.paint(request, resources);
      } catch (error) {
        console.error("Failed to draw canvas", error);
      }
    }
    this.queue = null;
  }

  private paint(request: DrawRequest, resources: LoadedResources) {
    const { settings, layers, preview } = request;
    const ctx = this.ctx;
    const dialogueType = settings.dialogueType;

    // Clear the canvas
    ctx.clearRect(0, 0, canvasWidth, canvasHeight);

    // Draw special background for intro and book type
    if (resources.background) ctx.drawImage(resources.background, 0, 0);

    // Draw Layers
    layers.forEach((layer, i) => {
      const image = resources.layers[i];
      if (!image) return;
      drawImageWithData(
        ctx,
        image,
        canvasWidth / 2,
        canvasHeight / 2,
        layer,
        dialogueType === DialogueType.Intro
      );
    });

    if (resources.emotion) drawEmotion(ctx, settings, resources.emotion);

    if (resources.overlay) ctx.drawImage(resources.overlay, 0, 0);

    // If language is not English, we draw the skip button in other language
    if (resources.skip) ctx.drawImage(resources.skip, 0, 0);

    drawDialogueText(settings, dialogueType, ctx, settings.font);

    // Draw the editor canvas on the smaller preview canvas
    if (preview) {
      const ctxPreview = preview.getContext("2d");
      if (ctxPreview) {
        ctxPreview.clearRect(0, 0, preview.width, preview.height);
        ctxPreview.drawImage(this.canvas, 0, 0, preview.width, preview.height);
      }
    }
  }
}

/**
 * Draws the image with given data
 * @param ctx - Context of the canvas to draw on
 * @param image - Image to draw
 * @param centerX - Where to center the image's x position at
 * @param centerY - Where to center the image y position at
 * @param layer - Position and effects to draw the image with
 * @param dropShadow - Whether to draw a drop shadow behind the image
 */
function drawImageWithData(
  ctx: Context2D,
  image: ImageBitmap,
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

  const width = image.width * scale;
  const height = image.height * scale;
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

  ctx.drawImage(image, x, y, width, height);

  // Restore original state
  ctx.restore();
}

/**
 * Draws the emotion balloon using context from canvas to draw on
 * @param ctx - Context of the canvas to draw on
 * @param image - Emotion balloon texture for the chosen side
 */
function drawEmotion(ctx: Context2D, settings: Settings, image: ImageBitmap) {
  drawImageWithData(
    ctx,
    image,
    settings.emotionIsLeft
      ? emotionFromSide
      : ctx.canvas.width - emotionFromSide,
    emotionYPos,
    {
      offsetX: settings.emotionOffsetX,
      offsetY: settings.emotionOffsetY,
      scale: 1,
    }
  );
}
