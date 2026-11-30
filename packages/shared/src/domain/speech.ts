import { markdownToText } from './markdown';

/** Guard against pathological cards turning into minutes of narration. */
export const MAX_SPEECH_CHARS = 1200;

/**
 * Flatten stored markdown into something worth speaking. Code blocks, links,
 * headings, and list markers all lose their syntax; whitespace collapses so
 * the voice does not pause between every source line.
 */
export function speechText(source: string | null | undefined): string {
   const text = markdownToText(source ?? '')
      .replace(/\s+/g, ' ')
      .trim();
   return Array.from(text).slice(0, MAX_SPEECH_CHARS).join('');
}

/** A cloze prompt with the hidden tokens replaced by a spoken placeholder. */
export function clozePromptSpeechText(source: string): string {
   return speechText(source.replace(/\{\{(.+?)\}\}/g, ' blank ')).replace(/\s+([.,!?;:])/g, '$1');
}

/** The full cloze sentence, tokens included (used after the answer is known). */
export function clozeAnswerSpeechText(source: string): string {
   return speechText(source.replace(/\{\{(.+?)\}\}/g, '$1'));
}
