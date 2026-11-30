import { applyExtraction, demoExtract, fromAi, issues, mergeExtractions, newRecord, riskScore, activityMeets, validWaist } from './asha';

// Fictional narration used for the regression suite.
const LAKSHMI = 'Beneficiary Lakshmi, 45 years, female, phone 9876543210. She has government health insurance but the scheme name is not mentioned. Tobacco not daily, but sometimes. No daily alcohol. Waist circumference is 86 centimetres. Physical activity is less than 150 minutes per week. Her mother has diabetes.';
const v = (s: string) => demoExtract(s).values;

describe('Lakshmi regression narration', () => {
  const ex = demoExtract(LAKSHMI);
  it('extracts every Part A and insurance answer', () => {
    expect(ex.values['insurance']).toBe('Government Scheme');
    expect(ex.values['tobacco']).toBe('Sometimes');
    expect(ex.values['alcohol']).toBe('No');
    expect(ex.values['waist']).toBe('86');
    expect(ex.values['activity']).toBe('No');
    expect(ex.values['history']).toBe('Yes');
    expect(ex.values['name']).toBe('Lakshmi');
    expect(ex.values['age']).toBe('45');
    expect(ex.values['sex']).toBe('Female');
    expect(ex.values['phone']).toBe('9876543210');
  });
  it('does not invent a scheme name and asks for it as optional', () => {
    expect(ex.values['scheme']).toBeUndefined();
    expect(issues({ values: ex.values, flags: [] }).some(i => i.key === 'scheme' && !i.blocking)).toBe(true); // scheme name is optional: asked, but does not block saving
  });
  it('scores Part A as 6/11', () => {
    const r = riskScore(ex.values);
    expect(r.score).toBe(6);
    expect(r.max).toBe(11);
    expect(r.complete).toBe(true);
    expect(r.factors).toEqual({ age: 1, tobacco: 1, alcohol: 0, waist: 1, activity: 1, history: 2 });
  });
  it('survives applyExtraction without flags', () => {
    const rec = applyExtraction(newRecord(), ex, LAKSHMI);
    expect(rec.flags).toEqual([]);
    expect(riskScore(rec.values).score).toBe(6);
  });
});

describe('A. insurance', () => {
  it('maps each statement', () => {
    expect(v('She has government health insurance.')).toMatchObject({ insurance: 'Government Scheme' });
    expect(v('Government health insurance, scheme name not mentioned.')['insurance']).toBe('Government Scheme');
    expect(v('She has private health insurance.')['insurance']).toBe('Private Scheme');
    expect(v('She has no health insurance.')['insurance']).toBe('No Scheme');
    expect(v('Does not have any insurance scheme.')['insurance']).toBe('No Scheme');
    expect(v('She is not sure about insurance.')['insurance']).toBe('Not Sure');
  });
  it('never turns an explicit government statement into No Scheme and never stores "not mentioned" as a name', () => {
    const x = demoExtract('Government insurance. Scheme name is not mentioned.');
    expect(x.values['insurance']).toBe('Government Scheme');
    expect(x.values['scheme']).toBeUndefined();
  });
  it('keeps a named scheme and leaves unmentioned insurance blank', () => {
    expect(v('Government scheme Ayushman Bharat.')['scheme']).toBe('Ayushman Bharat');
    expect(v('Beneficiary Meena, 50 years.')['insurance']).toBeUndefined();
  });
});

describe('B. tobacco', () => {
  it('maps frequency words', () => {
    expect(v('Never uses tobacco.')['tobacco']).toBe('Never');
    expect(v('She does not smoke.')['tobacco']).toBe('Never');
    expect(v('Used to chew tobacco, quit two years ago.')['tobacco']).toBe('Past');
    expect(v('Tobacco sometimes.')['tobacco']).toBe('Sometimes');
    expect(v('Uses tobacco occasionally.')['tobacco']).toBe('Sometimes');
    expect(v('Chews tobacco daily.')['tobacco']).toBe('Daily');
  });
  it('reads "not daily, but sometimes" as Sometimes, never Never', () => {
    expect(v('Tobacco not daily, but sometimes.')['tobacco']).toBe('Sometimes');
    expect(v('She does not use tobacco daily but occasionally does')['tobacco']).toBe('Sometimes');
  });
  it('flags "not daily" alone instead of guessing', () => {
    const x = demoExtract('Tobacco not daily.');
    expect(x.values['tobacco']).toBeUndefined();
    expect(x.uncertain).toContain('tobacco');
  });
  it('does not leak frequency words from another topic', () => {
    expect(v('No tobacco, drinks alcohol sometimes.')['tobacco']).toBe('Never');
  });
});

describe('alcohol', () => {
  it('handles daily and not daily', () => {
    expect(v('No daily alcohol.')['alcohol']).toBe('No');
    expect(v('Drinks alcohol daily.')['alcohol']).toBe('Yes');
    expect(v('She does not drink alcohol.')['alcohol']).toBe('No');
    expect(v('Alcohol only sometimes.')['alcohol']).toBe('No');
  });
});

describe('C. waist', () => {
  it('accepts explicit manually measured values', () => {
    expect(v('Waist circumference is 86 centimetres.')['waist']).toBe('86');
    expect(v('Measured waist 86 cm.')['waist']).toBe('86');
    expect(v('Waist measurement 86.')['waist']).toBe('86');
    expect(v('Waist 86.5 cm.')['waist']).toBe('86.5');
  });
  it('rejects invalid measurements through validWaist()', () => {
    expect(validWaist(39)).toBe(false);
    expect(validWaist(201)).toBe(false);
    for (const s of ['Waist is 20 cm.', 'Waist circumference 250 cm.', 'Waist 8 cm.']) {
      const x = demoExtract(s);
      expect(x.values['waist']).toBeUndefined();
      expect(x.uncertain).toContain('waist');
    }
  });
  it('does not accept estimates, inches or conflicts', () => {
    expect(demoExtract('Waist is about 86 cm.').uncertain).toContain('waist');
    expect(demoExtract('Waist 34 inches.').uncertain).toContain('waist');
    expect(demoExtract('Waist 86 cm, later waist 90 cm.').uncertain).toContain('waist');
    expect(demoExtract('Waist 86 cm, later waist 90 cm.').values['waist']).toBeUndefined();
  });
  it('never infers waist from other health information', () => {
    const x = demoExtract('Weight 70 kg, height 160 cm, BMI 27, age 45 years, female.');
    expect(x.values['waist']).toBeUndefined();
    expect(x.uncertain).not.toContain('waist');
  });
  it('asks for a measurement when waist is mentioned without one', () => {
    const x = demoExtract('Waist not measured yet.');
    expect(x.values['waist']).toBeUndefined();
    expect(x.notes.join(' ')).toMatch(/waist/i);
  });
});

describe('D. physical activity threshold', () => {
  it('recognises threshold wording without storing a number', () => {
    expect(v('Physical activity is less than 150 minutes per week.')['activity']).toBe('No');
    expect(v('Below 150 minutes of exercise per week.')['activity']).toBe('No');
    expect(v('Physical activity at least 150 minutes per week.')['activity']).toBe('Yes');
    expect(v('Exercises 150 minutes or more per week.')['activity']).toBe('Yes');
    expect(v('Does not do 150 minutes of exercise a week.')['activity']).toBe('No');
  });
  it('classifies exact weekly and daily numbers against 150', () => {
    expect(v('Walks 200 minutes per week.')['activity']).toBe('Yes');
    expect(v('Walks 90 minutes per week.')['activity']).toBe('No');
    expect(v('Walks 30 minutes every day.')['activity']).toBe('Yes');
    expect(v('Walks 20 minutes daily.')['activity']).toBe('No');
    expect(v('Walks 30 minutes, 5 days a week.')['activity']).toBe('Yes');
    expect(v('Walks 2 hours per week.')['activity']).toBe('No');
  });
  it('never stores a fabricated number', () => {
    for (const s of ['Physical activity is less than 150 minutes per week.', 'Walks 90 minutes per week.']) expect(['Yes', 'No']).toContain(v(s)['activity']);
  });
  it('leaves ambiguous amounts for confirmation', () => {
    expect(demoExtract('Walks about 150 minutes per week.').uncertain).toContain('activity');
    expect(demoExtract('Walks 100 minutes.').uncertain).toContain('activity');
    expect(demoExtract('Walks more than 100 minutes per week.').uncertain).toContain('activity');
  });
  it('scores Yes as 0 and No as 1, and still reads legacy minutes', () => {
    expect(riskScore({ activity: 'Yes' }).factors['activity']).toBe(0);
    expect(riskScore({ activity: 'No' }).factors['activity']).toBe(1);
    expect(riskScore({}).factors['activity']).toBeNull();
    expect(riskScore({ activity: '120' }).factors['activity']).toBe(1);
    expect(riskScore({ activity: '300' }).factors['activity']).toBe(0);
    expect(activityMeets('maybe')).toBeNull();
  });
  it('issues() asks the threshold question', () => {
    const q = issues({ values: {}, flags: [] }).find(i => i.key === 'activity');
    expect(q?.question).toBe('Does the beneficiary perform at least 150 minutes of physical activity per week?');
    expect(issues({ values: { activity: 'Yes' }, flags: [] }).some(i => i.key === 'activity')).toBe(false);
  });
});

describe('E. family history', () => {
  it('detects positive history', () => {
    expect(v('Family history of diabetes is present.')['history']).toBe('Yes');
    expect(v('Family history of high BP.')['history']).toBe('Yes');
    expect(v('Her father has heart disease.')['history']).toBe('Yes');
    expect(v('Mother has high blood pressure.')['history']).toBe('Yes');
  });
  it('detects explicitly absent history', () => {
    expect(v('No family history of diabetes, BP or heart disease.')['history']).toBe('No');
    expect(v('Family history is absent.')['history']).toBe('No');
    expect(v('Her parents do not have diabetes.')['history']).toBe('No');
  });
  it('never defaults an unmentioned history to No', () => {
    const x = demoExtract('Beneficiary Sita, 52 years, female. Tobacco never.');
    expect(x.values['history']).toBeUndefined();
    expect(riskScore(x.values).factors['history']).toBeNull();
  });
});

describe('missing values', () => {
  it('extracts nothing for an empty-ish narration and scores nothing', () => {
    const x = demoExtract('Beneficiary Ravi.');
    for (const k of ['insurance', 'tobacco', 'alcohol', 'waist', 'activity', 'history']) expect(x.values[k]).toBeUndefined();
    const r = riskScore(x.values);
    expect(r.score).toBe(0);
    expect(r.complete).toBe(false);
  });
});

describe('F. merging AI and deterministic extraction', () => {
  const det = demoExtract(LAKSHMI);
  it('corrects explicit wording the AI got wrong and records a note', () => {
    const ai = fromAi([{ id: 'insurance', value: 'No Scheme' }, { id: 'tobacco', value: 'Never' }, { id: 'activity', value: 'Yes' }, { id: 'history', value: 'No' }]);
    const m = mergeExtractions(ai, det, LAKSHMI);
    expect(m.values['insurance']).toBe('Government Scheme');
    expect(m.values['tobacco']).toBe('Sometimes');
    expect(m.values['activity']).toBe('No');
    expect(m.values['history']).toBe('Yes');
    expect(m.notes.join(' ')).toMatch(/corrected/);
  });
  it('keeps AI values the deterministic extractor says nothing about', () => {
    const text = `${LAKSHMI} She has shortness of breath.`; const m = mergeExtractions(fromAi([{ id: 'name', value: 'Lakshmi Devi' }, { id: 'breath', value: 'Yes' }]), demoExtract(text), text);
    expect(m.values['name']).toBe('Lakshmi Devi');
    expect(m.values['breath']).toBe('Yes');
  });
  it('preserves AI uncertainty as a clarification flag', () => {
    const m = mergeExtractions(fromAi([{ id: 'alcohol', value: 'UNCERTAIN' }, { id: 'phone', value: 'UNCERTAIN' }]), det, LAKSHMI);
    expect(m.uncertain).toContain('alcohol');
    expect(m.uncertain).toContain('phone');
    const rec = applyExtraction(newRecord(), m, LAKSHMI);
    expect(rec.flags).toContain('alcohol');
  });
  it('flags a field the deterministic extractor finds unclear instead of trusting the AI', () => {
    const text = 'Tobacco not daily.';
    const m = mergeExtractions(fromAi([{ id: 'tobacco', value: 'Never' }]), demoExtract(text), text);
    expect(m.uncertain).toContain('tobacco');
  });
  it('accepts an explicit AI waist but discards an unstated one', () => {
    expect(mergeExtractions(fromAi([{ id: 'waist', value: '86 cm' }]), det, LAKSHMI).values['waist']).toBe('86');
    const text = 'Beneficiary Sita, 52 years, female.';
    const m = mergeExtractions(fromAi([{ id: 'waist', value: '92' }]), demoExtract(text), text);
    expect(m.values['waist']).toBeUndefined();
    expect(m.notes.join(' ')).toMatch(/waist/i);
  });
  it('rejects invalid AI waist values and non-numeric activity', () => {
    const ai = fromAi([{ id: 'waist', value: '12' }, { id: 'activity', value: '120' }]);
    expect(ai.values['waist']).toBeUndefined();
    expect(ai.uncertain).toEqual(expect.arrayContaining(['waist', 'activity']));
  });
  it('flags an AI scheme name that is not in the narration', () => {
    const m = mergeExtractions(fromAi([{ id: 'scheme', value: 'Ayushman Bharat' }]), det, LAKSHMI);
    expect(m.uncertain).toContain('scheme');
  });
  it('still lets the AI fill a Kannada narration the rules cannot read', () => {
    const text = 'ಲಕ್ಷ್ಮಿ';
    const m = mergeExtractions(fromAi([{ id: 'tobacco', value: 'Daily' }]), demoExtract(text), text);
    expect(m.values['tobacco']).toBe('Daily');
    expect(m.uncertain).not.toContain('tobacco');
  });
});
