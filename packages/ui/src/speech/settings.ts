import { useCallback, useEffect, useState } from 'react';
import { DEFAULT_SPEECH_LANGUAGE } from '@caly/shared';

/**
 * Reader preferences for text-to-speech. Kept in `localStorage` because voices
 * belong to the browser and OS, not the account: the same user may want
 * different voices on a phone and a desktop.
 */
export type SpeechSettings = {
   /** Read a new card's prompt as soon as it appears. */
   autoSpeakPrompt: boolean;
   /** Read the answer when a flashcard is revealed. */
   autoSpeakAnswer: boolean;
   /** Speech rate passed to every utterance (0.5–1.5). */
   rate: number;
   /** BCP-47 tag used when a card has no language of its own. */
   language: string;
   /** `SpeechSynthesisVoice.voiceURI`; null lets the browser choose. */
   voiceURI: string | null;
};

export const SPEECH_STORAGE_KEY = 'takhtabush:speech';
const MIN_RATE = 0.5;
const MAX_RATE = 1.5;

function clampRate(value: number): number {
   return Math.min(MAX_RATE, Math.max(MIN_RATE, Math.round(value * 100) / 100));
}

function browserLanguage(): string {
   if (typeof navigator !== 'undefined') {
      const tag = navigator.languages?.[0] ?? navigator.language;
      if (tag) return tag;
   }
   return DEFAULT_SPEECH_LANGUAGE;
}

export function defaultSpeechSettings(): SpeechSettings {
   return {
      autoSpeakPrompt: true,
      autoSpeakAnswer: false,
      rate: 1,
      language: browserLanguage(),
      voiceURI: null,
   };
}

/** Read defensively: a corrupted or half-written value must not break study. */
export function readSpeechSettings(): SpeechSettings {
   const fallback = defaultSpeechSettings();
   try {
      const raw = localStorage.getItem(SPEECH_STORAGE_KEY);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw) as Partial<SpeechSettings>;
      return {
         autoSpeakPrompt:
            typeof parsed.autoSpeakPrompt === 'boolean'
               ? parsed.autoSpeakPrompt
               : fallback.autoSpeakPrompt,
         autoSpeakAnswer:
            typeof parsed.autoSpeakAnswer === 'boolean'
               ? parsed.autoSpeakAnswer
               : fallback.autoSpeakAnswer,
         rate:
            typeof parsed.rate === 'number' && Number.isFinite(parsed.rate)
               ? clampRate(parsed.rate)
               : fallback.rate,
         language:
            typeof parsed.language === 'string' && parsed.language.trim()
               ? parsed.language.trim()
               : fallback.language,
         voiceURI: typeof parsed.voiceURI === 'string' && parsed.voiceURI ? parsed.voiceURI : null,
      };
   } catch {
      return fallback;
   }
}

let cache: SpeechSettings | null = null;
const listeners = new Set<() => void>();

function snapshot(): SpeechSettings {
   cache ??= readSpeechSettings();
   return cache;
}

function notify() {
   for (const listener of listeners) listener();
}

/** Persist a partial change and notify every mounted speech consumer. */
export function writeSpeechSettings(patch: Partial<SpeechSettings>): SpeechSettings {
   const next: SpeechSettings = { ...snapshot(), ...patch };
   if (patch.rate !== undefined) next.rate = clampRate(patch.rate);
   cache = next;
   try {
      localStorage.setItem(SPEECH_STORAGE_KEY, JSON.stringify(next));
   } catch {
      // Private windows and sandboxed iframes can refuse storage; in-memory is enough.
   }
   notify();
   return next;
}

function refreshFromStorage() {
   cache = readSpeechSettings();
   notify();
}

/**
 * Subscribe to the shared preference store. Every call site sees the same
 * settings, including the MCP study widget and the webapp in separate frames.
 */
export function useSpeechSettings(): [
   SpeechSettings,
   (patch: Partial<SpeechSettings>) => SpeechSettings,
] {
   const [settings, setSettings] = useState(snapshot);

   useEffect(() => {
      const onChange = () => setSettings(snapshot());
      listeners.add(onChange);
      const onStorage = (event: StorageEvent) => {
         if (event.key === SPEECH_STORAGE_KEY) refreshFromStorage();
      };
      if (typeof window !== 'undefined') window.addEventListener('storage', onStorage);
      return () => {
         listeners.delete(onChange);
         if (typeof window !== 'undefined') window.removeEventListener('storage', onStorage);
      };
   }, []);

   const update = useCallback((patch: Partial<SpeechSettings>) => writeSpeechSettings(patch), []);
   return [settings, update];
}
