import { useCallback, useEffect, useState } from 'react';

import {
   cancelSpeech,
   getSpeechStatus,
   listVoices,
   speakText,
   speechSupported,
   subscribeSpeechStatus,
   type SpeakOptions,
   type SpeechStatus,
} from './engine';
import { useSpeechSettings, type SpeechSettings } from './settings';

export type Speak = (text: string, options?: Pick<SpeakOptions, 'id' | 'language'>) => boolean;

export type UseSpeech = {
   supported: boolean;
   status: SpeechStatus;
   settings: SpeechSettings;
   speak: Speak;
   stop: () => void;
};

/** Speak using the reader's saved voice, rate, and default language. */
export function useSpeech(): UseSpeech {
   const [settings] = useSpeechSettings();
   const [status, setStatus] = useState<SpeechStatus>(getSpeechStatus);
   const [supported] = useState(speechSupported);

   useEffect(() => subscribeSpeechStatus(() => setStatus(getSpeechStatus())), []);

   const speak = useCallback<Speak>(
      (text, options = {}) =>
         speakText(text, {
            id: options.id,
            language: options.language ?? settings.language,
            rate: settings.rate,
            voiceURI: settings.voiceURI,
         }),
      [settings],
   );

   return {
      supported,
      status,
      settings,
      speak,
      stop: cancelSpeech,
   };
}

/**
 * The browser's installed voices. Chrome starts with an empty list and fills it
 * asynchronously, so this also re-reads shortly after mount.
 */
export function useSpeechVoices(): SpeechSynthesisVoice[] {
   const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);

   useEffect(() => {
      if (!speechSupported()) return;
      let disposed = false;
      const engine = window.speechSynthesis;
      const load = () => {
         if (!disposed) setVoices([...listVoices()]);
      };

      load();
      if (typeof engine.addEventListener === 'function') {
         engine.addEventListener('voiceschanged', load);
      }
      // Safari and some Android browsers fill the list late without an event.
      const timers = [window.setTimeout(load, 250), window.setTimeout(load, 1000)];
      return () => {
         disposed = true;
         if (typeof engine.removeEventListener === 'function') {
            engine.removeEventListener('voiceschanged', load);
         }
         for (const timer of timers) window.clearTimeout(timer);
      };
   }, []);

   return voices;
}
