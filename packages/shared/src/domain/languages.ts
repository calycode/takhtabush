import { z } from 'zod';

/**
 * BCP-47 tag for spoken content. Deliberately permissive: browsers expose more
 * variants than any bundled list, but every tag must start with a language
 * subtag so `speechSynthesis` can pick a matching voice.
 */
export const languageTagSchema = z
   .string()
   .trim()
   .min(2)
   .max(35)
   .regex(/^[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/, 'Use a BCP-47 tag such as es-ES');

export type LanguageOption = {
   tag: string;
   label: string;
   /** A short sentence in the language, used to preview a voice. */
   sample: string;
};

/**
 * Curated languages for card authoring and the voice picker. The browser may
 * have voices for tags outside this list; cards can still store them through
 * the API, and `voiceFor` matches any installed voice by its tag.
 */
export const SPEECH_LANGUAGES: readonly LanguageOption[] = [
   {
      tag: 'en-US',
      label: 'English (US)',
      sample: 'Hello. This is a sample of the selected voice.',
   },
   {
      tag: 'en-GB',
      label: 'English (UK)',
      sample: 'Hello. This is a sample of the selected voice.',
   },
   {
      tag: 'es-ES',
      label: 'Spanish (Spain)',
      sample: 'Hola. Esta es una muestra de la voz seleccionada.',
   },
   {
      tag: 'es-MX',
      label: 'Spanish (Mexico)',
      sample: 'Hola. Esta es una muestra de la voz seleccionada.',
   },
   { tag: 'fr-FR', label: 'French', sample: 'Bonjour. Voici un exemple de la voix sélectionnée.' },
   {
      tag: 'de-DE',
      label: 'German',
      sample: 'Hallo. Das ist eine Hörprobe der ausgewählten Stimme.',
   },
   { tag: 'it-IT', label: 'Italian', sample: 'Ciao. Questo è un esempio della voce selezionata.' },
   {
      tag: 'pt-BR',
      label: 'Portuguese (Brazil)',
      sample: 'Olá. Esta é uma amostra da voz selecionada.',
   },
   {
      tag: 'pt-PT',
      label: 'Portuguese (Portugal)',
      sample: 'Olá. Esta é uma amostra da voz selecionada.',
   },
   { tag: 'ru-RU', label: 'Russian', sample: 'Привет. Это пример выбранного голоса.' },
   { tag: 'uk-UA', label: 'Ukrainian', sample: 'Привіт. Це приклад вибраного голосу.' },
   { tag: 'pl-PL', label: 'Polish', sample: 'Cześć. To próbka wybranego głosu.' },
   {
      tag: 'nl-NL',
      label: 'Dutch',
      sample: 'Hallo. Dit is een voorbeeld van de geselecteerde stem.',
   },
   { tag: 'sv-SE', label: 'Swedish', sample: 'Hej. Det här är ett prov på den valda rösten.' },
   { tag: 'da-DK', label: 'Danish', sample: 'Hej. Dette er en prøve på den valgte stemme.' },
   { tag: 'nb-NO', label: 'Norwegian', sample: 'Hei. Dette er en prøve på den valgte stemmen.' },
   { tag: 'fi-FI', label: 'Finnish', sample: 'Hei. Tämä on esimerkki valitusta äänestä.' },
   { tag: 'tr-TR', label: 'Turkish', sample: 'Merhaba. Bu, seçilen sesin bir örneğidir.' },
   { tag: 'ar-SA', label: 'Arabic', sample: 'مرحباً. هذا مثال على الصوت المحدد.' },
   { tag: 'he-IL', label: 'Hebrew', sample: 'שלום. זו דוגמה לקול שנבחר.' },
   { tag: 'fa-IR', label: 'Persian', sample: 'سلام. این نمونهای از صدای انتخابشده است.' },
   { tag: 'hi-IN', label: 'Hindi', sample: 'नमस्ते। यह चुनी गई आवाज़ का एक नमूना है।' },
   { tag: 'ur-PK', label: 'Urdu', sample: 'سلام۔ یہ منتخب آواز کی ایک مثال ہے۔' },
   { tag: 'bn-IN', label: 'Bengali', sample: 'নমস্কার। এটি নির্বাচিত কণ্ঠের একটি নমুনা।' },
   { tag: 'ta-IN', label: 'Tamil', sample: 'வணக்கம். இது தேர்ந்தெடுக்கப்பட்ட குரலின் ஒரு மாதிரி.' },
   { tag: 'th-TH', label: 'Thai', sample: 'สวัสดี นี่คือตัวอย่างของเสียงที่เลือก' },
   { tag: 'vi-VN', label: 'Vietnamese', sample: 'Xin chào. Đây là một mẫu của giọng nói đã chọn.' },
   { tag: 'id-ID', label: 'Indonesian', sample: 'Halo. Ini adalah contoh suara yang dipilih.' },
   { tag: 'ms-MY', label: 'Malay', sample: 'Helo. Ini ialah contoh suara yang dipilih.' },
   { tag: 'zh-CN', label: 'Chinese (Simplified)', sample: '你好。这是所选语音的示例。' },
   { tag: 'zh-TW', label: 'Chinese (Traditional)', sample: '你好。這是所選語音的範例。' },
   { tag: 'ja-JP', label: 'Japanese', sample: 'こんにちは。これは選択した音声のサンプルです。' },
   { tag: 'ko-KR', label: 'Korean', sample: '안녕하세요. 선택한 음성의 예시입니다.' },
   {
      tag: 'el-GR',
      label: 'Greek',
      sample: 'Γεια σας. Αυτό είναι ένα δείγμα της επιλεγμένης φωνής.',
   },
   { tag: 'cs-CZ', label: 'Czech', sample: 'Ahoj. Toto je ukázka vybraného hlasu.' },
   { tag: 'sk-SK', label: 'Slovak', sample: 'Ahoj. Toto je ukážka vybraného hlasu.' },
   { tag: 'hu-HU', label: 'Hungarian', sample: 'Szia. Ez a kiválasztott hang mintája.' },
   { tag: 'ro-RO', label: 'Romanian', sample: 'Bună. Acesta este un exemplu al vocii selectate.' },
   { tag: 'bg-BG', label: 'Bulgarian', sample: 'Здравей. Това е пример на избрания глас.' },
   { tag: 'hr-HR', label: 'Croatian', sample: 'Bok. Ovo je primjer odabranog glasa.' },
   { tag: 'sr-RS', label: 'Serbian', sample: 'Здраво. Ово је пример изабраног гласа.' },
   { tag: 'ca-ES', label: 'Catalan', sample: 'Hola. Aquest és un exemple de la veu seleccionada.' },
   { tag: 'eu-ES', label: 'Basque', sample: 'Kaixo. Hau hautatutako ahotsaren adibidea da.' },
   { tag: 'af-ZA', label: 'Afrikaans', sample: "Hallo. Dit is 'n voorbeeld van die gekose stem." },
   { tag: 'sw-KE', label: 'Swahili', sample: 'Habari. Hii ni sampuli ya sauti iliyochaguliwa.' },
];

export const DEFAULT_SPEECH_LANGUAGE = 'en-US';

const LANGUAGE_BY_TAG = new Map(SPEECH_LANGUAGES.map((language) => [language.tag, language]));

/** The primary language subtag (`es-MX` -> `es`). */
export function baseLanguage(tag: string): string {
   return tag.trim().toLowerCase().split('-')[0] ?? '';
}

/** A friendly label for a stored tag, even when it is not in the curated list. */
export function languageLabel(tag: string): string {
   const known = LANGUAGE_BY_TAG.get(tag);
   if (known) return known.label;
   try {
      const display = new Intl.DisplayNames(['en'], { type: 'language' });
      return display.of(tag) ?? tag;
   } catch {
      return tag;
   }
}

/** Preview sentence for a language; falls back to English for unknown tags. */
export function languageSample(tag: string): string {
   return LANGUAGE_BY_TAG.get(tag)?.sample ?? LANGUAGE_BY_TAG.get(DEFAULT_SPEECH_LANGUAGE)!.sample;
}

export type SpeakableVoice = {
   lang: string;
   voiceURI: string;
};

/**
 * Choose the voice for an utterance. An explicitly selected voice wins only
 * when it speaks the requested language; otherwise prefer an exact tag match,
 * then any voice in the same language. Returning null lets the browser pick.
 */
export function voiceFor<T extends SpeakableVoice>(
   voices: readonly T[],
   language: string,
   preferredURI?: string | null,
): T | null {
   const target = language.trim().toLowerCase();
   const base = baseLanguage(target);
   if (!base) return null;

   if (preferredURI) {
      const preferred = voices.find((voice) => voice.voiceURI === preferredURI);
      if (preferred && baseLanguage(preferred.lang) === base) return preferred;
   }

   return (
      voices.find((voice) => voice.lang.toLowerCase() === target) ??
      voices.find((voice) => baseLanguage(voice.lang) === base) ??
      null
   );
}
