import en from '../locales/en.json';
import hi from '../locales/hi.json';

export const translations = { en, hi };

export function detectInitialLanguage() {
  if (typeof window !== 'undefined') {
    const saved = localStorage.getItem('vayuraksha_lang');
    if (saved === 'en' || saved === 'hi') return saved;
    const browserLang = navigator.language || navigator.userLanguage || '';
    if (browserLang.toLowerCase().startsWith('hi')) return 'hi';
  }
  return 'en';
}

export function translate(lang, keyPath, params = {}) {
  const currentLang = lang === 'hi' ? 'hi' : 'en';
  const dict = translations[currentLang] || translations.en;
  
  const keys = keyPath.split('.');
  let result = dict;
  for (const k of keys) {
    if (result && typeof result === 'object' && k in result) {
      result = result[k];
    } else {
      // Fallback to English if key missing in target lang
      let fallback = translations.en;
      for (const fk of keys) {
        if (fallback && typeof fallback === 'object' && fk in fallback) {
          fallback = fallback[fk];
        } else {
          return keyPath;
        }
      }
      result = fallback;
      break;
    }
  }

  if (typeof result !== 'string') return keyPath;

  // Replace {paramName} placeholders
  return result.replace(/\{(\w+)\}/g, (_, match) => {
    return params[match] !== undefined ? String(params[match]) : `{${match}}`;
  });
}
