import { describe, it, expect, beforeEach } from 'vitest';
import {
  getTodayDateKey,
  getChecklistStorageKey,
  loadChecklistState,
  saveChecklistState,
  isChecklistExpired
} from '../utils/checklistStorage';

describe('Checklist Persistence & Daily Reset', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('persists and loads checklist ticks accurately', () => {
    const key = getChecklistStorageKey('2026-11-29', 'daily_commuter', 'moderate');
    const state = { do_0: true, do_1: true, avoid_0: false };

    expect(saveChecklistState(key, state)).toBe(true);

    const loaded = loadChecklistState(key);
    expect(loaded).toEqual(state);
    expect(loaded.do_0).toBe(true);
    expect(loaded.do_1).toBe(true);
  });

  it('detects day change for automatic daily reset', () => {
    const yesterday = '2026-11-28';
    const today = '2026-11-29';

    expect(isChecklistExpired(yesterday, today)).toBe(true);
    expect(isChecklistExpired(today, today)).toBe(false);
  });

  it('generates unique storage keys per date, persona, and tier', () => {
    const key1 = getChecklistStorageKey('2026-11-29', 'student', 'poor');
    const key2 = getChecklistStorageKey('2026-11-29', 'student', 'severe');
    const key3 = getChecklistStorageKey('2026-11-30', 'student', 'poor');

    expect(key1).not.toBe(key2);
    expect(key1).not.toBe(key3);
  });
});
