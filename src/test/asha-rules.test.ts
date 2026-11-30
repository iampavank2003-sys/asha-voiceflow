import { describe, expect, it } from 'vitest';
import { riskScore, demoExtract, validWaist, validPhone, issues, canSave, symptoms, symptomValue } from '../lib/asha';

// Rule tests for the simplified, CBAC-only prototype. They replace the earlier suite, which tested features that no longer exist
// (PHQ, households, registration schema) and imported names that src/lib/asha.ts no longer exports.
const base = { age: '60', sex: 'Female' };
describe('Prototype CBAC Part A rules', () => {
  it('age bands are 0, 1, 2, 3 and under 30 is not scored', () => {
    expect(['30', '39', '40', '49', '50', '59', '60'].map(age => riskScore({ ...base, age }).factors['age'])).toEqual([0, 0, 1, 1, 2, 2, 3]);
    expect(riskScore({ ...base, age: '25' }).factors['age']).toBeNull();
  });
  it('tobacco never, past, sometimes and daily score 0,1,1,2', () => {
    expect(['Never', 'Past', 'Sometimes', 'Daily'].map(tobacco => riskScore({ ...base, tobacco }).factors['tobacco'])).toEqual([0, 1, 1, 2]);
  });
  it('daily alcohol contributes one point only for Yes', () => {
    expect(riskScore({ ...base, alcohol: 'No' }).factors['alcohol']).toBe(0);
    expect(riskScore({ ...base, alcohol: 'Yes' }).factors['alcohol']).toBe(1);
  });
  it('female waist boundaries are 80 and 90 cm', () => {
    expect(['80', '81', '90', '91'].map(waist => riskScore({ ...base, waist }).factors['waist'])).toEqual([0, 1, 1, 2]);
  });
  it('male waist boundaries are 90 and 100 cm', () => {
    expect(['90', '91', '100', '101'].map(waist => riskScore({ ...base, sex: 'Male', waist }).factors['waist'])).toEqual([0, 1, 1, 2]);
  });
  it('waist is not scored for sex Other or an invalid value', () => {
    expect(riskScore({ ...base, sex: 'Other', waist: '85' }).factors['waist']).toBeNull();
    expect(riskScore({ ...base, waist: '20' }).factors['waist']).toBeNull();
  });
  it('physical activity is a 150-minute Yes/No threshold: Yes = 0, No = 1', () => {
    expect(riskScore({ ...base, activity: 'No' }).factors['activity']).toBe(1);
    expect(riskScore({ ...base, activity: 'Yes' }).factors['activity']).toBe(0);
    expect(riskScore({ ...base }).factors['activity']).toBeNull();
  });
  it('family history Yes scores two', () => {
    expect(riskScore({ ...base, history: 'Yes' }).factors['history']).toBe(2);
    expect(riskScore({ ...base, history: 'No' }).factors['history']).toBe(0);
  });
  it('maximum Part A is 11 and unknown factors are never treated as zero risk', () => {
    const full = riskScore({ ...base, tobacco: 'Daily', alcohol: 'Yes', waist: '101', activity: 'No', history: 'Yes' });
    expect(full.score).toBe(11); expect(full.complete).toBe(true); expect(full.max).toBe(11);
    expect(riskScore({}).complete).toBe(false);
  });
});

describe('Extraction safety', () => {
  it('silence is not No', () => {
    const v = demoExtract('').values;
    expect(v).toEqual({});
    for (const s of symptoms) expect(symptomValue(v, s.id)).toBe('Not Answered');
  });
  it('preserves supported negation', () => {
    const v = demoExtract('She does not use tobacco. No daily alcohol. No family history.').values;
    expect(v['tobacco']).toBe('Never'); expect(v['alcohol']).toBe('No'); expect(v['history']).toBe('No');
  });
  it('waist is taken only from an explicit measurement, never inferred', () => {
    expect(demoExtract('Her waist is 85 centimetres').values['waist']).toBe('85');
    expect(demoExtract('Weight 70 kg, height 160 cm, age 45').values['waist']).toBeUndefined();
  });
});

describe('Validation and saving', () => {
  it('rejects invalid waist and phone numbers', () => {
    expect(validWaist(39)).toBe(false); expect(validWaist(201)).toBe(false); expect(validWaist(85)).toBe(true);
    expect(validPhone('12345')).toBe(false); expect(validPhone('9876543210')).toBe(true);
  });
  it('an empty draft cannot be saved and asks the required questions', () => {
    const rec = { values: {}, flags: [] };
    expect(canSave(rec)).toBe(false);
    expect(issues(rec).some(i => i.key === 'activity' && i.blocking)).toBe(true);
  });
  it('a complete answered draft can be saved once the scheme name is given', () => {
    const values = { name: 'Lakshmi', age: '45', sex: 'Female', phone: '9876543210', insurance: 'Government Scheme', scheme: 'Ayushman Bharat', tobacco: 'Sometimes', alcohol: 'No', waist: '86', activity: 'No', history: 'Yes' };
    expect(canSave({ values, flags: [] })).toBe(true);
    expect(canSave({ values, flags: ['tobacco'] })).toBe(false);
  });
});
