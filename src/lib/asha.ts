// Simplified CBAC prototype: one continuous assessment record per beneficiary.
export type SymptomState = 'Yes' | 'No' | 'Not Answered' | 'Needs Confirmation';
export const symptomStates: SymptomState[] = ['Yes', 'No', 'Not Answered', 'Needs Confirmation'];
export const insuranceOptions = ['Private Scheme', 'Government Scheme', 'No Scheme', 'Not Sure'];
export const sexOptions = ['Female', 'Male', 'Other'];
export const tobaccoOptions = ['Never', 'Past', 'Sometimes', 'Daily'];
export const yesNo = ['Yes', 'No'];
export const activityOptions = yesNo;
export const ACTIVITY_QUESTION = 'Does the beneficiary perform at least 150 minutes of physical activity per week?';
export type Symptom = { id: string; label: string; kn: string; female?: boolean; keys: RegExp };
export const symptoms: Symptom[] = [
  { id: 'breath', label: 'Shortness of breath', kn: 'ಉಸಿರಾಟದ ತೊಂದರೆ', keys: /breath|ಉಸಿರ|usiru/ },
  { id: 'cough', label: 'Cough lasting more than two weeks', kn: 'ಎರಡು ವಾರಕ್ಕಿಂತ ಹೆಚ್ಚು ಕೆಮ್ಮು', keys: /\bcough(?!ing (?:up )?blood)|ಕೆಮ್ಮು|kemmu/ },
  { id: 'sputum', label: 'Blood in sputum', kn: 'ಕಫದಲ್ಲಿ ರಕ್ತ', keys: /sputum|phlegm|ಕಫ|kapha|coughing (?:up )?blood/ },
  { id: 'weight', label: 'Unexplained weight loss', kn: 'ಕಾರಣವಿಲ್ಲದ ತೂಕ ನಷ್ಟ', keys: /weight loss|losing weight|lost weight|ತೂಕ/ },
  { id: 'sweats', label: 'Night sweats', kn: 'ರಾತ್ರಿ ಬೆವರು', keys: /night sweat|sweat\w* at night|ರಾತ್ರಿ ಬೆವರು/ },
  { id: 'tb', label: 'History of tuberculosis', kn: 'ಕ್ಷಯರೋಗದ ಇತಿಹಾಸ', keys: /tuberculosis|\btb\b|ಕ್ಷಯ/ },
  { id: 'skin', label: 'Persistent skin problems', kn: 'ನಿರಂತರ ಚರ್ಮದ ಸಮಸ್ಯೆ', keys: /skin|ಚರ್ಮ/ },
  { id: 'vision', label: 'Severe vision difficulty', kn: 'ತೀವ್ರ ದೃಷ್ಟಿ ತೊಂದರೆ', keys: /vision|eyesight|cannot see|blind|ದೃಷ್ಟಿ/ },
  { id: 'temperature', label: 'Difficulty detecting hot or cold', kn: 'ಬಿಸಿ ಅಥವಾ ತಣ್ಣಗೆ ಗುರುತಿಸುವ ತೊಂದರೆ', keys: /hot or cold|hot and cold|heat or cold|ಬಿಸಿ/ },
  { id: 'holding', label: 'Difficulty holding objects', kn: 'ವಸ್ತುಗಳನ್ನು ಹಿಡಿಯುವ ತೊಂದರೆ', keys: /holding|hold objects|hold things|grip|ಹಿಡಿ/ },
  { id: 'lump', label: 'Breast lump', kn: 'ಸ್ತನದಲ್ಲಿ ಗಡ್ಡೆ', female: true, keys: /breast lump|lump in (?:the |her )?breast/ },
  { id: 'nipple', label: 'Blood-stained nipple discharge', kn: 'ಮೊಲೆತೊಟ್ಟಿನಿಂದ ರಕ್ತಸ್ರಾವ', female: true, keys: /nipple/ },
  { id: 'breast', label: 'Changes in breast shape or size', kn: 'ಸ್ತನದ ಆಕಾರ ಅಥವಾ ಗಾತ್ರದಲ್ಲಿ ಬದಲಾವಣೆ', female: true, keys: /breast (?:shape|size)|(?:shape|size) of (?:the |her )?breast/ },
  { id: 'period', label: 'Bleeding between periods', kn: 'ಮುಟ್ಟಿನ ನಡುವೆ ರಕ್ತಸ್ರಾವ', female: true, keys: /between periods/ },
  { id: 'menopause', label: 'Bleeding after menopause', kn: 'ಋತುಬಂಧದ ನಂತರ ರಕ್ತಸ್ರಾವ', female: true, keys: /after menopause/ },
  { id: 'intercourse', label: 'Bleeding after intercourse', kn: 'ಸಂಭೋಗದ ನಂತರ ರಕ್ತಸ್ರಾವ', female: true, keys: /after intercourse/ },
  { id: 'discharge', label: 'Foul-smelling vaginal discharge', kn: 'ದುರ್ವಾಸನೆಯ ಯೋನಿ ಸ್ರಾವ', female: true, keys: /vaginal discharge|foul.smelling discharge/ },
];
export const partAKeys = ['tobacco', 'alcohol', 'waist', 'activity', 'history'] as const;
export const labels: Record<string, string> = {
  name: 'Beneficiary name', age: 'Age', sex: 'Sex', phone: 'Phone number', insurance: 'Health insurance', scheme: 'Scheme name',
  tobacco: 'Tobacco use', alcohol: 'Daily alcohol consumption', waist: 'Waist circumference (cm, measured manually)',
  activity: 'Does the beneficiary perform at least 150 minutes of physical activity per week?', history: 'Family history of high BP, diabetes or heart disease (parents/siblings)',
  ...Object.fromEntries(symptoms.map(s => [s.id, s.label])),
};
export type CbacRecord = { id: string; recordId: string | null; status: 'draft' | 'saved'; values: Record<string, string>; flags: string[]; transcripts: string[]; created: string; updated: string; savedAt: string | null };
export type Store = { version: 2; draft: CbacRecord | null; assessments: CbacRecord[] };
export const emptyStore = (): Store => ({ version: 2, draft: null, assessments: [] });
export function isStore(x: unknown): x is Store { if (!x || typeof x !== 'object') return false; const s = x as Record<string, unknown>; return s['version'] === 2 && Array.isArray(s['assessments']); }
export function newRecord(now = new Date()): CbacRecord { return { id: crypto.randomUUID(), recordId: null, status: 'draft', values: {}, flags: [], transcripts: [], created: now.toISOString(), updated: now.toISOString(), savedAt: null }; }
export function makeRecordId(now = new Date()) { const d = now.toISOString().slice(0, 10).replace(/-/g, ''); const r = Array.from(crypto.getRandomValues(new Uint8Array(3))).map(b => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b % 32]).join(''); return `CBAC-${d}-${r}`; }

export const normalisePhone = (s: string) => { let d = s.replace(/\D/g, ''); if (d.length === 12 && d.startsWith('91')) d = d.slice(2); if (d.length === 11 && d.startsWith('0')) d = d.slice(1); return d; };
export const validPhone = (s: string) => /^[6-9]\d{9}$/.test(normalisePhone(s));
export const isFemale = (v: Record<string, string>) => v['sex'] === 'Female';
export const applicableSymptoms = (v: Record<string, string>) => symptoms.filter(s => !s.female || isFemale(v));
export const symptomValue = (v: Record<string, string>, id: string): SymptomState => (symptomStates as string[]).includes(v[id] ?? '') ? v[id] as SymptomState : 'Not Answered';

// Prototype Part A scoring. A factor is null when it cannot yet be scored; null is never treated as 0 risk.
// Accepts the saved string record and numeric answers. Missing, blank and non-numeric values stay unknown.
export function riskScore(v: { readonly [key: string]: unknown }) {
  const num = (k: string) => {
    const raw = v[k];
    if (typeof raw === 'number') return Number.isFinite(raw) ? raw : null;
    if (typeof raw !== 'string') return null;
    const s = raw.trim();
    if (!s) return null;
    const n = Number(s);
    return Number.isFinite(n) ? n : null;
  };
  const age = num('age'); const waist = num('waist'); const meetsActivity = activityMeets(v['activity']);
  const boundary = v['sex'] === 'Female' ? 80 : v['sex'] === 'Male' ? 90 : null;
  const factors: Record<string, number | null> = {
    age: age === null || age < 30 ? null : age >= 60 ? 3 : age >= 50 ? 2 : age >= 40 ? 1 : 0,
    tobacco: v['tobacco'] === 'Daily' ? 2 : v['tobacco'] === 'Past' || v['tobacco'] === 'Sometimes' ? 1 : v['tobacco'] === 'Never' ? 0 : null,
    alcohol: v['alcohol'] === 'Yes' ? 1 : v['alcohol'] === 'No' ? 0 : null,
    waist: waist === null || boundary === null || !validWaist(waist) ? null : waist > boundary + 10 ? 2 : waist > boundary ? 1 : 0,
    // Threshold field: at least 150 min/week = Yes = 0 points; below 150 = No = 1 point.
    activity: meetsActivity === null ? null : meetsActivity ? 0 : 1,
    history: v['history'] === 'Yes' ? 2 : v['history'] === 'No' ? 0 : null,
  };
  const scored = Object.values(factors).filter((x): x is number => x !== null);
  return { factors, score: scored.reduce((a, b) => a + b, 0), complete: scored.length === 6, max: 11 };
}
export const validWaist = (n: number) => n >= 40 && n <= 200;
export const validActivity = (n: number) => n >= 0 && n <= 10080;
// Physical activity is a Yes/No threshold answer. Legacy drafts that stored minutes per week are still classified against 150.
export function activityMeets(raw: unknown): boolean | null {
  if (raw === 'Yes') return true;
  if (raw === 'No') return false;
  const n = typeof raw === 'number' ? raw : typeof raw === 'string' && raw.trim() !== '' ? Number(raw) : Number.NaN;
  return Number.isFinite(n) && validActivity(n) ? n >= 150 : null;
}
export const activityAnswer = (raw: unknown): string => { const m = activityMeets(raw); return m === null ? '' : m ? 'Yes' : 'No'; };

export type Issue = { key: string; question: string; blocking: boolean };
export function issues(rec: Pick<CbacRecord, 'values' | 'flags'>): Issue[] {
  const v = rec.values; const out: Issue[] = []; const has = (k: string) => Boolean((v[k] ?? '').trim());
  const need = (k: string, q: string) => { if (!has(k)) out.push({ key: k, question: q, blocking: true }); };
  need('name', "What is the beneficiary's name?");
  if (!has('age')) out.push({ key: 'age', question: "What is the beneficiary's age?", blocking: true });
  else { const a = Number(v['age']); if (!Number.isInteger(a) || a < 30 || a > 120) out.push({ key: 'age', question: `Age "${v['age']}" is not valid. CBAC applies to people aged 30–120; please correct it.`, blocking: true }); }
  need('sex', 'Is the beneficiary female, male or other?');
  if (!has('phone')) out.push({ key: 'phone', question: 'What is the phone number?', blocking: true });
  else if (!validPhone(v['phone'] ?? '')) out.push({ key: 'phone', question: `Phone number "${v['phone']}" is not a valid 10-digit mobile number. Please correct it.`, blocking: true });
  need('insurance', 'Does the beneficiary have a private scheme, a government scheme, no scheme, or are they not sure?');
  if ((v['insurance'] === 'Private Scheme' || v['insurance'] === 'Government Scheme') && !has('scheme')) out.push({ key: 'scheme', question: 'Scheme name (optional): add it if the beneficiary knows it.', blocking: false });
  need('tobacco', 'Does the beneficiary use tobacco: never, in the past, sometimes or daily?');
  need('alcohol', 'Does the beneficiary consume alcohol daily?');
  if (!has('waist')) out.push({ key: 'waist', question: 'Measure the waist with a tape and enter it in centimetres.', blocking: true });
  else if (!validWaist(Number(v['waist']))) out.push({ key: 'waist', question: `Waist "${v['waist']}" cm is outside 40–200 cm. Please re-measure.`, blocking: true });
  if (!has('activity')) out.push({ key: 'activity', question: ACTIVITY_QUESTION, blocking: true });
  else if (activityMeets(v['activity']) === null) out.push({ key: 'activity', question: `Activity answer "${v['activity']}" is not valid. ${ACTIVITY_QUESTION} Choose Yes or No.`, blocking: true });
  need('history', 'Do parents or siblings have high BP, diabetes or heart disease?');
  if (v['sex'] === 'Other') out.push({ key: 'waist', question: 'Waist score uses female or male thresholds, so it is not scored for "Other". The total is incomplete.', blocking: false });
  for (const k of rec.flags) out.push({ key: k, question: `Please confirm ${labels[k] ?? k}: the narration was unclear.`, blocking: true });
  for (const s of applicableSymptoms(v)) { const st = symptomValue(v, s.id); if (st === 'Needs Confirmation') out.push({ key: s.id, question: `Please confirm whether the beneficiary has: ${s.label}.`, blocking: true }); else if (st === 'Not Answered') out.push({ key: s.id, question: `${s.label} — not answered.`, blocking: false }); }
  return out;
}
export const canSave = (rec: Pick<CbacRecord, 'values' | 'flags'>) => issues(rec).every(i => !i.blocking);

// Deterministic demonstration extraction (used when not signed in). It only sets what is explicitly said.
export type Extraction = { values: Record<string, string>; uncertain: string[]; notes: string[] };
const NEG = /\b(no|not|never|denies|denied|without|none|nil)\b|n't|\billa\b|ಇಲ್ಲ/;
// ---- Symptom extraction -------------------------------------------------------------------------------------------
// Explicit Yes / explicit No / Needs Confirmation (ambiguous) / not set (Not Answered). Negation is scoped to the symptom it
// belongs to, so "no tobacco and cough for three weeks" is still a positive cough.
const ONE_9 = 'one|two|three|four|five|six|seven|eight|nine';
const NUM_WORD: Record<string, number> = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
const TEEN_TENS = 'ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen';
const TENS = 'twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety';
const NUM_RE = new RegExp(`\\b(?:(?:${ONE_9})[\\s-]+hundred(?:[\\s-]+(?:and[\\s-]+)?(?:(?:${TENS})(?:[\\s-]+(?:${ONE_9}))?|${TEEN_TENS}|${ONE_9}))?|(?:${TENS})(?:[\\s-]+(?:${ONE_9}))?|${TEEN_TENS}|zero|${ONE_9})\\b`, 'g');
// Speech-to-text often writes "eighty six" or "one hundred fifty": turn spelled-out numbers into digits.
export function numberWordsToDigits(s: string): string {
  return s.replace(NUM_RE, m => { let cur = 0; for (const w of m.split(/[\s-]+/)) { if (w === 'and') continue; if (w === 'hundred') cur = (cur || 1) * 100; else cur += NUM_WORD[w] ?? 0; } return String(cur); });
}
const NEG_WORDS = /\b(?:no|not|never|denies|denied|without|none|nil|nor)\b|n't|\billa\b|ಇಲ್ಲ/g;
const SYM_AMBIGUOUS = /\b(?:maybe|possibly|perhaps|not sure|unsure|might|may have|probably|not certain|don't know|do not know)\b|ಗೊತ್ತಿಲ್ಲ/;
const SYM_CUE = /\b(?:has|have|had|having|with|reports?|reported|complains?|complaining|suffers?|suffering|since|developed|there is|there's|yes|present|positive|for)\b|\d/;
const NEG_FILLER = new Set(['have', 'has', 'had', 'having', 'any', 'a', 'an', 'the', 'history', 'of', 'signs', 'sign', 'symptoms', 'symptom', 'complaints', 'complaint', 'problems', 'problem', 'trouble', 'difficulty', 'persistent', 'chronic', 'and', 'or', 'nor', 'in', 'her', 'his', 'current', 'currently', 'is', 'are', 'was', 'at', 'all', 'present', 'reported', 'to', 'much', 'even', 'long', 'term']);
const SYM_KEYS_G = symptoms.map(s => new RegExp(s.keys.source, 'g'));
// Does a negation that appears before a symptom word really apply to that symptom?
function negationCarries(between: string, s: Symptom): boolean {
  const own = new Set(s.label.toLowerCase().split(/[^a-z]+/).filter(Boolean)); // words of the symptom's own name, e.g. "shortness of" breath
  let rest = between.toLowerCase(); for (const re of SYM_KEYS_G) rest = rest.replace(re, ' ');
  return rest.split(/[^a-z\u0C80-\u0CFF']+/).filter(Boolean).every(w => NEG_FILLER.has(w) || own.has(w));
}
// Cough duration against the two-week threshold. >2 weeks: Yes; 2 weeks or less (explicit): No; vague or borderline: Needs Confirmation.
export function coughDuration(c: string): 'Yes' | 'No' | 'Needs Confirmation' {
  const m = c.match(/\b(\d+(?:\.\d+)?|a|an)\s*(days?|dina|ದಿನ|weeks?|vaara|ವಾರ|months?|tingalu|ತಿಂಗಳು|years?)(?![a-z])/);
  if (!m || m.index === undefined) return /\b(?:few|several|many|some|couple of)?\s*months\b/.test(c) && !/\b(?:few|several|some|couple of)\s+weeks\b/.test(c) ? 'Yes' : 'Needs Confirmation';
  const n = m[1] === 'a' || m[1] === 'an' ? 1 : Number(m[1]); const u = m[2] ?? '';
  const d = /^(?:day|dina|ದಿನ)/.test(u) ? n : /^(?:week|vaara|ವಾರ)/.test(u) ? n * 7 : /^(?:month|tingalu|ತಿಂಗಳು)/.test(u) ? n * 30 : n * 365;
  const before = c.slice(Math.max(0, m.index - 24), m.index).trim();
  if (/(?:more than|over|above|longer than|greater than|beyond|exceeding|>)\s*(?:about\s+)?$/.test(before)) return d >= 14 ? 'Yes' : 'Needs Confirmation';
  if (/(?:less than|under|below|fewer than|within|<|up to|at most|not more than|no more than)\s*$/.test(before)) return d <= 14 ? 'No' : 'Needs Confirmation';
  if (/(?:at least|minimum(?: of)?)\s*$/.test(before)) return d > 14 ? 'Yes' : 'Needs Confirmation';
  if (/(?:about|around|approximately|roughly|nearly|almost)\s*$/.test(before) && d >= 10 && d <= 18) return 'Needs Confirmation';
  return d > 14 ? 'Yes' : 'No'; // exactly two weeks, one week, 10 days: No. Three weeks, a month: Yes.
}
// The part of a clause that belongs to one symptom: from the end of the previous symptom word to the start of the next one.
function ownPart(sub: string, s: Symptom, at: number, len: number): string {
  let start = 0; let end = sub.length;
  symptoms.forEach((o, i) => {
    if (o.id === s.id) return;
    for (const m of sub.matchAll(SYM_KEYS_G[i] as RegExp)) {
      const mi = m.index ?? 0; const me = mi + m[0].length;
      if (me <= at && me > start) start = me;
      if (mi >= at + len && mi < end) end = mi;
    }
  });
  return sub.slice(start, end);
}
export function classifySymptom(s: Symptom, sub: string, earlier: string[] = [], following = ''): 'Yes' | 'No' | 'Needs Confirmation' | undefined {
  const km = sub.match(s.keys); if (!km || km.index === undefined) return undefined;
  if (SYM_AMBIGUOUS.test(ownPart(sub, s, km.index, km[0].length))) return 'Needs Confirmation'; // "no night sweats, weight loss not sure": only weight loss is unsure
  const before = sub.slice(0, km.index); const after = sub.slice(km.index + km[0].length);
  if (/^[\s:,-]*(?:(?:is|are|was) )?(?:not|no|absent|negative|nil|denied|illa)(?![a-z])/.test(after) || /^[\s:,-]*ಇಲ್ಲ/.test(after)) return 'No';
  const negs = [...before.matchAll(NEG_WORDS)]; const last = negs[negs.length - 1];
  if (last && last.index !== undefined && negationCarries(before.slice(last.index + last[0].length), s)) return 'No';
  if (earlier.some(e => /\b(?:no|not|never|denies|denied|without|none|nil|nor)\b|n't/.test(e)) && !SYM_CUE.test(sub)) return 'Needs Confirmation'; // "no fever, breathlessness"
  return s.id === 'cough' ? coughDuration(`${sub} ${following}`.trim()) : 'Yes';
}
const DURATION_START = /^(?:for|since|lasting|that lasts?|more than|over|about|around|nearly|almost|at least|\d|a |an )/;
export function extractSymptoms(t: string): { values: Record<string, string>; notes: string[] } {
  const found: Record<string, Set<string>> = {}; const notes: string[] = [];
  for (const sentence of t.split(/\.(?=\s|$)|[;\n]/)) for (const group of sentence.split(/\bbut\b/)) {
    const subs = group.split(/,|\band (?=she|he|they|does|do|is|has|have|her|his|reports|consumes|drinks|smokes|chews|walks|uses)/).map(x => x.trim()).filter(Boolean);
    subs.forEach((sub, i) => {
      const next = subs[i + 1] ?? '';
      for (const s of symptoms) { const r = classifySymptom(s, sub, subs.slice(0, i), DURATION_START.test(next) ? next : ''); if (r !== undefined) (found[s.id] ??= new Set()).add(r); }
    });
  }
  const values: Record<string, string> = {};
  for (const [id, set] of Object.entries(found)) {
    const r = set.has('Yes') && set.has('No') ? 'Needs Confirmation' : set.has('Yes') ? 'Yes' : set.has('No') && set.has('Needs Confirmation') ? 'Needs Confirmation' : set.has('No') ? 'No' : 'Needs Confirmation';
    values[id] = r;
    if (r === 'Needs Confirmation') notes.push(id === 'cough' ? 'Cough was mentioned without a clear duration of more than two weeks. Please confirm.' : `${labels[id] ?? id} was mentioned unclearly. Please confirm.`);
  }
  return { values, notes };
}

const DAILY = /(?:\b(?:daily|every ?day|each day|everyday|pratidina)\b|ಪ್ರತಿದಿನ)/;
const NOT_DAILY = /(?:\bnot\b|\bno\b|\bnever\b|n't|\bnor\b)[^,.;]{0,30}?(?:\bdaily\b|\bevery ?day\b|\beach day\b)|\bnon[- ]daily\b/;
const SOMETIMES = /(?:\b(?:sometimes?|occasional(?:ly)?|once in a while|now and then|rarely|kelavomme)\b|ಕೆಲವೊಮ್ಮೆ)/;
const SPLIT = /,|\bbut\b|\band (?=she|he|they|does|do|is|has|have|her|his|reports|consumes|drinks|smokes|chews|walks|uses|no\b|not\b|never\b|tobacco|alcohol|family|physical|waist|insurance)/;
const CONT = /^(?:(?:also|and|only|just|but) )?(?:sometimes|occasionally|rarely|once in a while|now and then|daily|every ?day|past|previously|used to|quit|stopped|not daily|not every ?day|kelavomme|never|currently|now|(?:\d+|one|two|three|four|five|six|seven) (?:days?|times)|ಕೆಲವೊಮ್ಮೆ|ಪ್ರತಿದಿನ|pratidina)(?=\s|$)/;
const TOPIC: Record<string, RegExp> = {
  insurance: /insurance|scheme|vime|ವಿಮೆ|yojane|ಯೋಜನೆ|ayushman|pm-?jay|arogya karnataka|yeshasvini|\bcghs\b|\besi\b/,
  tobacco: /tobacco|smok|beedi|bidi|cigarette|gutka|gutkha|ತಂಬಾಕು|hogesoppu/,
  alcohol: /alcohol|liquor|drink|madya|ಮದ್ಯ|sharaab/,
  history: /\bfamily\b|ಕುಟುಂಬ|\b(?:parents?|father|mother|brother|sister|siblings?)\b|\bappa\b|\bamma\b/,
  activity: /walk|exercise|activity|yoga|physical|minutes?|\bmins?\b|nimisha|jog|cycl|\bgym\b/,
};
const otherTopic = (sub: string, self: string) => Object.entries(TOPIC).some(([k, re]) => k !== self && re.test(sub)) || symptoms.some(s => s.keys.test(sub));
// Groups consecutive clauses about one topic so that "tobacco not daily, but sometimes" is read as one statement.
function segmentsFor(parts: string[][], self: string): string[] {
  const out: string[] = []; const topic = TOPIC[self] as RegExp;
  for (const subs of parts) {
    let cur: string | null = null;
    for (const sub of subs) {
      if (topic.test(sub)) { if (cur !== null) out.push(cur); cur = sub; }
      else if (cur !== null && CONT.test(sub) && !otherTopic(sub, self)) cur += ` ${sub}`;
      else { if (cur !== null) out.push(cur); cur = null; }
    }
    if (cur !== null) out.push(cur);
  }
  return out;
}
type Cls = string | null; // null = mentioned but unclear
export function classifyTobacco(c: string): Cls {
  const never = /\bnever\b/.test(c); const some = SOMETIMES.test(c); const negDaily = NOT_DAILY.test(c); const daily = DAILY.test(c) && !negDaily;
  const pastStrong = !never && /\b(?:quit|stopped|gave up|former|formerly|used to|previously|ex-?smoker)\b/.test(c);
  const pastWeak = !never && /\bpast\b/.test(c) && (!NEG.test(c) || /\b(?:now|currently|at present|presently)\b/.test(c));
  if (pastStrong || pastWeak) return 'Past';
  if (never && some) return /\b(?:not even|not at all|not once|nor)\b/.test(c) ? 'Never' : null;
  if (some) return 'Sometimes'; // explicit frequency wins, including "not daily, but sometimes"
  if (daily) return 'Daily';
  if (never || (NEG.test(c) && !negDaily)) return 'Never';
  return null; // "not daily" alone does not say whether it is never or sometimes
}
export function classifyAlcohol(c: string): Cls {
  if (NOT_DAILY.test(c)) return 'No';
  const neg = /\b(?:never|no|not|none|nil|denies|denied|without)\b|n't|\billa\b|ಇಲ್ಲ/.test(c);
  if (DAILY.test(c)) return neg ? 'No' : 'Yes';
  if (neg) return 'No';
  if (SOMETIMES.test(c)) return 'No'; // occasional drinking is not daily drinking
  return null;
}
const DAYS: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7 };
// Classifies against the 150 minutes/week threshold. Never produces a number.
export function classifyActivity(c: string): Cls {
  if (/(?:\bnot\b|n't|\bnever\b)\s+(?:be\s+)?(?:less|lower|below|under|fewer)/.test(c)) return 'Yes';
  const below = /(?:less than|lesser than|under|below|fewer than|lower than|short of|<)\s*(?:the\s+)?(?:recommended\s+|required\s+)?150\b/.test(c)
    || /(?:\bnot\b|n't|\bnever\b)\s+(?:\w+\s+){0,4}?150\b/.test(c);
  if (below) return 'No';
  const atLeast = /(?:at least|minimum(?: of)?|more than|over|above|exceeds?|meets?|greater than|equal to|equals)\s+(?:the\s+)?(?:recommended\s+|required\s+)?150\b/.test(c)
    || /\b150\s*(?:minutes?|mins?)?\s*(?:per week|a week|weekly)?\s*(?:or more|or above|or over|and above|and more|\+|plus)/.test(c);
  if (atLeast) return 'Yes';
  const m = c.match(/(\d+(?:\.\d+)?)\s*(hours?|hrs?|minutes?|mins?|nimisha|ನಿಮಿಷ|ಗಂಟೆ)/);
  if (!m || m.index === undefined) {
    return /\b(?:no|nil|zero|without|not any)\b[^.]{0,20}(?:exercise|physical activity|activity|walking|walk|yoga)|\bsedentary\b|\b(?:does not|doesn't|never) (?:exercise|walk)\b/.test(c) ? 'No' : null;
  }
  let n = Number(m[1]); if (/^h|ಗಂಟೆ/.test(m[2] ?? '')) n *= 60;
  const before = c.slice(Math.max(0, m.index - 24), m.index).trim();
  const dpw = c.match(/(\d+|one|two|three|four|five|six|seven)\s*(?:days?|times)\s*(?:a|per|in a|each|every)\s*week/);
  let total: number | null = null;
  if (dpw?.[1]) total = n * (DAYS[dpw[1]] ?? Number(dpw[1]));
  else if (DAILY.test(c) || /\b(?:a day|per day)\b/.test(c)) total = n * 7;
  else if (/\b(?:per week|a week|weekly|each week|in a week|vaara)\b|ವಾರ/.test(c)) total = n;
  if (total === null || !Number.isFinite(total) || !validActivity(total)) return null;
  if (/(?:less than|under|below|fewer than|up to|at most|maximum of?)\s*(?:about\s+)?$/.test(before)) return total <= 150 ? 'No' : null;
  if (/(?:at least|more than|over|above|minimum of?|greater than)\s*$/.test(before)) return total >= 150 ? 'Yes' : null;
  if (/(?:about|around|approximately|roughly|nearly|almost)\s*$/.test(before) && Math.abs(total - 150) <= 30) return null;
  return total >= 150 ? 'Yes' : 'No';
}
export function classifyInsurance(c: string): Cls | undefined {
  if (/not sure|don't know|do not know|unsure|gottilla|ಗೊತ್ತಿಲ್ಲ/.test(c) && !/scheme name|name of/.test(c)) return 'Not Sure';
  if (/\b(?:no|without|nil|none)\b[^.,;]{0,20}(?:insurance|scheme(?! name)|vime)|(?:does not|doesn't|do not|don't|has not|hasn't|not)\s+(?:have|has|covered|enrolled)[^.,;]{0,25}(?:insurance|scheme(?! name))|not covered|ವಿಮೆ ಇಲ್ಲ/.test(c)) return 'No Scheme';
  const negGov = /\b(?:not|no|non|without)[- ]\s*(?:a\s+)?(?:government|govt)/.test(c);
  if (!negGov && /government|govt|sarkari|ಸರ್ಕಾರ|ayushman|pm-?jay|arogya karnataka|\bcghs\b|\besi\b/.test(c)) return 'Government Scheme';
  if (/private|khasagi|ಖಾಸಗಿ|yeshasvini/.test(c)) return 'Private Scheme';
  if (/scheme name|name of|card name/.test(c)) return undefined; // only about the name; says nothing about the type
  return null;
}
const HIST_COND = /\bbp\b|blood pressure|hypertension|diabetes|sugar|heart|ಬಿಪಿ|ಮಧುಮೇಹ|ಹೃದಯ/;
export function classifyHistory(c: string): Cls | undefined {
  const neg = /\b(?:no|not|never|denies|denied|without|none|nil|absent|negative)\b|n't|\billa\b|ಇಲ್ಲ/.test(c);
  const cond = HIST_COND.test(c); const phrase = /family history|history in (?:the |her |his )?family|ಕುಟುಂಬ/.test(c);
  if (neg && (cond || phrase)) return 'No';
  if (cond) return 'Yes';
  if (phrase) return /\b(?:present|positive|yes|exists?)\b/.test(c) ? 'Yes' : null;
  return undefined; // a relative was mentioned for some other reason
}
const WAIST_AFTER = /(?:(?:waist|ಸೊಂಟ)(?:\s+(?:circumference|measurement|size|girth))?|circumference)(?:\s*(?:\b(?:is|was|of|measured|measures|at)\b|[=:.-]))*\s*(about|around|approximately|roughly|nearly)?\s*(\d{1,4}(?:\.\d+)?)\s*(cm|centimet(?:re|er)s?|inch(?:es)?|in\b|")?/g;
const WAIST_BEFORE = /(\d{1,4}(?:\.\d+)?)\s*(cm|centimet(?:re|er)s?)\s+waist/g;

// Speech engines return one long run of words with no full stops or commas. This puts sentence breaks back at safe places
// (never between a negation and the word it belongs to) and joins phone numbers that were heard digit by digit or in groups.
const NEGATORS = String.raw`(?<!\b(?:no|not|never|without|nor)\s)`;
const BREAK_BEFORE = new RegExp(
  String.raw`(?<![.,;!?])\s+(?=${NEGATORS}(?:waist|physical activity|exercis|family history|(?:her|his)\s+(?:mother|father|parents?|brother|sister|siblings?)|(?:she|he)\s+(?:has|had|is|does|reports|drinks|walks|smokes|chews|uses|did)|phone|mobile|contact)\b)|(?<=\b(?:mentioned|female|male|sometimes|occasionally|week|weeks|diabetes|centimeters|centimetres|cm|years|year|insurance|scheme|daily|day|bp|pressure|disease|\d+)\s)(?=(?:tobacco|smok(?:es|ing)|beedi|gutka|chews?)\b)|(?<![.,;!?])\s+(?=(?:no|never)\s+(?:daily|night|shortness|cough|blood|weight|family|tobacco|alcohol|history|vision|skin|fever|breast|bleeding|difficulty|foul)\b)`,
  'g',
);
// Chrome sometimes hears a clinical word as an everyday one ("waist" -> "waste", "no" -> "snow"). Fixed only where the words around it make it safe.
const MISHEARD: [RegExp, string][] = [
  [/\b(?:waste|west|vest|waiste)\s+(?=(?:circumference|measurement|size|girth|is|of|was|at|measured)\b|[=:]?\s*\d)/g, 'waist '],
  [/\b(?:tobeco|tobaco|tobbaco|tobacko|tobaku|tobacca|to bacco)\b/g, 'tobacco'],
  [/\b(family history|alcohol)\s+(?:snow|know|nope|nose)\b/g, '$1 no'],
  [/\bnight\s+(?:sweets|sweeps)\b/g, 'night sweats'],
  [/\b(?:spotum|sputam|spitum|sputem|spoutum|sputom)\b/g, 'sputum'],
  [/\bblood in (?:the )?(?:spectrum|spit|split)\b/g, 'blood in sputum'],
  [/\band explained (?=weight|wait)/g, 'unexplained '],
  [/\b(?:wait|white) loss\b/g, 'weight loss'],
  [/\bweight lost\b/g, 'weight loss'],
  [/\b(?:fone|foan)\b/g, 'phone'],
  [/\b(?:hard call|alcohal|alcohole|alkohol|alcol|al cohol|all call)\b/g, 'alcohol'],
];
export function speechNormalise(raw: string): string {
  let t = raw;
  for (const [rx, to] of MISHEARD) t = t.replace(rx, to);
  // phone: "9 8 7 6 5 4 3 2 1 0" or "98765 43210" -> "9876543210"
  t = t.replace(/\b(phone|mobile|number|contact)\b([^\d\n]{0,18}?)((?:\d[\s-]*){10,13})(?!\d)/g, (_m, k: string, mid: string, digits: string) => `${k}${mid}${digits.replace(/[\s-]+/g, '')}`);
  // sentence breaks where the speaker paused or changed topic
  t = t.replace(BREAK_BEFORE, '. ');
  // "weight loss. not sure.": a pause before a lone "not sure" / "maybe" still belongs to the answer before it
  t = t.replace(/[,.;]\s*((?:not sure|unsure|maybe|possibly|perhaps|don't know|do not know))\s*(?=[.,;]|$)/g, ' $1');
  return t;
}

// "double nine", "triple zero" -> 99, 000 (with the words speech engines mishear inside phone numbers: "double line", "double to").
const REPEAT_DIGIT: Record<string, string> = { zero: '0', oh: '0', o: '0', one: '1', won: '1', two: '2', to: '2', too: '2', three: '3', tree: '3', four: '4', for: '4', five: '5', six: '6', seven: '7', eight: '8', ate: '8', nine: '9', line: '9', nein: '9' };
export function expandRepeats(s: string): string {
  return s.replace(/\b(double|triple)\s+(\d|zero|oh|o|one|won|two|to|too|three|tree|four|for|five|six|seven|eight|ate|nine|line|nein)\b/g,
    (_m, k: string, d: string) => (/\d/.test(d) ? d : (REPEAT_DIGIT[d] ?? '')).repeat(k === 'double' ? 2 : 3));
}
// Finds a 10-digit mobile number even when it was heard in pieces ("98445566 7 7", "9 8 4 4 ...") or without the word "phone".
// A run of 8-11 digits that is not a valid number is returned as `partial`, so the worker sees it and corrects it.
export function findPhone(t: string): { phone?: string; partial?: string } {
  const runs: string[][] = []; let cur: string[] = []; let last = -1;
  for (const m of t.matchAll(/\d+/g)) {
    const i = m.index ?? 0; const between = last < 0 ? '' : t.slice(last, i);
    if (last >= 0 && !/^(?:[\s,-]+|\.\s+)$/.test(between)) { runs.push(cur); cur = []; }
    cur.push(m[0]); last = i + m[0].length;
  }
  if (cur.length) runs.push(cur);
  let partial: string | undefined;
  for (const groups of runs) {
    for (let a = 0; a < groups.length; a++) {
      let d = '';
      for (let b = a; b < groups.length && d.length < 12; b++) {
        d += groups[b] ?? '';
        if (validPhone(d) && (d.length === 10 || normalisePhone(d).length === 10)) return { phone: normalisePhone(d) };
      }
    }
    const all = groups.join('');
    if (!partial && groups.length > 1 && all.length >= 8 && all.length <= 11) partial = all;
    if (!partial && groups.length === 1 && all.length >= 8 && all.length <= 11) partial = all;
  }
  return partial ? { partial } : {};
}
// The name without the word "beneficiary": "Pavan, 30 years old, male", "Pavan Kumar 45 years", "30 years old Pavan", "Mr Pavan".
const NOT_NAME = /^(?:male|female|woman|man|lady|gentleman|she|he|her|his|they|phone|mobile|number|has|have|had|is|was|and|with|who|the|a|an|age|aged|years?|old|ago|back|since|before|later|uh|um|ok|okay|so|hey|hi|hello|mike|mic|start|cbac|assessment|patient|beneficiary|name|tobacco|alcohol|waist|physical|activity|family|history|insurance|government|private|no|not|never|yes|daily|sometimes|cough|blood|night|weight|quit|today|now|then|next|this|that|about|around|nearly|almost|over|under|for|submit|process|done|fever|sweats|breath|sputum|diabetes|bp|heart|disease|minutes|week|centimeters|cm|scheme|smoking|drinks|uses|male|okay)$/i;
const titleCase = (w: string) => w.charAt(0).toUpperCase() + w.slice(1);
export function guessName(text: string): string | undefined {
  const clean = text.replace(/^\s*(?:(?:hey|hi|ok|okay)[\s,]+)?(?:mike|mic|mick)?[\s,.]*(?:start\s+(?:the\s+)?cbac\s+assessment)?[\s,.]*/i, '');
  const told = clean.match(/\b(?:called|named|mr\.?|mrs\.?|ms\.?|shri|smt\.?)\s+([A-Za-z][A-Za-z'.]+(?:\s+[A-Z][a-z'.]+)?)/i);
  const first = clean.match(/^([A-Za-z][A-Za-z'.]+(?:\s+[A-Za-z][A-Za-z'.]+)?)[\s,.]+(?=(?:is\s+|aged\s+|age\s+)?\d{1,3}\b|(?:a\s+)?(?:female|male|woman|man|lady)\b)/i);
  const yr = clean.match(/\b(\d{1,3})\s*(?:years?|yrs)(?:\s+old)?[\s,]+([A-Za-z][a-z'.]+)/i);
  const after = yr && Number(yr[1]) >= 15 ? [yr[0], yr[2]] : null;
  // the whole utterance is just a name ("Pavan", "Manoj Kumar"), e.g. said again on its own after the first try was missed
  const alone = clean.replace(/[.,!?]+$/, '').match(/^([A-Za-z][A-Za-z'.]*(?:\s+[A-Za-z][A-Za-z'.]*){0,2})$/);
  for (const m of [told, first, after, alone]) {
    if (!m?.[1]) continue;
    const words = m[1].split(/\s+/).map(w => w.replace(/[.']+$/, '')).filter(w => w && !NOT_NAME.test(w));
    if (words.length) return words.map(titleCase).join(' ');
  }
  return undefined;
}
// Private health insurers commonly named in India; hearing one means a private scheme.
const INSURERS = /\b(?:star health|hdfc ergo|icici lombard|niva bupa|max bupa|care health|religare|lic|bajaj allianz|new india assurance|united india|oriental insurance|national insurance|aditya birla|tata aig|sbi general|manipal cigna|reliance general|iffco tokio|cholamandalam)\b/i;
const GENERIC_SCHEME_WORD = /^(?:government|govt|private|health|medical|the|a|an|his|her|their|some|any|no|state|central|public|insurance|scheme|card|policy|has|have|with|under|uses|got|and|or|he|she|they|also|family)$/i;
// "He has Star Health insurance" -> "Star Health": the words just before "insurance / scheme / card / policy", minus generic words.
export function schemeBeforeInsurance(text: string): string | undefined {
  const m = text.match(/\b(?:has|have|with|under|uses|got|holds)\s+((?:[A-Za-z][\w&.'-]*\s+){1,4}?)(?:health\s+|medical\s+)?(?:insurance|scheme|card|policy)\b/i);
  if (!m?.[1]) return undefined;
  const words = m[1].trim().split(/\s+/).filter(w => !GENERIC_SCHEME_WORD.test(w));
  return words.length ? words.map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ') : undefined;
}
export function demoExtract(text: string): Extraction {
  const values: Record<string, string> = {}; const uncertain: string[] = []; const notes: string[] = [];
  const t = speechNormalise(numberWordsToDigits(expandRepeats(text.toLowerCase()))); // spelled-out numbers become digits ("eighty six" -> 86)
  const parts = t.split(/\.(?=\s|$)|[;\n]/).map(s => s.trim()).filter(Boolean).map(s => s.split(SPLIT).map(x => x.trim()).filter(Boolean));
  // Beneficiary
  const nm = text.match(/(?:beneficiary(?:'s)?\s+(?:name|hesaru)(?:\s+is)?|beneficiary|\bname(?:\s+is)?|hesaru|ಹೆಸರು)[\s:.,-]*([A-Za-z\u0C80-\u0CFF][A-Za-z\u0C80-\u0CFF.']*(?:\s+[A-Z][A-Za-z.']*)?)/i);
  if (nm?.[1]) { const stop = /^(age|female|male|phone|years?|vayassu|is|has|she|he|beneficiary|name)$/i; const parts2 = nm[1].split(/\s+/).map(w => w.replace(/\.+$/, '')).filter(w => w && !stop.test(w)); if (parts2.length) values['name'] = parts2.map(titleCase).join(' '); }
  if (!values['name']) { const g = guessName(text); if (g) values['name'] = g; }
  const ag = t.match(/(?:\bage|vayassu|ವಯಸ್ಸು)\s*(?:is\s*)?[:\-]?\s*(\d{1,3})|(\d{1,3})\s*(?:years?|yrs|varsha|ವರ್ಷ)|\b(\d{2,3})\s+(?:of\s+|old\s+)?(?:female|male|woman|man|lady)\b/);
  const age = ag?.[1] ?? ag?.[2] ?? ag?.[3]; if (age) values['age'] = age;
  const f = /\b(female|woman|lady|mahile|hennu)\b|ಮಹಿಳೆ|ಹೆಣ್ಣು/.test(t); const m = /\b(male|man|purusha|gandu)\b|ಪುರುಷ|ಗಂಡು/.test(t);
  if (f && m) uncertain.push('sex'); else if (f) values['sex'] = 'Female'; else if (m) values['sex'] = 'Male';
  const ph = t.match(/(?:phone|mobile|number|contact|ಫೋನ್|ಮೊಬೈಲ್)\D{0,15}?(\+?\d[\d\s-]{2,16}\d)/);
  const found = findPhone(t);
  if (ph?.[1] && validPhone(ph[1])) values['phone'] = normalisePhone(ph[1]);
  else if (found.phone) values['phone'] = found.phone;
  else if (ph?.[1]) values['phone'] = normalisePhone(ph[1]);
  else if (found.partial) { values['phone'] = found.partial; notes.push(`Phone number was heard as ${found.partial} (${found.partial.length} digits). Please check it and type the full number.`); }
  // Insurance: a government/private statement always beats a stray negation; "scheme name not mentioned" is not "No Scheme".
  const ins = new Set<string>(); let insUnclear = false;
  for (const seg of segmentsFor(parts, 'insurance')) { const r = classifyInsurance(seg); if (r === undefined) continue; if (r === null) insUnclear = true; else ins.add(r); }
  const positive = [...ins].filter(x => x === 'Government Scheme' || x === 'Private Scheme');
  if (positive.length === 1) values['insurance'] = positive[0] as string;
  else if (positive.length > 1) uncertain.push('insurance');
  else if (ins.has('Not Sure')) values['insurance'] = 'Not Sure';
  else if (ins.has('No Scheme')) values['insurance'] = 'No Scheme';
  else if (insUnclear) uncertain.push('insurance');
  const AYUSH = /a*yush?m+a+n+(?:\s*bh?a+ra+th?)?(?:\s+(?:arogya\s+karnataka|pm-?jay))?/i;
  const known = text.match(new RegExp(`${AYUSH.source}|pm-?jay|arogya karnataka|yeshasvini|\\besi\\b|\\bcghs\\b`, 'i'));
  const insurer = text.match(INSURERS);
  const named = text.match(/(?:scheme|card|policy)\s+(?:name\s*(?:is|:)\s*|called\s+|named\s+)([A-Za-z][A-Za-z ]{1,40}?)(?=[,.;]|$)/i);
  const namedOk = named?.[1] && !/^(?:not|unknown|none|no|n\/a|don|nil)\b/i.test(named[1].trim()) ? named[1].trim() : null;
  const spoken = schemeBeforeInsurance(text); // "Star Health insurance", "LIC health insurance"
  const tidy = (s: string) => s.replace(/\s+/g, ' ').trim().replace(/\b\w/g, x => x.toUpperCase());
  if (known) values['scheme'] = AYUSH.test(known[0]) ? tidy(known[0].replace(/a*yush?m+a+n+(?:\s*bh?a+ra+th?)?/i, 'ayushman bharat')) : tidy(known[0]);
  else if (insurer) values['scheme'] = tidy(insurer[0]);
  else if (namedOk) values['scheme'] = namedOk;
  else if (spoken) values['scheme'] = spoken; // only names that were actually spoken; never invented
  const typeFromName = !values['insurance'] && (known && AYUSH.test(known[0]) ? 'Government Scheme' : insurer ? 'Private Scheme' : undefined);
  if (typeFromName) { values['insurance'] = typeFromName; const u = uncertain.indexOf('insurance'); if (u >= 0) uncertain.splice(u, 1); } // a named scheme tells the type
  // Part A
  const tob = segmentsFor(parts, 'tobacco').map(classifyTobacco);
  const tobHit = [...new Set(tob.filter((x): x is string => x !== null))];
  if (tobHit.length === 1) values['tobacco'] = tobHit[0] as string; else if (tobHit.length > 1 || tob.length) uncertain.push('tobacco');
  const alc = segmentsFor(parts, 'alcohol').map(classifyAlcohol);
  const alcHit = [...new Set(alc.filter((x): x is string => x !== null))];
  if (alcHit.length === 1) values['alcohol'] = alcHit[0] as string; else if (alcHit.length > 1 || alc.length) uncertain.push('alcohol');
  const his = segmentsFor(parts, 'history').map(classifyHistory).filter((x): x is Cls => x !== undefined);
  if (his.includes('Yes')) values['history'] = 'Yes'; else if (his.includes('No')) values['history'] = 'No'; else if (his.length) uncertain.push('history');
  const act = segmentsFor(parts, 'activity').map(classifyActivity);
  const actHit = [...new Set(act.filter((x): x is string => x !== null))];
  if (actHit.length === 1) values['activity'] = actHit[0] as string; else if (actHit.length > 1 || act.length) uncertain.push('activity');
  // Waist: only an explicitly stated, manually measured number, validated with validWaist(). Never estimated or inferred.
  const wc: { n: number; unit: string; approx: boolean }[] = [];
  for (const w of t.matchAll(WAIST_AFTER)) wc.push({ n: Number(w[2]), unit: (w[3] ?? '').toLowerCase(), approx: Boolean(w[1]) });
  for (const w of t.matchAll(WAIST_BEFORE)) wc.push({ n: Number(w[1]), unit: 'cm', approx: false });
  if (wc.length) {
    const nums = [...new Set(wc.map(w => w.n))]; const w0 = wc[0] as { n: number; unit: string; approx: boolean };
    if (nums.length > 1) { uncertain.push('waist'); notes.push('Waist was given with conflicting values. Please re-measure and enter it.'); }
    else if (/^in/.test(w0.unit) || w0.unit === '"') { uncertain.push('waist'); notes.push('Waist was given in inches. Enter the tape measurement in centimetres.'); }
    else if (w0.approx) { uncertain.push('waist'); notes.push('Waist was an approximate figure, not a measurement. Measure with a tape and enter it.'); }
    else if (!validWaist(w0.n)) { uncertain.push('waist'); notes.push(`Waist ${w0.n} cm is outside 40–200 cm. Please re-measure.`); }
    else values['waist'] = String(w0.n);
  } else if (/waist|circumference|ಸೊಂಟ/.test(t)) notes.push('Waist was mentioned without a measured value in centimetres. Measure with a tape and enter it.');
  // Symptoms: explicit Yes/No, ambiguous -> Needs Confirmation, unmentioned -> left out (Not Answered)
  const sym = extractSymptoms(t); Object.assign(values, sym.values); notes.push(...sym.notes);
  for (const k of uncertain) delete values[k];
  return { values, uncertain: [...new Set(uncertain)], notes: [...new Set(notes)] };
}

// Only these fields may be corrected from the deterministic extractor: its wording rules are strict, so a value is only produced when the statement is explicit.
const STRONG = ['insurance', 'tobacco', 'alcohol', 'activity', 'history'] as const;
// Merges server-AI output with the deterministic extractor. Explicit deterministic wording corrects a wrong AI value;
// uncertainty from either side is kept as a clarification flag; the AI can never supply a waist that is not stated in the narration.
export function mergeExtractions(ai: Extraction, det: Extraction, text: string): Extraction {
  const values = { ...ai.values }; const uncertain = new Set(ai.uncertain); const notes = [...ai.notes, ...det.notes];
  for (const k of STRONG) {
    const d = det.values[k]; const a = values[k];
    if (d !== undefined) {
      if (a !== undefined && a !== d) notes.push(`${labels[k] ?? k}: AI answer "${a}" was corrected to "${d}" because the narration states it explicitly.`);
      values[k] = d; // if the AI itself was unsure, the flag stays so the worker still confirms
    } else if (det.uncertain.includes(k) && a !== undefined) uncertain.add(k);
  }
  const dw = det.values['waist']; const aw = values['waist'];
  if (det.uncertain.includes('waist')) { delete values['waist']; uncertain.add('waist'); }
  else if (dw !== undefined) { if (aw !== undefined && Number(aw) !== Number(dw)) notes.push(`Waist: AI value ${aw} cm was replaced with the ${dw} cm stated in the narration.`); values['waist'] = dw; }
  else if (aw !== undefined) { delete values['waist']; notes.push('A waist value from AI was discarded because no measurement was stated in the narration. Measure and enter it manually.'); }
  const ds = det.values['scheme']; const as = values['scheme'];
  if (ds) values['scheme'] = ds;
  else if (as && !text.toLowerCase().includes(as.toLowerCase())) { uncertain.add('scheme'); notes.push(`Scheme name "${as}" was not found in the narration. Please verify it.`); }
  // Symptoms: a confident deterministic Yes/No beats a conflicting AI value (unless the AI itself flagged the symptom as uncertain, which is preserved);
  // an ambiguous deterministic result downgrades a confident AI answer to Needs Confirmation; an AI "No" for a symptom that is never mentioned is dropped (stays Not Answered) and an AI "Yes" for it needs confirmation.
  const lower = text.toLowerCase();
  for (const sy of symptoms) {
    const d = det.values[sy.id]; const a = values[sy.id]; const aiUnsure = ai.uncertain.includes(sy.id);
    if (d === undefined) {
      if (!sy.keys.test(lower)) { // the narration never mentions this symptom
        if (a === 'No') delete values[sy.id]; // an invented "No" is dropped: the symptom stays Not Answered
        else if (a === 'Yes') { values[sy.id] = 'Needs Confirmation'; notes.push(`${sy.label}: AI answered Yes but the narration does not mention it. Please confirm.`); }
        uncertain.delete(sy.id); // an unmentioned symptom is never flagged either
      }
      continue;
    }
    if (aiUnsure) continue;
    if (d === 'Needs Confirmation') { if (a !== undefined && a !== d) notes.push(`${sy.label}: AI answered ${a} but the narration is unclear. Please confirm.`); values[sy.id] = d; continue; }
    if (a !== undefined && a !== d) notes.push(`${sy.label}: AI answer "${a}" was corrected to "${d}" because the narration states it explicitly.`);
    values[sy.id] = d;
  }
  // Anything else the AI left out but the rules read explicitly is filled in; unclear rule results stay flagged.
  for (const [k, d] of Object.entries(det.values)) if (values[k] === undefined && !uncertain.has(k) && k in labels) values[k] = d;
  for (const k of det.uncertain) if (values[k] === undefined) uncertain.add(k);
  return { values, uncertain: [...uncertain], notes: [...new Set(notes)] };
}

const enumFields: Record<string, string[]> = { sex: sexOptions, insurance: insuranceOptions, tobacco: tobaccoOptions, alcohol: yesNo, history: yesNo, activity: activityOptions };
// Converts raw AI {id,value} pairs into a safe Extraction; unknown ids are dropped and invalid values become uncertain.
export function fromAi(list: { id: string; value: string }[]): Extraction {
  const values: Record<string, string> = {}; const uncertain: string[] = [];
  for (const { id, value } of list) {
    const v = value.trim(); if (!v || v === 'Not Answered' || !(id in labels)) continue;
    if (/^uncertain$/i.test(v)) { uncertain.push(id); continue; }
    if (id === 'waist') { // only an explicit number in the valid range is kept; mergeExtractions() additionally requires it to appear in the narration
      const raw = v.replace(/\s*(?:cm|centimet(?:re|er)s?)\.?$/i, '').trim(); const n = /^\d{1,4}(?:\.\d+)?$/.test(raw) ? Number(raw) : Number.NaN;
      if (Number.isFinite(n) && validWaist(n)) values[id] = String(n); else uncertain.push(id); continue;
    }
    if (symptoms.some(s => s.id === id)) { values[id] = v === 'Yes' || v === 'No' ? v : 'Needs Confirmation'; continue; }
    const opts = enumFields[id]; if (opts) { const hit = opts.find(o => o.toLowerCase() === v.toLowerCase()); if (hit) values[id] = hit; else uncertain.push(id); continue; }
    values[id] = id === 'phone' ? normalisePhone(v) : v;
  }
  return { values, uncertain, notes: [] };
}
export function applyExtraction(rec: CbacRecord, ex: Extraction, transcript: string): CbacRecord {
  const values = { ...rec.values, ...ex.values }; let flags = rec.flags.filter(k => !(k in ex.values));
  for (const k of ex.uncertain) { if (symptoms.some(s => s.id === k)) values[k] = 'Needs Confirmation'; else if (!flags.includes(k)) flags = [...flags, k]; }
  return { ...rec, values, flags, transcripts: [...rec.transcripts, transcript], updated: new Date().toISOString() };
}
export const setValue = (rec: CbacRecord, k: string, v: string): CbacRecord => ({ ...rec, values: { ...rec.values, [k]: v }, flags: rec.flags.filter(x => x !== k), updated: new Date().toISOString() });
export const aiFieldList = () => [
  'name: beneficiary name', 'age: number in years', 'sex: Female, Male or Other', 'phone: digits only',
  'insurance: exactly one of Government Scheme (government/public health insurance), Private Scheme (private health insurance), No Scheme (explicitly no insurance) or Not Sure (does not know)',
  'scheme: the scheme name ONLY if it is spoken; omit when not mentioned and never invent one',
  'tobacco: exactly one of Never, Past (quit or former use), Sometimes (sometimes/occasionally) or Daily; "not daily, but sometimes" is Sometimes',
  'alcohol: exactly Yes if alcohol is consumed daily, No if explicitly not daily or not at all',
  'waist: manually measured waist circumference in centimetres, number only (e.g. 86); include ONLY when a measurement is explicitly stated, never estimate or derive it from any other information',
  'activity: exactly Yes if the beneficiary does at least 150 minutes of physical activity per week, No if less than 150; if an exact weekly or daily amount is spoken classify it against 150 per week; output Yes or No only, never a number',
  'history: exactly Yes if parents or siblings have high BP, diabetes or heart disease; No only if family history is explicitly absent',
  ...symptoms.map(s => `${s.id}: ${s.label} — Yes or No${s.id === 'cough' ? ' (Yes only if duration over two weeks is stated, otherwise UNCERTAIN)' : ''}`),
].join('\n');
