import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { ClipboardList, Mic, MicOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { AshaShell } from '@/components/asha-shell';
import { useAsha } from '@/components/asha-provider';
import { newRecord } from '@/lib/asha';
import { useSpeech } from '@/lib/use-speech';
import { isStartCommand, isWake } from '@/lib/voice-commands';
import { cn } from '@/lib/utils';

export const Route = createFileRoute('/')({
  head: () => ({ meta: [{ title: 'ASHA VoiceFlow' }, { name: 'description', content: 'Say "Hey Mike, start CBAC assessment" to begin a voice-first CBAC assessment.' }] }),
  component: Home,
});

function Home() {
  const navigate = useNavigate();
  const { update, notify } = useAsha();
  const [heard, setHeard] = useState('');
  const begin = (byVoice: boolean) => {
    if (byVoice) { try { sessionStorage.setItem('asha-autolisten', '1'); } catch { /* storage unavailable: the mic can be tapped again */ } }
    update(s => ({ ...s, draft: s.draft ?? newRecord() }));
    notify('CBAC assessment started. Tap the mic and describe the beneficiary, then say "submit".');
    void navigate({ to: '/cbac' });
  };
  // The command words are English, so the home mic always listens in English.
  const speech = useSpeech('en-IN', chunk => { setHeard(chunk); if (isStartCommand(chunk)) begin(true); });
  const Icon = speech.listening ? MicOff : Mic;
  return (
    <AshaShell title="ASHA VoiceFlow">
      <div className="flex flex-col items-center gap-6 py-12 text-center">
        <button
          type="button"
          aria-label={speech.listening ? 'Stop listening' : 'Tap to start listening'}
          aria-pressed={speech.listening}
          onClick={speech.listening ? speech.stop : speech.start}
          className={cn('grid h-28 w-28 place-items-center rounded-full text-white shadow-lg transition focus:outline-none focus-visible:ring-4 focus-visible:ring-ring', speech.listening ? 'animate-pulse bg-red-500' : 'bg-primary hover:opacity-90')}
        >
          <Icon size={44} />
        </button>
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">{speech.listening ? 'Listening… say' : 'Tap the mic and say'}</p>
          <h1 className="text-3xl font-semibold">“Hey Mike, start CBAC assessment”</h1>
        </div>
        <div className="min-h-12 text-sm" role="status" aria-live="polite">
          {speech.interim && <p className="text-muted-foreground">Hearing: {speech.interim}…</p>}
          {!speech.interim && heard && <p>You said: “{heard}”{isWake(heard) && !isStartCommand(heard) ? ' — now say “start CBAC assessment”.' : ''}</p>}
          {speech.error && <p role="alert" className="text-destructive">{speech.error}</p>}
          {!speech.supported && !speech.error && <p className="text-muted-foreground">Voice commands work in Chrome or Edge. In other browsers use the button below.</p>}
        </div>
        <Button size="lg" onClick={() => begin(false)}><ClipboardList /> Start CBAC assessment</Button>
        <p className="max-w-md text-xs text-muted-foreground">The mic uses your browser’s speech recognition, which may send audio to its provider. Use synthetic demo data only.</p>
      </div>
    </AshaShell>
  );
}
