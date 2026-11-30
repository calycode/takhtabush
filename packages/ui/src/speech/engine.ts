import { MAX_SPEECH_CHARS, voiceFor } from '@caly/shared';

/** One utterance at a time, matching the single global speech queue browsers expose. */
export type SpeechStatus = {
   /** Caller-provided id, so a button can tell whether *it* is speaking. */
   id: string | null;
   text: string | null;
};

export type SpeakOptions = {
   id?: string;
   /** BCP-47 tag; omitted means the caller's default language. */
   language?: string | null;
   rate?: number;
   voiceURI?: string | null;
};

let status: SpeechStatus = { id: null, text: null };
let active: SpeechSynthesisUtterance | null = null;
const statusListeners = new Set<() => void>();

function synth(): SpeechSynthesis | null {
   if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
   return window.speechSynthesis;
}

/** Voice support is optional; every caller must degrade to silent controls. */
export function speechSupported(): boolean {
   return Boolean(synth()) && typeof SpeechSynthesisUtterance !== 'undefined';
}

export function listVoices(): SpeechSynthesisVoice[] {
   try {
      return synth()?.getVoices() ?? [];
   } catch {
      return [];
   }
}

export function getSpeechStatus(): SpeechStatus {
   return status;
}

export function subscribeSpeechStatus(listener: () => void): () => void {
   statusListeners.add(listener);
   return () => statusListeners.delete(listener);
}

function setStatus(next: SpeechStatus) {
   status = next;
   for (const listener of statusListeners) listener();
}

function clampRate(value: number): number {
   return Math.min(1.5, Math.max(0.5, value));
}

/**
 * Speak one utterance, replacing anything already playing. Returns false when
 * the browser has no speech engine or the text is empty.
 */
export function speakText(text: string, options: SpeakOptions = {}): boolean {
   const engine = synth();
   const value = text.replace(/\s+/g, ' ').trim().slice(0, MAX_SPEECH_CHARS);
   if (!engine || !value || typeof SpeechSynthesisUtterance === 'undefined') return false;

   let utterance: SpeechSynthesisUtterance;
   try {
      utterance = new SpeechSynthesisUtterance(value);
   } catch {
      return false;
   }

   cancelSpeech();
   const language = options.language?.trim();
   if (language) utterance.lang = language;
   utterance.rate = clampRate(options.rate ?? 1);

   const voice = language
      ? voiceFor(listVoices(), language, options.voiceURI)
      : (listVoices().find((item) => item.voiceURI === options.voiceURI) ?? null);
   if (voice) utterance.voice = voice;

   const finish = () => {
      if (active !== utterance) return;
      active = null;
      setStatus({ id: null, text: null });
   };
   utterance.onend = finish;
   utterance.onerror = finish;

   active = utterance;
   setStatus({ id: options.id ?? null, text: value });
   try {
      engine.speak(utterance);
   } catch {
      finish();
      return false;
   }
   return true;
}

/** Stop whatever is speaking, including browser-internal queues. */
export function cancelSpeech() {
   active = null;
   setStatus({ id: null, text: null });
   try {
      synth()?.cancel();
   } catch {
      // Nothing to cancel.
   }
}
