import { DialogueType, type TextProperties } from "@/types/data";
import type { Context2D } from "./renderer";
import { furiganaPattern, stripFurigana, textProperties } from "./text";

/**
 * Returns a dialogue string that is wrapped, where new lines are inserted to
 * where the words should break up in the dialogue box
 * @param ctx - Context used to measure the text
 * @param dialogue - The dialogue text to wrap
 * @param dialogueType - The type of the dialogue for font size
 * @param lang - Language for the font type
 * @returns The wrapped dialogue
 */
function wrapLines(
  ctx: Context2D,
  dialogue: string,
  dialogueType: DialogueType,
  lang: string
) {
  const textProp = textProperties[lang];

  // Determine the size of the font
  let fontSize = getTextFontSize(dialogueType, textProp);
  const fontWeight = textProp.fontWeight ? textProp.fontWeight : "";

  let margin = textProp.dialogueXPos;

  ctx.font = `${fontWeight} ${fontSize}px dragalialost_${lang}`;

  const canvasWidth = ctx.canvas.width;
  const maxLineWidth = canvasWidth - 2 * margin;
  // Break down dialogue to tokens
  const tokens = dialogue.split(/\s+/);
  const lines = [];
  let currLine: string[] = [];

  while (tokens.length > 0) {
    // Grab a token
    const token = tokens.shift();
    if (token === undefined) break;

    // We first add the token to the current line
    const line: string[] = [...currLine, token];
    const lineText = line.join(" ");

    // We measure the length of the text in the line
    const base = stripFurigana(lineText);
    const lineWidth = ctx.measureText(base).width;

    // If the line is shorter than max width, we add the token to the line
    if (lineWidth <= maxLineWidth) {
      currLine = line;
      if (tokens.length === 0) {
        lines.push(currLine.join(" "));
      }
    } else {
      // Otherwise, we check if this is the only token in this line

      // If it is, we need to break up this token (sad)
      if (line.length === 1) {
        let subTokens: string[] = [];
        let last = 0;
        token.replace(furiganaPattern, (match, _base, _furigana, offset) => {
          subTokens = subTokens.concat(token.substring(last, offset).split(""));
          subTokens.push(match);
          last = offset + match.length;
          return match;
        });
        subTokens = subTokens.concat(token.substring(last).split(""));

        let fragment = "";
        while (subTokens.length > 0) {
          // Grab a subToken
          const subToken = subTokens.shift();
          if (subToken === undefined) break;
          // Add the subToken to the fragment
          const lineText = fragment + subToken;
          // We measure the length of the fragment
          const base = stripFurigana(lineText);
          const fragWidth = ctx.measureText(base).width;

          // If the fragment is shorter than max width, we add the subToken to the fragment
          if (fragWidth <= maxLineWidth) {
            fragment = lineText;
          } else {
            // Otherwise, we check this is a single subToken that's too big
            currLine = [];
            // If it is, we can't break it up further, so we just push it
            if (fragment === "") {
              lines.push(lineText);
              // Otherwise, we join this and the remaining subTokens back as a token
              // Push the current fragment as a line, and get a new line
            } else {
              lines.push(fragment);
              subTokens.unshift(subToken);
              tokens.unshift(subTokens.join(""));
              subTokens = [];
            }
          }
        }

        // Otherwise, we place this token back in the queue
        // and get a new line
      } else {
        lines.push(currLine.join(" "));
        currLine = [];
        tokens.unshift(token);
      }
    }
  }
  return lines.join("\n");
}

function getTextFontSize(
  dialogueType: DialogueType,
  textProperties: TextProperties
) {
  switch (dialogueType) {
    case DialogueType.Caption:
      return textProperties.captionSize;
    default:
      return textProperties.dialogueSize;
  }
}

export { wrapLines };
