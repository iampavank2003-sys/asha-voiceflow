import { createFileRoute, Link } from '@tanstack/react-router';
import { useState, type ReactNode } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { AlertTriangle, ArrowLeft, Check, ClipboardList, Eye, Save, ShieldCheck, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { AshaShell } from '@/components/asha-shell';
import { VoiceInput } from '@/components/voice-input';
import { useAsha } from '@/components/asha-provider';
import { activityAnswer, activityOptions, applicableSymptoms, applyExtraction, canSave, demoExtract, fromAi, insuranceOptions, issues, labels, makeRecordId, mergeExtractions, newRecord, riskScore, setValue, sexOptions, symptomStates, symptomValue, tobaccoOptions, yesNo, type CbacRecord, type Extraction } from '@/lib/asha';
import { extractText } from '@/lib/extraction.functions';
import { START_COMMAND, stripWake } from '@/lib/voice-commands';

export const Route = createFileRoute('/cbac')({ head: () => ({ meta: [{ title: 'CBAC Assessment — ASHA VoiceFlow' }, { name: 'description', content: 'Voice-first CBAC assessment: beneficiary details, insurance, existing symptoms and Part A risk score.' }, { property: 'og:title', content: 'CBAC Assessment — ASHA VoiceFlow' }, { property: 'og:description', content: 'Voice-first CBAC assessment with review before saving.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' }] }), component: Cbac });

type SaveResult = { record: CbacRecord; cloud: "skipped" | "saved" | "failed"; error?: string | undefined };

function Cbac() {
  const { store, update, persist, cloudSave, userId, notify, text } = useAsha();
  const [view, setView] = useState<'form' | 'summary'>('form');
  const [busy, setBusy] = useState(false);
  const [notes, setNotes] = useState<string[]>([]);
  const [saved, setSaved] = useState<SaveResult | null>(null);
  const [viewing, setViewing] = useState<CbacRecord | null>(null);
  const [saveError, setSaveError] = useState('');
  const extract = useServerFn(extractText);
  const draft = store.draft;
  const edit = (k: string, v: string) => update(s => s.draft ? { ...s, draft: setValue(s.draft, k, v) } : s);
  const confirmFlag = (k: string) => update(s => s.draft ? { ...s, draft: { ...s.draft, flags: s.draft.flags.filter(x => x !== k) } } : s);
  const start = () => { setSaved(null); setViewing(null); setView('form'); update(s => ({ ...s, draft: s.draft ?? newRecord() })); };

  const process = async (input: string) => {
    const rest = stripWake(input.replace(START_COMMAND, '')).trim();
    if (!draft && !START_COMMAND.test(input) && !rest) return;
    if (!draft) start();
    if (!rest) { notify('CBAC assessment started. Dictate the beneficiary details and answers.'); return; }
    setBusy(true);
    let ex: Extraction;
    try {
      if (userId) {
        const res = await extract({ data: { text: rest, kind: 'cbac' } });
        if (res.error) { notify(`${res.error} Local demonstration extraction was used instead.`); ex = demoExtract(rest); } else ex = mergeExtractions(fromAi(res.values), demoExtract(rest), rest); // explicit deterministic wording may correct the AI; uncertainty is kept
      } else ex = demoExtract(rest);
    } catch { notify('Live AI could not be reached. Local demonstration extraction was used instead.'); ex = demoExtract(rest); }
    setBusy(false);
    update(s => ({ ...s, draft: applyExtraction(s.draft ?? newRecord(), ex, rest) }));
    setNotes(ex.notes); setView('form');
    const n = Object.keys(ex.values).length;
    notify(n || ex.uncertain.length ? `Filled ${n} field${n === 1 ? '' : 's'}${ex.uncertain.length ? `; ${ex.uncertain.length} need confirmation` : ''}. Please review each answer.` : 'No answers were recognised. Try rephrasing, or enter them manually.');
  };

  const saveDraft = async () => { const r = await persist(store); notify(!r.local ? 'Draft could not be saved on this device.' : r.cloud === 'failed' ? `Draft kept on this device; Cloud save failed: ${r.error ?? 'unknown error'}` : r.cloud === 'saved' ? 'Draft saved to Cloud and this device.' : 'Draft saved on this device.'); };
  const discard = () => { if (window.confirm('Discard this unsaved CBAC draft?')) { update(s => ({ ...s, draft: null })); setView('form'); setNotes([]); } };
  const confirmSave = async () => {
    if (!draft || !canSave(draft)) return;
    setBusy(true); setSaveError('');
    const now = new Date(); const record: CbacRecord = { ...draft, status: 'saved', recordId: makeRecordId(now), savedAt: now.toISOString(), updated: now.toISOString() };
    const prev = store; const r = await persist({ ...store, draft: null, assessments: [record, ...store.assessments] });
    setBusy(false);
    if (!r.local && r.cloud !== 'saved') { update(() => prev); setSaveError('Saving failed: this device could not store the assessment and it was not saved to Cloud. Nothing was saved; your answers are still here. Please retry.'); return; }
    setSaved({ record, cloud: r.cloud, error: r.error }); setView('form'); setNotes([]);
  };

  return <AshaShell title={text('CBAC Assessment', 'ಸಿಬಿಎಸಿ ಮೌಲ್ಯಮಾಪನ')}>
    <div className="heading-row"><div><div className="eyebrow">COMMUNITY BASED ASSESSMENT CHECKLIST</div><h1 className="page-heading">{text('CBAC Assessment', 'ಸಿಬಿಎಸಿ ಮೌಲ್ಯಮಾಪನ')}</h1><p className="subheading">Beneficiary details → Health insurance → Existing symptoms → Part A → Summary → Confirm and save</p></div></div>

    {saved ? <SavedView result={saved} onRetry={async () => { const ok = await cloudSave(); if (ok) setSaved({ ...saved, cloud: 'saved', error: undefined }); }} onNew={start} />
    : viewing ? <div><Button variant="ghost" onClick={() => setViewing(null)}><ArrowLeft /> Back</Button><div className="panel"><h2>Saved assessment {viewing.recordId}</h2><p className="summary-line">Saved {viewing.savedAt ? new Date(viewing.savedAt).toLocaleString() : ''}</p><Summary rec={viewing} /></div></div>
    : !draft ? <>
      <VoiceInput title='Tap the mic button ("Tap to speak") and describe the beneficiary.' subtitle='"CBAC Start" ಎಂದು ಹೇಳಿ.' placeholder='Example: Lakshmi, 45 years old, female. Phone 9876543210. She has Ayushman Bharat government health insurance. Tobacco sometimes. No daily alcohol. Waist circumference is 86 centimeters. Physical activity is less than 150 minutes per week. Her mother has diabetes. She has had a cough for more than two weeks. Submit.' onProcess={process} busy={busy} />
      <div className="panel flex items-center justify-between gap-4"><div><h2 className="!mb-1">New CBAC assessment</h2><p className="subheading">Dictate naturally; you can correct every field before saving.</p></div><Button size="lg" onClick={start}><ClipboardList /> Start CBAC Assessment</Button></div>
      <SavedList records={store.assessments} onView={setViewing} />
    </>
    : view === 'summary' ? <div className="panel">
      <h2>Assessment summary</h2>
      <Summary rec={draft} />
      {saveError && <div role="alert" className="notice">{saveError}</div>}
      <div className="confirm-box">
        <p className="font-semibold">Are you sure you want to confirm and save this CBAC assessment?</p>
        {!canSave(draft) && <p className="summary-line">Resolve the required items under Review status before saving.</p>}
        <div className="actions"><Button variant="outline" onClick={() => setView('form')}><ArrowLeft /> Edit Information</Button><Button disabled={busy || !canSave(draft)} onClick={() => void confirmSave()}><Check /> {busy ? 'Saving…' : 'Confirm and Save Assessment'}</Button></div>
      </div>
    </div>
    : <>
      <VoiceInput title='Tap the mic button ("Tap to speak") and describe the beneficiary.' subtitle="ಮೌಲ್ಯಮಾಪನವನ್ನು ಹೇಳಿ" placeholder='Example: Lakshmi, 45 years old, female. Phone 9876543210. She has Ayushman Bharat government health insurance. Tobacco sometimes. No daily alcohol. Waist circumference is 86 centimeters. Physical activity is less than 150 minutes per week. Her mother has diabetes. She has had a cough for more than two weeks. Submit.' onProcess={process} busy={busy} />
      {notes.map(n => <div key={n} className="notice">{n}</div>)}
      <Attention rec={draft} />
      <Form rec={draft} edit={edit} confirmFlag={confirmFlag} />
      <div className="actions"><Button variant="ghost" onClick={discard}><Trash2 /> Discard draft</Button><Button variant="outline" onClick={() => void saveDraft()}><Save /> Save draft</Button><Button onClick={() => { setSaveError(''); setView('summary'); }}>Review summary <Eye /></Button></div>
    </>}
  </AshaShell>;
}

function Attention({ rec }: { rec: CbacRecord }) {
  const list = issues(rec).filter(i => i.blocking);
  if (!list.length) return <div className="notice success flex gap-2"><ShieldCheck size={16} /> All required answers are captured. Review the summary next.</div>;
  return <div className="panel attention" aria-label="Questions to clarify"><h2 className="flex items-center gap-2"><AlertTriangle size={18} /> Still needed ({list.length})</h2><ul>{list.map((i, n) => <li key={`${i.key}-${n}`}>{i.question}</li>)}</ul></div>;
}

function Field({ id, rec, children, confirmFlag }: { id: string; rec: CbacRecord; children: ReactNode; confirmFlag: (k: string) => void }) {
  const flagged = rec.flags.includes(id); const has = Boolean(rec.values[id]);
  return <div className={flagged ? 'field flagged' : 'field'}><div className="flex items-center justify-between gap-2"><label htmlFor={`f-${id}`}>{labels[id]}</label>{flagged && <span className="flex items-center gap-2"><span className="badge warning">Needs confirmation</span>{has && <Button size="sm" variant="outline" onClick={() => confirmFlag(id)}>Confirm</Button>}</span>}</div>{children}</div>;
}
function Select({ id, rec, options, edit, value }: { id: string; rec: CbacRecord; options: string[]; edit: (k: string, v: string) => void; value?: string | undefined }) {
  return <select id={`f-${id}`} value={value ?? rec.values[id] ?? ''} onChange={e => edit(id, e.target.value)}><option value="">Not answered</option>{options.map(o => <option key={o}>{o}</option>)}</select>;
}

function Form({ rec, edit, confirmFlag }: { rec: CbacRecord; edit: (k: string, v: string) => void; confirmFlag: (k: string) => void }) {
  const v = rec.values; const { text } = useAsha(); const risk = riskScore(v);
  const input = (id: string, mode: 'text' | 'numeric' | 'tel' = 'text') => <input id={`f-${id}`} inputMode={mode} value={v[id] ?? ''} onChange={e => edit(id, e.target.value)} />;
  return <>
    <section className="panel"><h2>1. {text('Beneficiary details', 'ಫಲಾನುಭವಿ ವಿವರಗಳು')}</h2><div className="form-grid">
      <Field id="name" rec={rec} confirmFlag={confirmFlag}>{input('name')}</Field>
      <Field id="age" rec={rec} confirmFlag={confirmFlag}>{input('age', 'numeric')}</Field>
      <Field id="sex" rec={rec} confirmFlag={confirmFlag}><Select id="sex" rec={rec} options={sexOptions} edit={edit} /></Field>
      <Field id="phone" rec={rec} confirmFlag={confirmFlag}>{input('phone', 'tel')}</Field>
    </div></section>
    <section className="panel"><h2>2. {text('Health insurance', 'ಆರೋಗ್ಯ ವಿಮೆ')}</h2>
      <Field id="insurance" rec={rec} confirmFlag={confirmFlag}><div className="choice-group" role="radiogroup" aria-label="Health insurance">{insuranceOptions.map(o => <label key={o} className="choice"><input type="radio" name="insurance" checked={v['insurance'] === o} onChange={() => edit('insurance', o)} />{o}</label>)}</div></Field>
      {(v['insurance'] === 'Private Scheme' || v['insurance'] === 'Government Scheme') && <div className="mt-4"><Field id="scheme" rec={rec} confirmFlag={confirmFlag}>{input('scheme')}</Field></div>}
    </section>
    <section className="panel"><h2>3. {text('Existing symptoms', 'ಈಗಿರುವ ಲಕ್ಷಣಗಳು')}</h2>
      <p className="summary-line">Unmentioned symptoms stay “Not Answered”; they are never assumed to be absent. No score is calculated here.{v['sex'] !== 'Female' && ' Women-specific symptoms appear when sex is Female.'}</p>
      {applicableSymptoms(v).map(s => { const st = symptomValue(v, s.id); return <div key={s.id} className="symptom-row"><div><div className="font-medium text-sm">{s.label}</div><div className="text-xs text-muted-foreground">{s.kn}</div></div><div className="choice-group" role="radiogroup" aria-label={s.label}>{symptomStates.map(o => <label key={o} className={`choice ${st === o ? 'picked' : ''}`}><input type="radio" name={`sym-${s.id}`} checked={st === o} onChange={() => edit(s.id, o)} />{o}</label>)}</div></div>; })}
    </section>
    <section className="panel"><h2>4. {text('CBAC Part A — risk assessment', 'ಸಿಬಿಎಸಿ ಭಾಗ ಎ — ಅಪಾಯ ಮೌಲ್ಯಮಾಪನ')}</h2><div className="interview-layout"><div className="form-grid">
      <Field id="tobacco" rec={rec} confirmFlag={confirmFlag}><Select id="tobacco" rec={rec} options={tobaccoOptions} edit={edit} /></Field>
      <Field id="alcohol" rec={rec} confirmFlag={confirmFlag}><Select id="alcohol" rec={rec} options={yesNo} edit={edit} /></Field>
      <Field id="waist" rec={rec} confirmFlag={confirmFlag}>{input('waist', 'numeric')}<small className="text-xs text-muted-foreground">Manual tape measurement (40–200 cm). Taken from narration only when explicitly stated; never estimated.</small></Field>
      <Field id="activity" rec={rec} confirmFlag={confirmFlag}><Select id="activity" rec={rec} options={activityOptions} edit={edit} value={activityAnswer(v['activity'])} /><small className="text-xs text-muted-foreground">Yes (150 min/week or more) = 0 points. No (less than 150) = 1 point.</small></Field>
      <Field id="history" rec={rec} confirmFlag={confirmFlag}><Select id="history" rec={rec} options={yesNo} edit={edit} /></Field>
    </div><ScoreBox risk={risk} /></div></section>
  </>;
}

const factorLabel: Record<string, string> = { age: 'Age', tobacco: 'Tobacco', alcohol: 'Daily alcohol', waist: 'Waist', activity: 'Physical activity', history: 'Family history' };
function ScoreBox({ risk }: { risk: ReturnType<typeof riskScore> }) {
  return <aside className="summary-side" aria-label="Part A score"><h3>Part A score</h3><div className="score" data-testid="part-a-score">{risk.score}<small> / {risk.max}</small></div>{!risk.complete && <span className="badge warning">Incomplete — unanswered factors not scored</span>}{Object.entries(risk.factors).map(([k, n]) => <div key={k} className="summary-line flex justify-between"><span>{factorLabel[k]}</span><span>{n === null ? '—' : n}</span></div>)}<p className="summary-line">Prototype scoring pending validation against official CBAC guidance. Not a diagnosis.</p></aside>;
}

function Row({ k, v }: { k: string; v: ReactNode }) { return <div className="summary-row"><span>{k}</span><span>{v || <em className="text-muted-foreground">Not answered</em>}</span></div>; }
function Summary({ rec }: { rec: CbacRecord }) {
  const v = rec.values; const risk = riskScore(v); const list = issues(rec); const syms = applicableSymptoms(v);
  const by = (st: string) => syms.filter(s => symptomValue(v, s.id) === st).map(s => s.label);
  return <div className="summary-grid">
    <div><h3>Beneficiary details</h3><Row k="Name" v={v['name']} /><Row k="Age" v={v['age']} /><Row k="Sex" v={v['sex']} /><Row k="Phone number" v={v['phone']} /></div>
    <div><h3>Health insurance</h3><Row k="Scheme status" v={v['insurance']} />{(v['insurance'] === 'Private Scheme' || v['insurance'] === 'Government Scheme') && <Row k="Scheme name" v={v['scheme']} />}</div>
    <div><h3>Existing symptoms</h3><Row k="Reported (Yes)" v={by('Yes').join(', ') || 'None reported'} /><Row k="Confirmed No" v={by('No').join(', ') || '—'} /><Row k="Needs confirmation" v={by('Needs Confirmation').join(', ') || '—'} /><Row k="Not answered" v={by('Not Answered').join(', ') || '—'} /></div>
    <div><h3>CBAC Part A</h3><Row k={`Age (${v['age'] || '—'})`} v={String(risk.factors['age'] ?? '—')} /><Row k={`Tobacco (${v['tobacco'] || '—'})`} v={String(risk.factors['tobacco'] ?? '—')} /><Row k={`Daily alcohol (${v['alcohol'] || '—'})`} v={String(risk.factors['alcohol'] ?? '—')} /><Row k={`Waist (${v['waist'] ? `${v['waist']} cm` : '—'})`} v={String(risk.factors['waist'] ?? '—')} /><Row k={`Activity ≥150 min/week (${activityAnswer(v['activity']) || '—'})`} v={String(risk.factors['activity'] ?? '—')} /><Row k={`Family history (${v['history'] || '—'})`} v={String(risk.factors['history'] ?? '—')} /><div className="summary-row font-semibold"><span>Total</span><span data-testid="summary-total">{risk.score} / 11{risk.complete ? '' : ' (incomplete)'}</span></div><p className="summary-line">Prototype scoring pending validation against official CBAC guidance.</p></div>
    {rec.status === 'draft' && <div className="col-span-full"><h3>Review status</h3>{list.length ? <ul className="review-list">{list.map((i, n) => <li key={`${i.key}-${n}`} className={i.blocking ? 'blocking' : ''}>{i.blocking ? 'Required: ' : 'Note: '}{i.question}</li>)}</ul> : <p className="summary-line">No missing or uncertain answers.</p>}</div>}
  </div>;
}

function SavedView({ result, onRetry, onNew }: { result: SaveResult; onRetry: () => void; onNew: () => void }) {
  const ok = result.cloud !== 'failed';
  return <div className="panel">
    {ok ? <div role="status" className="notice success text-base font-semibold flex items-center gap-2"><Check /> CBAC Assessment Successfully Saved.</div>
      : <div role="alert" className="notice"><strong>Saved on this device only.</strong> Cloud save failed{result.error ? `: ${result.error}` : ''}. <Button size="sm" variant="outline" onClick={onRetry}>Retry Cloud save</Button></div>}
    <p className="text-sm">Assessment record ID: <strong data-testid="record-id">{result.record.recordId}</strong></p>
    <p className="summary-line">{result.cloud === 'saved' ? 'Saved privately to Cloud and on this device.' : result.cloud === 'skipped' ? 'Saved on this device (demo workspace). Sign in to also save privately to Cloud.' : 'Kept on this device until Cloud save succeeds.'}</p>
    <Summary rec={result.record} />
    <div className="actions"><Button asChild variant="outline"><Link to="/">Back to home</Link></Button><Button onClick={onNew}>Start new assessment</Button></div>
  </div>;
}

function SavedList({ records, onView }: { records: CbacRecord[]; onView: (r: CbacRecord) => void }) {
  return <section><div className="section-heading"><h2>Saved assessments</h2><small>{records.length} saved</small></div>
    {records.length ? <div className="table-wrap"><table className="data-table"><thead><tr><th>Record ID</th><th>Beneficiary</th><th>Age / Sex</th><th>Part A</th><th>Saved</th><th /></tr></thead><tbody>{records.map(r => <tr key={r.id}><td>{r.recordId}</td><td>{r.values['name']}</td><td>{r.values['age']} · {r.values['sex']}</td><td>{riskScore(r.values).score} / 11</td><td>{r.savedAt ? new Date(r.savedAt).toLocaleDateString() : ''}</td><td><Button size="sm" variant="ghost" onClick={() => onView(r)}><Eye /> View</Button></td></tr>)}</tbody></table></div> : <div className="empty">No saved assessments yet.</div>}
  </section>;
}
