import { useCallback, useEffect, useRef, useState } from 'react';
import { restoreDroppedStart } from './voice-commands';

// Minimal typing for the browser Web Speech API (Chrome / Edge). Not available in Firefox.
interface SpeechAlt { transcript: string }
interface SpeechRes { isFinal: boolean; length: number; [index: number]: SpeechAlt | undefined }
interface SpeechEvt { resultIndex: number; results: { length: number; [index: number]: SpeechRes | undefined } }
interface SpeechRec {
  lang: string; continuous: boolean; interimResults: boolean;
  onresult: ((e: SpeechEvt) => void) | null; onerror: ((e: { error: string }) => void) | null; onend: (() => void) | null; onaudiostart: (() => void) | null;
  start: () => void; stop: () => void;
}
type SpeechCtor = new () => SpeechRec;
const getCtor = (): SpeechCtor | null => {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as { SpeechRecognition?: SpeechCtor; webkitSpeechRecognition?: SpeechCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
};

/** Tap-to-listen speech recognition. `onFinal` receives each finished phrase. Recognition restarts itself until stop() is called.
 *  `ready` turns true only when the microphone is really recording, so the first word (the name) is not lost. */
export function useSpeech(lang: string, onFinal: (text: string) => void) {
  const [supported, setSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState('');
  const [error, setError] = useState('');
  const [ready, setReady] = useState(false);
  const recRef = useRef<SpeechRec | null>(null);
  const wantRef = useRef(false);
  const cb = useRef(onFinal); cb.current = onFinal;

  useEffect(() => {
    setSupported(getCtor() !== null);
    return () => { wantRef.current = false; try { recRef.current?.stop(); } catch { /* already stopped */ } };
  }, []);

  const stop = useCallback(() => {
    wantRef.current = false; setListening(false); setReady(false); setInterim('');
    try { recRef.current?.stop(); } catch { /* already stopped */ }
  }, []);

  const start = useCallback(() => {
    const Ctor = getCtor();
    if (!Ctor) { setError('Voice input needs Chrome or Edge. You can still type, or use the button.'); return; }
    if (wantRef.current) return;
    setError(''); wantRef.current = true;
    const rec = new Ctor();
    rec.lang = lang; rec.continuous = true; rec.interimResults = true;
    const lastInterim = new Map<number, string>();
    rec.onaudiostart = () => setReady(true);
    rec.onresult = e => {
      let partial = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i]; if (!res) continue;
        const t = res[0]?.transcript ?? '';
        if (res.isFinal) { const clean = restoreDroppedStart(lastInterim.get(i) ?? '', t).trim(); lastInterim.delete(i); if (clean) cb.current(clean); }
        else { partial += t; lastInterim.set(i, t); }
      }
      setInterim(partial);
    };
    rec.onerror = e => {
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { wantRef.current = false; setListening(false); setError('Microphone is blocked. Allow the microphone in the browser address bar, then tap the mic again.'); }
      else if (e.error !== 'no-speech' && e.error !== 'aborted') setError(`Voice problem (${e.error}). You can type instead.`);
    };
    rec.onend = () => { setReady(false); if (wantRef.current) { try { rec.start(); } catch { /* already running */ } } else { setListening(false); setInterim(''); } };
    recRef.current = rec;
    try { rec.start(); setListening(true); } catch { wantRef.current = false; setError('Could not start the microphone. Tap the mic again.'); }
  }, [lang]);

  return { supported, listening, ready, interim, error, start, stop };
}
