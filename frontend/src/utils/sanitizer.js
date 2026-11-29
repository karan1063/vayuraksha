/**
 * Security: User Input Sanitization and Validation
 * - Trim leading/trailing whitespace
 * - Max 80 characters limit
 * - Allow letters (English + Devanagari/Hindi), spaces, commas, and hyphens only
 * - Strip or reject illegal characters (HTML tags, script injection characters, etc.)
 */

const MAX_LOCATION_LENGTH = 80;

// Permitted: Letters (Latin + Devanagari), spaces, commas, hyphens
const ALLOWED_CHARS_REGEX = /^[a-zA-Z\u0900-\u097F\s,\-]*$/;

/**
 * Sanitizes location search input.
 * Strips any characters not in the whitelist and truncates to 80 chars.
 * @param {string} input
 * @returns {string} sanitized string
 */
export function sanitizeLocationInput(input) {
  if (typeof input !== 'string') return '';
  
  // 1. Trim leading/trailing whitespace
  let clean = input.trim();

  // 2. Remove any HTML tag-like patterns or characters (<, >, &, ", ', `, etc.)
  clean = clean.replace(/[<>'"`;(){}[\]\\/]/g, '');

  // 3. Keep only letters, unicode Devanagari, spaces, commas, hyphens
  clean = clean.replace(/[^a-zA-Z\u0900-\u097F\s,\-]/g, '');

  // 4. Collapse consecutive spaces
  clean = clean.replace(/\s+/g, ' ');

  // 5. Enforce 80 char max
  if (clean.length > MAX_LOCATION_LENGTH) {
    clean = clean.slice(0, MAX_LOCATION_LENGTH).trim();
  }

  return clean;
}

/**
 * Validates location search input.
 * @param {string} input
 * @returns {{ isValid: boolean, error: string | null, sanitized: string }}
 */
export function validateLocationInput(input) {
  if (typeof input !== 'string') {
    return { isValid: false, error: 'Input must be a string.', sanitized: '' };
  }

  const trimmed = input.trim();

  if (!trimmed) {
    return { isValid: false, error: 'Location cannot be empty.', sanitized: '' };
  }

  if (trimmed.length > MAX_LOCATION_LENGTH) {
    return {
      isValid: false,
      error: `Location must be at most ${MAX_LOCATION_LENGTH} characters.`,
      sanitized: sanitizeLocationInput(trimmed)
    };
  }

  if (!ALLOWED_CHARS_REGEX.test(trimmed)) {
    return {
      isValid: false,
      error: 'Location can only contain letters, spaces, commas, and hyphens.',
      sanitized: sanitizeLocationInput(trimmed)
    };
  }

  return { isValid: true, error: null, sanitized: trimmed };
}
