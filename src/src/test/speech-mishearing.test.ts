import { describe, expect, it } from 'vitest';
import { demoExtract } from '../lib/asha';

// Real text copied from Chrome's microphone: no punctuation, and a few words heard wrongly.
describe('words Chrome hears wrongly', () => {
  it('reads the Kumar transcript (waste = waist, Tobeco = tobacco, snow = no)', () => {
    const t = 'Beneficiary Kumar. Beneficiary Kumar. 41 years male phone 94480-99-887 is not sure about his insurance. Tobeco sometimes no alcohol waste circumference is 88 centimeters physical activity is 100 minutes per week family history snow he has cough not sure how long';
    const v = demoExtract(t).values;
    expect(v['name']).toBe('Kumar');
    expect(v['phone']).toBe('9448099887');
    expect(v['insurance']).toBe('Not Sure');
    expect(v['tobacco']).toBe('Sometimes');
    expect(v['alcohol']).toBe('No');
    expect(v['waist']).toBe('88');
    expect(v['activity']).toBe('No');
    expect(v['history']).toBe('No');
    expect(v['cough']).toBe('Needs Confirmation');
  });
  it('reads "waste 92 cm" and "night sweets"', () => {
    const v = demoExtract('female waste is 92 cm she has night sweets').values;
    expect(v['waist']).toBe('92');
    expect(v['sweats']).toBe('Yes');
  });
  it('keeps the scheme name when Ayushman Bharat is spelled differently', () => {
    expect(demoExtract('she has Ayushman Bharath government insurance').values['scheme']).toBe('Ayushman Bharat');
  });
  it('does not turn ordinary uses of "waste" into a waist', () => {
    expect(demoExtract('he lives in the west of the city and throws waste').values['waist']).toBeUndefined();
  });
});

describe('a pause before "not sure"', () => {
  it('keeps "not sure" with the symptom before it', () => {
    expect(demoExtract('Unexplained weight loss. Not sure.').values['weight']).toBe('Needs Confirmation');
    expect(demoExtract('Unexplained weight loss, not sure').values['weight']).toBe('Needs Confirmation');
  });
  it('does not let "not sure about insurance" change the cough answer', () => {
    const v = demoExtract('No cough. Not sure about insurance.').values;
    expect(v['cough']).toBe('No');
    expect(v['insurance']).toBe('Not Sure');
  });
});

// Real Chrome transcripts from testing on 29 Nov.
describe('live transcripts', () => {
  it('Mohan: "Beneficiary. Mohan." and a phone number spoken as words with no "phone" word', () => {
    const v = demoExtract('Beneficiary. Mohan. 63 years male. Nine eight four four five five six six seven seven. He has private insurance. Tobacco daily. Alcohol daily. West circumference is 104 cm. Physical activity is less than 150 minutes per week. His brother as heart disease. He has shortness of breath').values;
    expect(v['name']).toBe('Mohan');
    expect(v['phone']).toBe('9844556677');
    expect(v['waist']).toBe('104');
    expect(v['activity']).toBe('No');
  });
  it('Mohan: a phone number heard in pieces', () => {
    expect(demoExtract('Beneficiary Mohan. 63 years male. 98445566 7 7. He has private insurance.').values['phone']).toBe('9844556677');
  });
  it('"double nine double zero" is read as 9900', () => {
    expect(demoExtract('phone double nine double zero one one two two three three').values['phone']).toBe('9900112233');
  });
  it('a phone number with missing digits is shown so the worker can correct it', () => {
    const e = demoExtract('Beneficiary Shantama. 47 years female. Double line double zero double one double two three.');
    expect(e.values['phone']).toBe('990011223');
    expect(e.notes.join(' ')).toContain('9 digits');
  });
  it('Shantama: "circumference is. 84", "and explained weight loss not sure", "no night sweats"', () => {
    const v = demoExtract('She has had a cough for 10 days. Circumference is. 84 centimeters. No fever no night sweats and explained weight loss not sure').values;
    expect(v['waist']).toBe('84');
    expect(v['cough']).toBe('No');
    expect(v['sweats']).toBe('No');
    expect(v['weight']).toBe('Needs Confirmation');
  });
  it('Basavaraj: "best circumference", "blood in spotum", lower-case name', () => {
    const v = demoExtract('Beneficiary baswaraj. 55 years. Phone number is. 9632145870. He has no insurance. He used to achieve tobacco but quite quit last year. No daily alcohol. Best circumference is 92 centimeters. Physical activity is more than 150 minutes. No family history. He has a cough for 2 months and blood in spotum').values;
    expect(v['name']).toBe('Baswaraj');
    expect(v['phone']).toBe('9632145870');
    expect(v['tobacco']).toBe('Past');
    expect(v['waist']).toBe('92');
    expect(v['activity']).toBe('Yes');
    expect(v['cough']).toBe('Yes');
    expect(v['sputum']).toBe('Yes');
  });
  it('"29 of female" gives the age', () => {
    expect(demoExtract('Anita 29 of female').values['age']).toBe('29');
  });
});

describe('Mohan, live test 2', () => {
  it('reads "hard call daily" as alcohol daily and shows the short phone number for correction', () => {
    const e = demoExtract('Beneficiary Mohan. 63 years male phone 9. 44556677 he has private insurance. Tobacco daily hard call daily West circumference is 104 centimeters physical activity is less than 150 minutes per week his brother has heart disease he has shortness of breath');
    expect(e.values['alcohol']).toBe('Yes');
    expect(e.values['tobacco']).toBe('Daily');
    expect(e.values['waist']).toBe('104');
    expect(e.values['activity']).toBe('No');
    expect(e.values['history']).toBe('Yes');
    expect(e.values['breath']).toBe('Yes');
    expect(e.values['phone']).toBe('944556677');
  });
});

describe('name without the word "beneficiary"', () => {
  const name = (t: string) => demoExtract(t).values['name'];
  it('finds the name in common ways of speaking', () => {
    expect(name('Pavan, 30 years old, male. He consumes alcohol daily.')).toBe('Pavan');
    expect(name('Pavan 30 years old male')).toBe('Pavan');
    expect(name('30 years old Pavan, male')).toBe('Pavan');
    expect(name('Pavan Kumar 45 years female')).toBe('Pavan Kumar');
    expect(name('Hey Mike start CBAC assessment. Pavan 32 years male')).toBe('Pavan');
    expect(name('mohan. 63 years male')).toBe('Mohan');
    expect(name('Mr Pavan is 40 years old')).toBe('Pavan');
    expect(name('Beneficiary Pavan, 30 years, male')).toBe('Pavan');
  });
  it('does not invent a name', () => {
    expect(name('45 years female phone 9876543210')).toBeUndefined();
    expect(name('She is 40 years old female')).toBeUndefined();
    expect(name('Male 50 years. Tobacco quit 2 years ago.')).toBeUndefined();
  });
});

describe('Indian names and names said on their own', () => {
  const name = (t: string) => demoExtract(t).values['name'];
  it('captures Indian names the same way as other names', () => {
    expect(name('Pawan, 45 years old, male')).toBe('Pawan');
    expect(name('Manoj 45 years old male')).toBe('Manoj');
    expect(name('Sharad, 30 years old')).toBe('Sharad');
    expect(name('Shantamma 47 years female')).toBe('Shantamma');
    expect(name('Joseph, 52 years old, male')).toBe('Joseph');
    expect(name('Nicholas 60 years male')).toBe('Nicholas');
    expect(name('45 years old Lakshmi, female')).toBe('Lakshmi');
  });
  it('takes a name said on its own (a second try)', () => {
    expect(name('Pawan')).toBe('Pawan');
    expect(name('Manoj Kumar.')).toBe('Manoj Kumar');
    expect(name('no cough')).toBeUndefined();
    expect(name('tobacco daily')).toBeUndefined();
  });
});

describe('health insurance scheme names', () => {
  const ex = (t: string) => { const v = demoExtract(t).values; return [v['insurance'], v['scheme']]; };
  it('keeps Ayushman Bharat however Chrome spells it, and sets Government', () => {
    expect(ex('He has Ayushman Bharat government health insurance')).toEqual(['Government Scheme', 'Ayushman Bharat']);
    expect(ex('he has aayushmaan bhaarat card')).toEqual(['Government Scheme', 'Ayushman Bharat']);
    expect(ex('he has Ayushman card')).toEqual(['Government Scheme', 'Ayushman Bharat']);
  });
  it('recognises private insurers and sets Private', () => {
    expect(ex('he has star health insurance')).toEqual(['Private Scheme', 'Star Health']);
    expect(ex('he has HDFC Ergo policy')).toEqual(['Private Scheme', 'HDFC Ergo']);
  });
  it('takes any spoken name before "insurance" but never invents one', () => {
    expect(ex('She has Sampoorna health insurance, a government scheme')).toEqual(['Government Scheme', 'Sampoorna']);
    expect(ex('She has government health insurance')).toEqual(['Government Scheme', undefined]);
    expect(ex('He has no health insurance')).toEqual(['No Scheme', undefined]);
  });
});
