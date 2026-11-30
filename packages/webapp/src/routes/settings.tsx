import { useCallback, useEffect, useState } from 'react';
import { useLocation } from 'preact-iso';
import { Volume2 } from 'lucide-react';
import { Button } from '@caly/ui/components/button';
import { Input } from '@caly/ui/components/input';
import { Label } from '@caly/ui/components/label';
import { Select } from '@caly/ui/components/select';
import {
   Card,
   CardContent,
   CardDescription,
   CardHeader,
   CardTitle,
} from '@caly/ui/components/card';
import { Alert, AlertDescription } from '@caly/ui/components/alert';
import { Badge } from '@caly/ui/components/badge';
import { Switch } from '@caly/ui/components/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@caly/ui/components/tabs';
import {
   Table,
   TableBody,
   TableCell,
   TableHead,
   TableHeader,
   TableRow,
} from '@caly/ui/components/table';
import { SPEECH_LANGUAGES, baseLanguage, languageLabel, languageSample } from '@caly/shared';
import type { SessionInfo } from '@caly/shared';
import { useSpeech, useSpeechSettings, useSpeechVoices } from '@caly/ui/speech';
import {
   listSessions,
   requestMagicLink,
   revokeOtherSessions,
   revokeSession,
} from '../lib/api/auth';
import { useAuth } from '../lib/auth';
import { useArcadeEnabled } from '../lib/arcade-preferences';
import { useTheme } from '../lib/theme';
import { useUiStyle } from '../lib/ui-style';

function when(iso: string): string {
   return new Date(iso).toLocaleString();
}

export function Settings() {
   const { route } = useLocation();
   const { user, signOut } = useAuth();
   const { theme, setTheme } = useTheme();
   const { arcadeEnabled, setArcadeEnabled } = useArcadeEnabled();
   const { pixel, setPixel } = useUiStyle();
   const [speech, setSpeech] = useSpeechSettings();
   const voices = useSpeechVoices();
   const { supported: speechSupported, speak } = useSpeech();
   const [tab, setTab] = useState('account');
   const [invite, setInvite] = useState('');
   const [sessions, setSessions] = useState<SessionInfo[]>([]);
   const [status, setStatus] = useState<string | null>(null);
   const [devToken, setDevToken] = useState<string | null>(null);
   const [devCode, setDevCode] = useState<string | null>(null);
   const [error, setError] = useState<string | null>(null);

   const loadSessions = useCallback(async () => {
      const result = await listSessions().catch(() => null);
      if (result) setSessions(result.data);
   }, []);

   useEffect(() => {
      void loadSessions();
   }, [loadSessions]);

   async function signOutNow() {
      await signOut();
      route('/login');
   }

   async function signOutSession(id: string) {
      await revokeSession(id).catch(() => undefined);
      await loadSessions();
   }

   async function signOutOthers() {
      const result = await revokeOtherSessions().catch(() => null);
      if (result) setStatus(`Signed out ${result.data.revoked} other session(s).`);
      await loadSessions();
   }

   async function resend() {
      if (!user?.email) return;
      setError(null);
      setDevToken(null);
      setDevCode(null);
      const result = await requestMagicLink(user.email, invite || undefined).catch(() => null);
      if (!result) {
         setError('Could not send a sign-in link.');
         return;
      }
      if (result.data.devToken) setDevToken(result.data.devToken);
      if (result.data.devCode) setDevCode(result.data.devCode);
      setStatus('Sign-in email sent.');
   }

   const languageItems = SPEECH_LANGUAGES.map((language) => ({
      value: language.tag,
      label: language.label,
   }));
   if (!languageItems.some((item) => item.value === speech.language)) {
      languageItems.unshift({ value: speech.language, label: languageLabel(speech.language) });
   }

   const installedVoices = voices.filter(
      (voice) => baseLanguage(voice.lang) === baseLanguage(speech.language),
   );
   const seenVoices = new Set<string>();
   const voiceItems = [{ value: 'auto', label: 'Automatic (best match)' }];
   for (const voice of installedVoices) {
      if (seenVoices.has(voice.voiceURI)) continue;
      seenVoices.add(voice.voiceURI);
      voiceItems.push({
         value: voice.voiceURI,
         label: `${voice.name} (${voice.lang})${voice.localService ? '' : ' · network'}`,
      });
   }
   const installedVoiceCount = voiceItems.length - 1;
   const selectedVoice = voiceItems.some((item) => item.value === speech.voiceURI)
      ? (speech.voiceURI ?? 'auto')
      : 'auto';

   function changeSpeechLanguage(value: string) {
      const previous = voices.find((voice) => voice.voiceURI === speech.voiceURI);
      const keepVoice = Boolean(previous && baseLanguage(previous.lang) === baseLanguage(value));
      setSpeech({ language: value, voiceURI: keepVoice ? speech.voiceURI : null });
   }

   return (
      <section className='flex flex-col gap-6'>
         <h1 className='font-heading text-2xl font-medium'>Settings</h1>

         <Tabs
            value={tab}
            onValueChange={setTab}
         >
            <TabsList>
               <TabsTrigger value='account'>Account</TabsTrigger>
               <TabsTrigger value='sessions'>Sessions</TabsTrigger>
               <TabsTrigger value='preferences'>Preferences</TabsTrigger>
               <TabsTrigger value='audio'>Audio</TabsTrigger>
            </TabsList>

            <TabsContent value='account'>
               <Card>
                  <CardHeader>
                     <CardTitle>Account</CardTitle>
                     <CardDescription>Signed in as {user?.email ?? '—'}.</CardDescription>
                  </CardHeader>
                  <CardContent className='flex flex-col gap-3'>
                     <div className='flex flex-wrap gap-2'>
                        <Button
                           size='sm'
                           variant='outline'
                           onClick={() => void resend()}
                        >
                           Send a new sign-in link
                        </Button>
                        <Button
                           size='sm'
                           variant='destructive'
                           onClick={() => void signOutNow()}
                        >
                           Sign out
                        </Button>
                     </div>
                     {status && (
                        <Alert variant='info'>
                           <AlertDescription className='break-all'>
                              {status}
                              {devCode ? ` Dev code: ${devCode}` : ''}
                              {devToken ? ` Dev token: ${devToken}` : ''}
                           </AlertDescription>
                        </Alert>
                     )}
                     {error && (
                        <Alert variant='destructive'>
                           <AlertDescription>{error}</AlertDescription>
                        </Alert>
                     )}
                  </CardContent>
               </Card>
            </TabsContent>

            <TabsContent value='sessions'>
               <Card>
                  <CardHeader>
                     <CardTitle>Sessions</CardTitle>
                     <CardDescription>Devices currently signed in to your account.</CardDescription>
                  </CardHeader>
                  <CardContent className='flex flex-col gap-3'>
                     {sessions.length === 0 ? (
                        <p className='text-sm text-muted-foreground'>No active sessions.</p>
                     ) : (
                        <Table>
                           <TableHeader>
                              <TableRow>
                                 <TableHead>Device</TableHead>
                                 <TableHead>Signed in</TableHead>
                                 <TableHead>Expires</TableHead>
                                 <TableHead />
                              </TableRow>
                           </TableHeader>
                           <TableBody>
                              {sessions.map((session) => (
                                 <TableRow key={session.id}>
                                    <TableCell className='max-w-52 truncate'>
                                       {session.userAgent ?? 'Unknown device'}{' '}
                                       {session.current && (
                                          <Badge variant='secondary'>This device</Badge>
                                       )}
                                    </TableCell>
                                    <TableCell className='text-muted-foreground'>
                                       {when(session.createdAt)}
                                    </TableCell>
                                    <TableCell className='text-muted-foreground'>
                                       {when(session.expiresAt)}
                                    </TableCell>
                                    <TableCell className='text-right'>
                                       <Button
                                          variant='ghost'
                                          size='sm'
                                          onClick={() => void signOutSession(session.id)}
                                       >
                                          Sign out
                                       </Button>
                                    </TableCell>
                                 </TableRow>
                              ))}
                           </TableBody>
                        </Table>
                     )}
                     <div>
                        <Button
                           size='sm'
                           variant='outline'
                           onClick={() => void signOutOthers()}
                        >
                           Sign out other sessions
                        </Button>
                     </div>
                  </CardContent>
               </Card>
            </TabsContent>

            <TabsContent value='preferences'>
               <Card>
                  <CardHeader>
                     <CardTitle>Preferences</CardTitle>
                     <CardDescription>
                        Study limits are applied server-side (20 new, 200 reviews/day).
                     </CardDescription>
                  </CardHeader>
                  <CardContent className='grid gap-3 sm:grid-cols-2'>
                     <div className='col-span-full flex items-start justify-between gap-4 rounded-lg border p-3'>
                        <div className='flex flex-col gap-0.5'>
                           <Label htmlFor='pixel-ui'>Pixel UI</Label>
                           <p className='text-xs text-muted-foreground'>
                              Square panels, chunky borders, and pixel type across the app. The
                              arcade stays 8-bit either way.
                           </p>
                        </div>
                        <Switch
                           id='pixel-ui'
                           checked={pixel}
                           onCheckedChange={setPixel}
                        />
                     </div>
                     <div className='col-span-full flex items-start justify-between gap-4 rounded-lg border p-3'>
                        <div className='flex flex-col gap-0.5'>
                           <Label htmlFor='arcade'>Arcade</Label>
                           <p className='text-xs text-muted-foreground'>
                              Show the survival and boss arcade on deck pages.
                           </p>
                        </div>
                        <Switch
                           id='arcade'
                           checked={arcadeEnabled}
                           onCheckedChange={setArcadeEnabled}
                        />
                     </div>
                     <div className='flex flex-col gap-1.5'>
                        <Label htmlFor='theme'>Theme</Label>
                        <Select
                           id='theme'
                           value={theme}
                           onValueChange={(value) => setTheme(value as 'light' | 'dark' | 'system')}
                           items={[
                              { value: 'system', label: 'System' },
                              { value: 'light', label: 'Light' },
                              { value: 'dark', label: 'Dark' },
                           ]}
                        />
                     </div>
                     <div className='flex flex-col gap-1.5'>
                        <Label htmlFor='invite'>Owner invite token</Label>
                        <Input
                           id='invite'
                           value={invite}
                           placeholder='Only when the deployment requires it'
                           onInput={(event) => setInvite((event.target as HTMLInputElement).value)}
                        />
                     </div>
                  </CardContent>
               </Card>
            </TabsContent>

            <TabsContent value='audio'>
               <Card>
                  <CardHeader>
                     <CardTitle>Audio</CardTitle>
                     <CardDescription>
                        Read cards aloud with the voices built into your browser and operating
                        system. Card text never leaves this device.
                     </CardDescription>
                  </CardHeader>
                  <CardContent className='flex flex-col gap-4'>
                     {!speechSupported && (
                        <Alert variant='info'>
                           <AlertDescription>
                              This browser does not expose a speech engine. Try Chrome, Edge,
                              Firefox, or Safari; cards still work silently.
                           </AlertDescription>
                        </Alert>
                     )}

                     <div className='flex items-start justify-between gap-4 rounded-lg border p-3'>
                        <div className='flex flex-col gap-0.5'>
                           <Label htmlFor='auto-speak-prompt'>Read the prompt automatically</Label>
                           <p className='text-xs text-muted-foreground'>
                              Speak each new card as it appears in a study session.
                           </p>
                        </div>
                        <Switch
                           id='auto-speak-prompt'
                           checked={speech.autoSpeakPrompt}
                           onCheckedChange={(checked) => setSpeech({ autoSpeakPrompt: checked })}
                        />
                     </div>

                     <div className='flex items-start justify-between gap-4 rounded-lg border p-3'>
                        <div className='flex flex-col gap-0.5'>
                           <Label htmlFor='auto-speak-answer'>Read the answer on reveal</Label>
                           <p className='text-xs text-muted-foreground'>
                              Speak the answer when you flip a flashcard. Off by default so a spoken
                              answer never gives anything away.
                           </p>
                        </div>
                        <Switch
                           id='auto-speak-answer'
                           checked={speech.autoSpeakAnswer}
                           onCheckedChange={(checked) => setSpeech({ autoSpeakAnswer: checked })}
                        />
                     </div>

                     <div className='grid gap-3 sm:grid-cols-2'>
                        <div className='flex flex-col gap-1.5'>
                           <Label htmlFor='speech-language'>Default language</Label>
                           <Select
                              id='speech-language'
                              value={speech.language}
                              onValueChange={changeSpeechLanguage}
                              items={languageItems}
                           />
                           <p className='text-xs text-muted-foreground'>
                              Used when a card does not name its own language.
                           </p>
                        </div>
                        <div className='flex flex-col gap-1.5'>
                           <Label htmlFor='speech-voice'>Voice</Label>
                           <Select
                              id='speech-voice'
                              value={selectedVoice}
                              onValueChange={(value) =>
                                 setSpeech({ voiceURI: value === 'auto' ? null : value })
                              }
                              items={voiceItems}
                           />
                           <p className='text-xs text-muted-foreground'>
                              {speechSupported
                                 ? `${installedVoiceCount} voice${installedVoiceCount === 1 ? '' : 's'} found for ${languageLabel(speech.language)}.`
                                 : 'No speech engine detected.'}
                           </p>
                        </div>
                     </div>

                     <div className='flex flex-col gap-1.5'>
                        <div className='flex items-center justify-between gap-2'>
                           <Label htmlFor='speech-rate'>Speaking rate</Label>
                           <span className='text-xs text-muted-foreground tabular-nums'>
                              {Math.round(speech.rate * 100)}%
                           </span>
                        </div>
                        <input
                           id='speech-rate'
                           type='range'
                           min='0.5'
                           max='1.5'
                           step='0.05'
                           value={speech.rate}
                           className='w-full accent-primary'
                           onInput={(event) =>
                              setSpeech({ rate: Number((event.target as HTMLInputElement).value) })
                           }
                        />
                     </div>

                     <div>
                        <Button
                           size='sm'
                           variant='outline'
                           disabled={!speechSupported}
                           onClick={() =>
                              speak(languageSample(speech.language), {
                                 id: 'speech-test',
                                 language: speech.language,
                              })
                           }
                        >
                           <Volume2 /> Test voice
                        </Button>
                     </div>
                  </CardContent>
               </Card>
            </TabsContent>
         </Tabs>
      </section>
   );
}
