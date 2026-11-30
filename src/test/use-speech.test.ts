import { describe, expect, it } from 'vitest';
import { restoreDroppedStart } from '../lib/voice-commands';

describe('restoreDroppedStart', () => {
  it('puts back a name Chrome dropped from the final text', () => {
    expect(restoreDroppedStart('Pawan 45 years old male', '45 years old male')).toBe('Pawan 45 years old male');
    expect(restoreDroppedStart('Manoj Kumar 45 years', '45 years')).toBe('Manoj Kumar 45 years');
  });
  it('changes nothing when the final text is complete or very different', () => {
    expect(restoreDroppedStart('Pawan 45', 'Pawan 45 years')).toBe('Pawan 45 years');
    expect(restoreDroppedStart('uh 45 years', '45 years')).toBe('45 years');
    expect(restoreDroppedStart('tobacco daily alcohol', 'he has diabetes')).toBe('he has diabetes');
    expect(restoreDroppedStart('', '45 years')).toBe('45 years');
  });
});
