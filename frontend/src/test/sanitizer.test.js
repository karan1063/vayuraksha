import { describe, it, expect } from 'vitest';
import { sanitizeLocationInput, validateLocationInput } from '../utils/sanitizer';

describe('Location Input Sanitizer & Validator', () => {
  it('trims whitespace and preserves valid characters', () => {
    const input = '   New Delhi, India - Connaught Place   ';
    const clean = sanitizeLocationInput(input);
    expect(clean).toBe('New Delhi, India - Connaught Place');
  });

  it('supports Devanagari Hindi city names', () => {
    const hindiInput = '   नई दिल्ली, भारत   ';
    const clean = sanitizeLocationInput(hindiInput);
    expect(clean).toBe('नई दिल्ली, भारत');
    expect(validateLocationInput(clean).isValid).toBe(true);
  });

  it('strips dangerous HTML tags and script characters', () => {
    const malicious = '<script>alert("xss")</script> Delhi';
    const clean = sanitizeLocationInput(malicious);
    expect(clean).not.toContain('<script>');
    expect(clean).not.toContain('"');
    expect(clean).toBe('scriptalertxssscript Delhi');
  });

  it('enforces maximum 80 characters limit', () => {
    const longInput = 'A'.repeat(120);
    const clean = sanitizeLocationInput(longInput);
    expect(clean.length).toBe(80);
  });

  it('rejects empty input in validation', () => {
    const empty = validateLocationInput('    ');
    expect(empty.isValid).toBe(false);
    expect(empty.error).toBe('Location cannot be empty.');
  });

  it('rejects characters outside letters, spaces, commas, and hyphens', () => {
    const invalid = validateLocationInput('Delhi @#% 123');
    expect(invalid.isValid).toBe(false);
    expect(invalid.error).toContain('letters, spaces, commas, and hyphens');
  });
});
