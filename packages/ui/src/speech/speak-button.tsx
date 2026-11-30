import { MAX_SPEECH_CHARS } from '@caly/shared';
import { Square, Volume2 } from 'lucide-react';

import { Button } from '#components/button';
import { cn } from '#lib/utils';

import { useSpeech } from './use-speech';

export type SpeakButtonProps = {
   text: string;
   /** BCP-47 tag for this text; omitted uses the reader's default language. */
   language?: string | null;
   /** Stable id so only the button that started speech shows the stop icon. */
   id?: string;
   label?: string;
   className?: string;
};

/**
 * Small speaker control for card text. Renders nothing when the browser has no
 * speech engine, so unsupported environments stay uncluttered.
 */
export function SpeakButton({
   text,
   language,
   id,
   label = 'Read aloud',
   className,
}: SpeakButtonProps) {
   const { supported, status, speak, stop } = useSpeech();
   const value = text.trim();
   if (!supported || !value) return null;

   const active =
      status.id === (id ?? null) &&
      status.text === value.replace(/\s+/g, ' ').slice(0, MAX_SPEECH_CHARS);

   return (
      <Button
         type='button'
         variant='ghost'
         size='icon-xs'
         aria-label={active ? 'Stop reading' : label}
         aria-pressed={active}
         title={active ? 'Stop reading' : label}
         className={cn('text-muted-foreground hover:text-foreground', className)}
         onClick={(event) => {
            event.stopPropagation();
            if (active) stop();
            else speak(value, { id, language });
         }}
      >
         {active ? <Square /> : <Volume2 />}
      </Button>
   );
}
