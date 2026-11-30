// Pure text helpers for the spoken commands. Browser speech engines spell "CBAC" in many ways ("see back", "C B A C"), so the patterns are lenient.
const CBAC = String.raw`(?:cbac|c[\s.-]?b[\s.-]?a[\s.-]?c|see[\s-]?back|sea[\s-]?back|c[\s-]?back|cb[\s-]?ac|cbc|ಸಿಬಿಎಸಿ)`;
const WAKE = String.raw`(?:(?:hey|hay|hi|ok|okay)[\s,]*(?:mike|mic|mick|michael)[\s,.!:]*)`;
// "hey mike, start CBAC assessment" | "start CBAC" | "CBAC start" | "begin CBAC assessment" (the wake words are optional)
export const START_COMMAND = new RegExp(
  WAKE + '?(?:' + String.raw`start[\s-]*(?:the\s+|a\s+|new\s+)?` + CBAC + String.raw`(?:\s*(?:assessment|form|checklist))?` + '|' + CBAC + String.raw`[\s-]*start` + '|' + String.raw`begin[\s-]*` + CBAC + String.raw`(?:\s*assessment)?` + '|' + String.raw`ಸಿಬಿಎಸಿ\s*ಪ್ರಾರಂಭ` + ')',
  'i',
);
const WAKE_ONLY = /\b(?:hey|hay|hi|ok|okay)[\s,]*(?:mike|mic|mick|michael)\b/i;
const WAKE_PREFIX = /^\s*(?:hey|hay|hi|ok|okay)[\s,]*(?:mike|mic|mick|michael)[\s,.!:]*/i;
export const isStartCommand = (text: string): boolean => START_COMMAND.test(text);
export const isWake = (text: string): boolean => WAKE_ONLY.test(text);
export const stripWake = (text: string): string => text.replace(WAKE_PREFIX, '').trim();

// A spoken "submit" / "process" / "fill the form" / "that's all" at the end of a phrase means: fill the fields now.
const SUBMIT_END = /(?:^|[\s,.;])(?:(?:hey|hay|hi|ok|okay)[\s,]*(?:mike|mic|mick)[\s,]*)?(?:please\s+)?(?:process(?:\s+(?:it|text|this|now|the text))?|submit(?:\s+(?:it|text|this|now|the text))?|fill(?:\s+(?:in\s+)?(?:the\s+)?(?:form|fields?|it))?|(?:that'?s|that\s+is)\s+all|i(?:'m|\s+am)\s+done)[\s.!?]*$/i;
export function splitProcessCommand(chunk: string): { text: string; submit: boolean } {
  const t = chunk.trim();
  if (/^(?:please\s+)?done[\s.!?]*$/i.test(t)) return { text: '', submit: true };
  const m = SUBMIT_END.exec(t);
  if (!m) return { text: t, submit: false };
  return { text: t.slice(0, m.index).trim(), submit: true };
}

const FILLER = /^(?:uh+|um+|hmm+|er+|ah+)$/i;
const words = (s: string) => s.trim().split(/\s+/).filter(Boolean);
const bare = (w: string) => w.toLowerCase().replace(/[^a-z0-9]/g, '');
/** Chrome sometimes shows the first word (often a name) while you speak, then drops it from the final text.
 *  If the final text is the last interim text minus 1-3 leading words, those words are put back. */
export function restoreDroppedStart(interim: string, final: string): string {
  const p = words(interim); const f = words(final);
  if (!p.length || !f.length || p.length <= f.length) return final;
  const k = p.length - f.length; if (k > 3) return final;
  const tail = p.slice(k);
  const same = tail.filter((w, i) => bare(w) === bare(f[i] ?? '')).length;
  if (same < Math.ceil(f.length * 0.6)) return final;
  const lead = p.slice(0, k).filter(w => /^[A-Za-z][A-Za-z'.,-]*$/.test(w) && !FILLER.test(w));
  return lead.length ? `${lead.join(' ')} ${final.trim()}` : final;
}
