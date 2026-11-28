// Simplified CBAC prototype: one continuous assessment record per beneficiary.
export type SymptomState = 'Yes' | 'No' | 'Not Answered' | 'Needs Confirmation';
export const symptomStates: SymptomState[] = ['Yes', 'No', 'Not Answered', 'Needs Confirmation'];
export const insuranceOptions = ['Private Scheme', 'Government Scheme', 'No Scheme', 'Not Sure'];
export const sexOptions = ['Female', 'Male', 'Other'];
export const tobaccoOptions = ['Never', 'Past', 'Sometimes', 'Daily'];
export const yesNo = ['Yes', 'No'];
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
  activity: 'Physical activity (minutes per week)', history: 'Family history of high BP, diabetes or heart disease (parents/siblings)',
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
export function riskScore(v: Record<string, string>) {
  const num = (k: string) => { const s = (v[k] ?? '').trim(); if (!s) return null; const n = Number(s); return Number.isFinite(n) ? n : null; };
  const age = num('age'); const waist = num('waist'); const activity = num('activity');
  const boundary = v['sex'] === 'Female' ? 80 : v['sex'] === 'Male' ? 90 : null;
  const factors: Record<string, number | null> = {
    age: age === null || age < 30 ? null : age >= 60 ? 3 : age >= 50 ? 2 : age >= 40 ? 1 : 0,
    tobacco: v['tobacco'] === 'Daily' ? 2 : v['tobacco'] === 'Past' || v['tobacco'] === 'Sometimes' ? 1 : v['tobacco'] === 'Never' ? 0 : null,
    alcohol: v['alcohol'] === 'Yes' ? 1 : v['alcohol'] === 'No' ? 0 : null,
    waist: waist === null || boundary === null || !validWaist(waist) ? null : waist > boundary + 10 ? 2 : waist > boundary ? 1 : 0,
    activity: activity === null || !validActivity(activity) ? null : activity < 150 ? 1 : 0,
    history: v['history'] === 'Yes' ? 2 : v['history'] === 'No' ? 0 : null,
  };
  const scored = Object.values(factors).filter((x): x is number => x !== null);
  return { factors, score: scored.reduce((a, b) => a + b, 0), complete: scored.length === 6, max: 11 };
}
export const validWaist = (n: number) => n >= 40 && n <= 200;
export const validActivity = (n: number) => n >= 0 && n <= 10080;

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
  if ((v['insurance'] === 'Private Scheme' || v['insurance'] === 'Government Scheme') && !has('scheme')) out.push({ key: 'scheme', question: 'What is the name of the insurance scheme?', blocking: true });
  need('tobacco', 'Does the beneficiary use tobacco: never, in the past, sometimes or daily?');
  need('alcohol', 'Does the beneficiary consume alcohol daily?');
  if (!has('waist')) out.push({ key: 'waist', question: 'Measure the waist with a tape and enter it in centimetres.', blocking: true });
  else if (!validWaist(Number(v['waist']))) out.push({ key: 'waist', question: `Waist "${v['waist']}" cm is outside 40–200 cm. Please re-measure.`, blocking: true });
  if (!has('activity')) out.push({ key: 'activity', question: 'How many minutes of physical activity does the beneficiary do per week?', blocking: true });
  else if (!validActivity(Number(v['activity']))) out.push({ key: 'activity', question: `Activity "${v['activity']}" minutes per week is not valid. Please correct it.`, blocking: true });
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
const NUMS: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };
function coughLongEnough(c: string): boolean | null {
  const m = c.match(/(\d+|one|two|three|four|five|six|seven|eight|nine|ten)\s*(weeks?|vaara|ವಾರ|months?|tingalu|ತಿಂಗಳು)/);
  if (!m) return null; const n = NUMS[m[1] ?? ''] ?? Number(m[1]); const unit = m[2] ?? '';
  if (/month|tingalu|ತಿಂಗಳು/.test(unit)) return true;
  if (n > 2) return true; if (n === 2 && /more than|over|above|longer than/.test(c)) return true; return null;
}
export function demoExtract(text: string): Extraction {
  const values: Record<string, string> = {}; const uncertain: string[] = []; const notes: string[] = [];
  const t = text.toLowerCase();
  const clauses = t.split(/[.;,\n]|\bbut\b|\band (?=she|he|they|does|do|is|has|have|her|his|reports|consumes|drinks|smokes|chews|walks|uses)/).map(s => s.trim()).filter(Boolean);
  // Beneficiary
  const nm = text.match(/(?:beneficiary(?:'s)?\s+(?:name|hesaru)(?:\s+is)?|beneficiary|\bname(?:\s+is)?|hesaru|ಹೆಸರು)\s*[:\-]?\s*([A-Za-z\u0C80-\u0CFF][A-Za-z\u0C80-\u0CFF.']*(?:\s+[A-Z][A-Za-z.']*)?)/i);
  if (nm?.[1]) { const stop = /^(age|female|male|phone|years?|vayassu|is|has|she|he)$/i; const parts = nm[1].split(/\s+/).filter(w => !stop.test(w)); if (parts.length) values['name'] = parts.join(' '); }
  const ag = t.match(/(?:\bage|vayassu|ವಯಸ್ಸು)\s*(?:is\s*)?[:\-]?\s*(\d{1,3})|(\d{1,3})\s*(?:years?|yrs|varsha|ವರ್ಷ)/);
  const age = ag?.[1] ?? ag?.[2]; if (age) values['age'] = age;
  const f = /\b(female|woman|lady|mahile|hennu)\b|ಮಹಿಳೆ|ಹೆಣ್ಣು/.test(t); const m = /\b(male|man|purusha|gandu)\b|ಪುರುಷ|ಗಂಡು/.test(t);
  if (f && m) uncertain.push('sex'); else if (f) values['sex'] = 'Female'; else if (m) values['sex'] = 'Male';
  const ph = t.match(/(?:phone|mobile|number|contact|ಫೋನ್|ಮೊಬೈಲ್)\D{0,15}?(\+?\d[\d\s-]{2,16}\d)/);
  if (ph?.[1]) values['phone'] = normalisePhone(ph[1]);
  // Insurance
  for (const c of clauses) {
    if (!/insurance|scheme|vime|ವಿಮೆ|yojane|ಯೋಜನೆ|ayushman|pm-?jay|arogya karnataka|yeshasvini/.test(c)) continue;
    if (/not sure|don't know|do not know|unsure|gottilla|ಗೊತ್ತಿಲ್ಲ/.test(c)) values['insurance'] = 'Not Sure';
    else if (NEG.test(c)) values['insurance'] = 'No Scheme';
    else if (/government|govt|sarkari|ಸರ್ಕಾರ|ayushman|pm-?jay|arogya karnataka/.test(c)) values['insurance'] = 'Government Scheme';
    else if (/private|khasagi|ಖಾಸಗಿ|yeshasvini/.test(c)) values['insurance'] = 'Private Scheme';
    else uncertain.push('insurance');
  }
  const known = text.match(/ayushman bharat(?: arogya karnataka)?|pm-?jay|arogya karnataka|yeshasvini|\besi\b|\bcghs\b/i);
  const named = text.match(/(?:scheme|card)\s+(?:name\s+(?:is\s+)?|called\s+|named\s+)([A-Za-z][A-Za-z ]{1,40}?)(?=[,.;]|$)/i);
  if (known) values['scheme'] = known[0].replace(/\b\w/g, x => x.toUpperCase()); else if (named?.[1]) values['scheme'] = named[1].trim();
  // Part A (waist is never extracted)
  for (const c of clauses) {
    if (/tobacco|smok|beedi|bidi|cigarette|gutka|gutkha|ತಂಬಾಕು|hogesoppu/.test(c)) {
      const daily = /daily|every day|pratidina|ಪ್ರತಿದಿನ/.test(c);
      if (/\bpast\b|previously|used to|quit|stopped|former/.test(c)) values['tobacco'] = 'Past';
      else if (NEG.test(c) && daily) uncertain.push('tobacco');
      else if (NEG.test(c)) values['tobacco'] = 'Never';
      else if (daily) values['tobacco'] = 'Daily';
      else if (/sometimes|occasionally|kelavomme|ಕೆಲವೊಮ್ಮೆ/.test(c)) values['tobacco'] = 'Sometimes';
      else uncertain.push('tobacco');
    }
    if (/alcohol|liquor|drink|madya|ಮದ್ಯ|sharaab/.test(c)) {
      if (NEG.test(c)) values['alcohol'] = 'No'; else if (/daily|every day|pratidina|ಪ್ರತಿದಿನ/.test(c)) values['alcohol'] = 'Yes'; else uncertain.push('alcohol');
    }
    const cond = /\bbp\b|blood pressure|hypertension|diabetes|sugar|heart|ಬಿಪಿ|ಮಧುಮೇಹ|ಹೃದಯ/.test(c);
    if (/family history|ಕುಟುಂಬ/.test(c) || (/\b(parents?|father|mother|brother|sister|siblings?)\b|appa|amma/.test(c) && cond)) {
      if (NEG.test(c)) values['history'] = 'No'; else if (cond) values['history'] = 'Yes'; else uncertain.push('history');
    }
    if (/walk|exercise|activity|yoga|physical|minutes|nimisha/.test(c)) {
      const mins = c.match(/(\d+)\s*(?:minutes|mins|nimisha|ನಿಮಿಷ)/);
      if (mins?.[1] && !/less than|more than|about|around/.test(c)) { const n = Number(mins[1]); if (/week|vaara|ವಾರ/.test(c)) values['activity'] = String(n); else if (/daily|every day|a day|per day|pratidina|ಪ್ರತಿದಿನ/.test(c)) values['activity'] = String(n * 7); else uncertain.push('activity'); }
      else uncertain.push('activity');
    }
    if (/waist|ಸೊಂಟ/.test(c)) notes.push('Waist was mentioned but is never taken from narration. Measure and enter it manually.');
    // Symptoms
    for (const s of symptoms) {
      if (!s.keys.test(c)) continue;
      if (NEG.test(c)) values[s.id] = 'No';
      else if (s.id === 'cough') { const ok = coughLongEnough(c); values[s.id] = ok ? 'Yes' : 'Needs Confirmation'; if (!ok) notes.push('Cough was mentioned without a duration of more than two weeks. Please confirm.'); }
      else values[s.id] = 'Yes';
    }
  }
  for (const k of uncertain) delete values[k];
  return { values, uncertain: [...new Set(uncertain)], notes: [...new Set(notes)] };
}

const enumFields: Record<string, string[]> = { sex: sexOptions, insurance: insuranceOptions, tobacco: tobaccoOptions, alcohol: yesNo, history: yesNo };
// Converts raw AI {id,value} pairs into a safe Extraction; unknown ids are dropped and invalid values become uncertain.
export function fromAi(list: { id: string; value: string }[]): Extraction {
  const values: Record<string, string> = {}; const uncertain: string[] = [];
  for (const { id, value } of list) {
    const v = value.trim(); if (!v || id === 'waist' || !(id in labels)) continue;
    if (/^uncertain$/i.test(v)) { uncertain.push(id); continue; }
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
  'name: beneficiary name', 'age: number in years', 'sex: Female, Male or Other', 'phone: digits only', 'insurance: Private Scheme, Government Scheme, No Scheme or Not Sure', 'scheme: scheme name if stated',
  'tobacco: Never, Past, Sometimes or Daily', 'alcohol: Yes only if alcohol is consumed daily, No if not daily', 'activity: total minutes per week as a number', 'history: Yes or No for high BP, diabetes or heart disease in parents or siblings',
  ...symptoms.map(s => `${s.id}: ${s.label} — Yes or No${s.id === 'cough' ? ' (Yes only if duration over two weeks is stated, otherwise UNCERTAIN)' : ''}`),
].join('\n');
