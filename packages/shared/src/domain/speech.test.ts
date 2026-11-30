import { describe, expect, it } from 'vitest';
import { createCardInputSchema } from '../api/cards';
import { SPEECH_LANGUAGES, languageTagSchema, voiceFor } from './languages';
import {
   MAX_SPEECH_CHARS,
   clozeAnswerSpeechText,
   clozePromptSpeechText,
   speechText,
} from './speech';

const voices = [
   { lang: 'en-US', voiceURI: 'en-us-default' },
   { lang: 'en-GB', voiceURI: 'en-gb-default' },
   { lang: 'es-ES', voiceURI: 'es-es-default' },
   { lang: 'es-MX', voiceURI: 'es-mx-default' },
];

describe('speech text', () => {
   it('flattens markdown and collapses whitespace', () => {
      expect(speechText('# Hola\n\n**buenos** [días](/x)')).toBe('Hola buenos días');
   });

   it('caps very long answers', () => {
      expect(speechText('a'.repeat(MAX_SPEECH_CHARS + 200))).toHaveLength(MAX_SPEECH_CHARS);
   });

   it('reads a cloze prompt with the answer hidden', () => {
      expect(clozePromptSpeechText('The capital is {{Paris}}.')).toBe('The capital is blank.');
   });

   it('reads the full cloze sentence once the answer is known', () => {
      expect(clozeAnswerSpeechText('The capital is {{Paris}}.')).toBe('The capital is Paris.');
   });
});

describe('pronunciation languages', () => {
   it('accepts BCP-47 tags and rejects free text', () => {
      expect(languageTagSchema.parse('es-MX')).toBe('es-MX');
      expect(languageTagSchema.parse('ES-es')).toBe('ES-es');
      expect(languageTagSchema.parse('zh-Hans-CN')).toBe('zh-Hans-CN');
      expect(languageTagSchema.safeParse('Spanish').success).toBe(false);
      expect(languageTagSchema.safeParse('').success).toBe(false);
   });

   it('stores per-side languages on a card', () => {
      const card = createCardInputSchema.parse({
         type: 'term_definition',
         front: 'hola',
         back: 'hello',
         frontLanguage: 'es-ES',
         backLanguage: 'en-US',
      });
      expect(card.frontLanguage).toBe('es-ES');
      expect(card.backLanguage).toBe('en-US');
   });

   it('offers a sample sentence for every curated language', () => {
      for (const language of SPEECH_LANGUAGES) {
         expect(language.sample.length).toBeGreaterThan(0);
      }
   });
});

describe('voice selection', () => {
   it('prefers the exact tag', () => {
      expect(voiceFor(voices, 'es-MX')).toEqual(voices[3]);
   });

   it('falls back to the same language', () => {
      expect(voiceFor(voices, 'es-AR')).toEqual(voices[2]);
   });

   it('keeps a chosen voice only when it speaks the card language', () => {
      expect(voiceFor(voices, 'es-MX', 'es-mx-default')).toEqual(voices[3]);
      expect(voiceFor(voices, 'es-MX', 'en-us-default')).toEqual(voices[3]);
      expect(voiceFor(voices, 'de-DE')).toBeNull();
   });
});
