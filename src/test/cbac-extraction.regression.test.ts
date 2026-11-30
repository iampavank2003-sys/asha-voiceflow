import { applyExtraction, demoExtract, fromAi, issues, mergeExtractions, newRecord, riskScore, symptomValue, symptoms } from '../lib/asha';

const LAKSHMI = 'Beneficiary Lakshmi, 45 years, female, phone 9876543210. She has government health insurance but the scheme name is not mentioned. Tobacco not daily, but sometimes. No daily alcohol. Waist circumference is 86 centimetres. Physical activity is less than 150 minutes per week. Her mother has diabetes.';
const sym = (text: string, id: string) => symptomValue(demoExtract(text).values, id);
// Mimics the signed-in path in cbac.tsx: AI result -> fromAi -> merge with the deterministic extractor -> applyExtraction.
const live = (text: string, ai: { id: string; value: string }[]) => applyExtraction(newRecord(), mergeExtractions(fromAi(ai), demoExtract(text), text), text);

describe('cough duration', () => {
  it('more than two weeks, three weeks or longer is Yes', () => {
    expect(sym('She has had a cough for more than two weeks.', 'cough')).toBe('Yes');
    expect(sym('Cough for three weeks.', 'cough')).toBe('Yes');
    expect(sym('Cough for a month.', 'cough')).toBe('Yes');
    expect(sym('Cough lasting more than 14 days.', 'cough')).toBe('Yes');
  });
  it('exactly two weeks or one week is No when the duration is stated', () => {
    expect(sym('Cough for two weeks.', 'cough')).toBe('No');
    expect(sym('Cough lasting exactly 2 weeks.', 'cough')).toBe('No');
    expect(sym('Cough for one week.', 'cough')).toBe('No');
    expect(sym('Cough for 10 days.', 'cough')).toBe('No');
  });
  it('mentioned without a clear duration is Needs Confirmation, never No', () => {
    expect(sym('She has a cough.', 'cough')).toBe('Needs Confirmation');
    expect(sym('Persistent cough for many weeks.', 'cough')).toBe('Needs Confirmation');
    expect(sym('Cough for more than a week.', 'cough')).toBe('Needs Confirmation');
    expect(sym('Cough for about two weeks.', 'cough')).toBe('Needs Confirmation');
  });
  it('not mentioned is Not Answered', () => {
    expect(sym('Beneficiary Meena, 50 years, female.', 'cough')).toBe('Not Answered');
  });
  it('an explicit denial is No', () => {
    expect(sym('No cough.', 'cough')).toBe('No');
    expect(sym('She does not have a cough.', 'cough')).toBe('No');
    expect(sym('Cough no.', 'cough')).toBe('No');
  });
});

describe('symptom answers are never assumed', () => {
  it('explicit Yes / explicit No / ambiguous / unmentioned', () => {
    const v = demoExtract('She has night sweats. No shortness of breath. Maybe some skin problems.').values;
    expect(symptomValue(v, 'sweats')).toBe('Yes');
    expect(symptomValue(v, 'breath')).toBe('No');
    expect(symptomValue(v, 'skin')).toBe('Needs Confirmation');
    for (const id of ['tb', 'vision', 'temperature', 'holding', 'sputum', 'weight']) expect(symptomValue(v, id)).toBe('Not Answered');
  });
  it('the Lakshmi narration leaves every symptom Not Answered', () => {
    const v = demoExtract(LAKSHMI).values;
    for (const s of symptoms) expect(symptomValue(v, s.id)).toBe('Not Answered');
  });
  it('a broad negation elsewhere does not turn a positive symptom into No', () => {
    expect(sym('No tobacco and cough for three weeks.', 'cough')).toBe('Yes');
    expect(sym('No tobacco, no alcohol. She has had a cough for more than two weeks.', 'cough')).toBe('Yes');
    expect(sym('She does not smoke and has night sweats.', 'sweats')).toBe('Yes');
    expect(sym('No diabetes, but she has night sweats.', 'sweats')).toBe('Yes');
  });
  it('a negation that does apply still gives No, including lists', () => {
    expect(sym('No cough or night sweats.', 'sweats')).toBe('No');
    expect(sym('No cough and no night sweats.', 'sweats')).toBe('No');
  });
  it('a symptom after an earlier negation with no clear verb is flagged, not guessed', () => {
    expect(sym('No cough, fever or night sweats.', 'sweats')).toBe('Needs Confirmation');
  });
});

describe('AI merge reconciles symptoms', () => {
  const text = 'She has had a cough for more than two weeks.';
  it('deterministic Yes overrides an incorrect AI No', () => {
    const rec = live(text, [{ id: 'cough', value: 'No' }]);
    expect(symptomValue(rec.values, 'cough')).toBe('Yes');
  });
  it('deterministic Yes overrides an incorrect AI No even with unrelated negations in the narration', () => {
    const t = 'No tobacco and no alcohol, she has had a cough for more than two weeks.';
    expect(symptomValue(live(t, [{ id: 'cough', value: 'No' }]).values, 'cough')).toBe('Yes');
  });
  it('deterministic No overrides an incorrect AI Yes (exactly two weeks)', () => {
    expect(symptomValue(live('Cough for two weeks.', [{ id: 'cough', value: 'Yes' }]).values, 'cough')).toBe('No');
  });
  it('a cough without duration is Needs Confirmation even if the AI said Yes', () => {
    expect(symptomValue(live('She has a cough.', [{ id: 'cough', value: 'Yes' }]).values, 'cough')).toBe('Needs Confirmation');
  });
  it('AI uncertainty is preserved', () => {
    expect(symptomValue(live(text, [{ id: 'cough', value: 'UNCERTAIN' }]).values, 'cough')).toBe('Needs Confirmation');
  });
  it('an AI No for a symptom that is never mentioned stays Not Answered', () => {
    const rec = live('Beneficiary Meena, 50 years, female.', [{ id: 'tb', value: 'No' }]);
    expect(symptomValue(rec.values, 'tb')).toBe('Not Answered');
  });
  it('an AI Yes for a symptom that is never mentioned needs confirmation', () => {
    expect(symptomValue(live('Beneficiary Meena, 50 years, female.', [{ id: 'breath', value: 'Yes' }]).values, 'breath')).toBe('Needs Confirmation');
  });
  it('Lakshmi narration: cough stays Not Answered even if the AI invents No', () => {
    const rec = live(LAKSHMI, [{ id: 'cough', value: 'No' }, { id: 'cough', value: 'UNCERTAIN' }]);
    expect(symptomValue(rec.values, 'cough')).toBe('Not Answered');
  });
  it('AI-only symptom answers about mentioned symptoms are kept', () => {
    expect(symptomValue(live('She has night sweats.', [{ id: 'sweats', value: 'Yes' }]).values, 'sweats')).toBe('Yes');
  });
  it('unmentioned symptoms stay Not Answered after merging', () => {
    const rec = live(LAKSHMI, []);
    expect(symptomValue(rec.values, 'cough')).toBe('Not Answered');
  });
});

describe('waist', () => {
  it('explicit measured values are extracted', () => {
    expect(demoExtract('Waist circumference is 86 centimetres.').values['waist']).toBe('86');
    expect(demoExtract('Measured waist 86 cm.').values['waist']).toBe('86');
  });
  it('spoken number words are extracted', () => {
    expect(demoExtract('Waist circumference is eighty six centimetres.').values['waist']).toBe('86');
    expect(demoExtract('Measured waist eighty-six cm.').values['waist']).toBe('86');
    expect(demoExtract('Waist measurement one hundred and two cm.').values['waist']).toBe('102');
  });
  it('not mentioned stays unanswered', () => {
    const x = demoExtract('Beneficiary Meena, 50 years, female.');
    expect(x.values['waist']).toBeUndefined();
    expect(x.uncertain).not.toContain('waist');
  });
  it('approximate or conflicting values request confirmation', () => {
    expect(demoExtract('Waist is about 86 cm.').uncertain).toContain('waist');
    expect(demoExtract('Waist 86 cm, later waist 90 cm.').uncertain).toContain('waist');
  });
  it('is captured end to end on the signed-in path, with or without a correct AI waist', () => {
    expect(live(LAKSHMI, []).values['waist']).toBe('86');
    expect(live(LAKSHMI, [{ id: 'waist', value: '86 cm' }]).values['waist']).toBe('86');
    expect(live(LAKSHMI, [{ id: 'waist', value: '92' }]).values['waist']).toBe('86');
  });
  it('an AI waist that is not in the narration is discarded', () => {
    const t = 'Beneficiary Meena, 50 years, female.';
    expect(live(t, [{ id: 'waist', value: '92' }]).values['waist']).toBeUndefined();
  });
});

describe('physical activity', () => {
  it('less than 150 minutes is No', () => {
    expect(demoExtract('Physical activity is less than 150 minutes per week.').values['activity']).toBe('No');
  });
  it('weekly equivalents are classified against 150', () => {
    expect(demoExtract('Walks 30 minutes every day.').values['activity']).toBe('Yes');
    expect(demoExtract('Walks twenty minutes daily.').values['activity']).toBe('No');
    expect(demoExtract('Walks one hundred fifty minutes per week.').values['activity']).toBe('Yes');
  });
  it('not mentioned stays unanswered', () => {
    const x = demoExtract('Beneficiary Meena, 50 years, female.');
    expect(x.values['activity']).toBeUndefined();
    expect(x.uncertain).not.toContain('activity');
    expect(riskScore(x.values).factors['activity']).toBeNull();
  });
  it('an ambiguous duration requests confirmation', () => {
    const x = demoExtract('Walks 100 minutes.');
    expect(x.values['activity']).toBeUndefined();
    expect(x.uncertain).toContain('activity');
  });
  it('a threshold answer is corrected over a wrong AI answer on the signed-in path', () => {
    expect(live(LAKSHMI, [{ id: 'activity', value: 'Yes' }]).values['activity']).toBe('No');
  });
});

describe('Lakshmi end to end', () => {
  const expected = { insurance: 'Government Scheme', tobacco: 'Sometimes', alcohol: 'No', waist: '86', activity: 'No', history: 'Yes' };
  it('unsigned path (demoExtract) scores 6/11', () => {
    const rec = applyExtraction(newRecord(), demoExtract(LAKSHMI), LAKSHMI);
    expect(rec.values).toMatchObject(expected);
    const r = riskScore(rec.values);
    expect(r.score).toBe(6); expect(r.max).toBe(11); expect(r.complete).toBe(true);
  });
  it('signed-in path scores 6/11 even when the AI gets several answers wrong', () => {
    const rec = live(LAKSHMI, [
      { id: 'insurance', value: 'No Scheme' }, { id: 'tobacco', value: 'Never' }, { id: 'alcohol', value: 'Yes' },
      { id: 'activity', value: 'Yes' }, { id: 'history', value: 'No' }, { id: 'waist', value: '70' },
    ]);
    expect(rec.values).toMatchObject(expected);
    expect(rec.flags).toEqual([]);
    expect(riskScore(rec.values).score).toBe(6);
  });
  it('still asks for the scheme name (optional) and never invents one', () => {
    const rec = live(LAKSHMI, [{ id: 'insurance', value: 'Government Scheme' }]);
    expect(rec.values['scheme']).toBeUndefined();
    expect(issues(rec).some(i => i.key === 'scheme' && !i.blocking)).toBe(true); // scheme name is optional: asked, but does not block saving
  });
});

describe('speech transcripts without punctuation', () => {
  const spoken = 'beneficiary Lakshmi 45 years female phone 9876543210 she has government health insurance but the scheme name is not mentioned tobacco not daily but sometimes no daily alcohol waist circumference is 86 centimeters physical activity is less than 150 minutes per week her mother has diabetes she has had a cough for more than two weeks no night sweats';
  it('fills every field from one long run of words', () => {
    const v = demoExtract(spoken).values;
    expect(v).toMatchObject({ name: 'Lakshmi', age: '45', sex: 'Female', phone: '9876543210', insurance: 'Government Scheme', tobacco: 'Sometimes', alcohol: 'No', waist: '86', activity: 'No', history: 'Yes', cough: 'Yes', sweats: 'No' });
    expect(riskScore(v).score).toBe(6);
  });
  it('joins phone numbers heard digit by digit or in groups', () => {
    expect(demoExtract('phone 9 8 7 6 5 4 3 2 1 0').values['phone']).toBe('9876543210');
    expect(demoExtract('phone 98765 43210').values['phone']).toBe('9876543210');
    expect(demoExtract('phone nine eight seven six five four three two one zero').values['phone']).toBe('9876543210');
  });
});
