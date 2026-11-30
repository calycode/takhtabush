export type SpokenLine = { lang: string; text: string };

type SpeechWindow = Window & { __spoken?: SpokenLine[] };

/**
 * Replace the browser speech engine with a deterministic recorder before the
 * app boots. Both suites pass this to their pre-navigation hook, so a test can
 * assert which text was read and in which language.
 *
 * Keep this function self-contained: Playwright serialises its source into the
 * page, so it cannot close over imports or module state.
 */
export function installFakeSpeech(target?: unknown): SpokenLine[] {
   // Playwright invokes an init script with no usable argument; Cypress passes
   // the AUT window explicitly. Defaulting to the global covers both.
   const win = (target as SpeechWindow | undefined) ?? (window as SpeechWindow);
   const spoken: SpokenLine[] = [];
   win.__spoken = spoken;

   class FakeUtterance {
      text: string;
      lang = '';
      rate = 1;
      voice: unknown = null;
      onend: (() => void) | null = null;
      onerror: (() => void) | null = null;

      constructor(text: string) {
         this.text = text;
      }
   }

   const voice = {
      name: 'Test Spanish',
      lang: 'es-ES',
      voiceURI: 'test-es',
      localService: true,
      default: false,
   };

   Object.defineProperty(win, 'SpeechSynthesisUtterance', {
      configurable: true,
      value: FakeUtterance,
   });
   Object.defineProperty(win, 'speechSynthesis', {
      configurable: true,
      value: {
         getVoices: () => [voice],
         speak: (utterance: FakeUtterance) => {
            spoken.push({ lang: utterance.lang, text: utterance.text });
            utterance.onend?.();
         },
         cancel: () => undefined,
         addEventListener: () => undefined,
         removeEventListener: () => undefined,
      },
   });

   return spoken;
}
