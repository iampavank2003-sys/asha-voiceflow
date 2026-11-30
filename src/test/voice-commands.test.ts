import { describe, expect, it } from 'vitest';
import { isStartCommand, isWake, splitProcessCommand, stripWake } from '../lib/voice-commands';

describe('start command', () => {
  it('recognises the spoken ways to start the assessment', () => {
    for (const s of ['Hey Mike, start CBAC assessment', 'hey mike start cbac assessment', 'Hey, Mic. Start CBAC assessment.', 'start CBAC', 'Start the CBAC assessment', 'CBAC start', 'begin CBAC assessment', 'hey mike start see back assessment', 'start C B A C assessment', 'Hi Mike, start C-BAC']) expect(isStartCommand(s)).toBe(true);
  });
  it('does not fire on ordinary narration', () => {
    for (const s of ['She started tobacco last year', 'Beneficiary Lakshmi, 45 years, female', 'hey mike', 'tobacco sometimes']) expect(isStartCommand(s)).toBe(false);
  });
  it('detects the wake words and strips them from narration', () => {
    expect(isWake('Hey Mike')).toBe(true);
    expect(isWake('She has a cough')).toBe(false);
    expect(stripWake('Hey Mike, beneficiary Lakshmi, 45 years')).toBe('beneficiary Lakshmi, 45 years');
    expect(stripWake('Beneficiary Lakshmi')).toBe('Beneficiary Lakshmi');
  });
});

describe('submit command', () => {
  it('splits a spoken "submit" off the end of a phrase', () => {
    expect(splitProcessCommand('She has a cough for three weeks. Submit')).toEqual({ text: 'She has a cough for three weeks.', submit: true });
    expect(splitProcessCommand('submit')).toEqual({ text: '', submit: true });
    expect(splitProcessCommand('Hey Mike, process text')).toEqual({ text: '', submit: true });
    expect(splitProcessCommand('Tobacco sometimes, no daily alcohol. That\'s all')).toEqual({ text: 'Tobacco sometimes, no daily alcohol.', submit: true });
    expect(splitProcessCommand('fill the form')).toEqual({ text: '', submit: true });
    expect(splitProcessCommand('Done')).toEqual({ text: '', submit: true });
  });
  it('leaves normal narration alone, even when it contains similar words', () => {
    expect(splitProcessCommand('Beneficiary Lakshmi, 45 years, female')).toEqual({ text: 'Beneficiary Lakshmi, 45 years, female', submit: false });
    expect(splitProcessCommand('She did not submit the form yet and has a cough')).toEqual({ text: 'She did not submit the form yet and has a cough', submit: false });
    expect(splitProcessCommand('The work is done in the village')).toEqual({ text: 'The work is done in the village', submit: false });
  });
});
