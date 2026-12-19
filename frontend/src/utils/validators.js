const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Validate an email address.
 * @param {string} value
 * @returns {string|null}
 */
export function validateEmail(value) {
  if (!value || !value.trim()) return "Email is required.";
  if (!EMAIL_REGEX.test(value.trim())) return "Enter a valid email address.";
  return null;
}

/**
 * Validate a numeric phone number (7-15 digits).
 * @param {string|number} value
 * @returns {string|null}
 */
export function validatePhone(value) {
  const raw = String(value ?? "").trim();
  if (!raw) return "Phone number is required.";
  if (!/^\d{7,15}$/.test(raw)) return "Phone number must be 7 to 15 digits.";
  return null;
}

/**
 * Validate a required text field.
 * @param {string} value
 * @param {string} label
 * @returns {string|null}
 */
export function validateRequired(value, label) {
  if (value === undefined || value === null || !String(value).trim()) {
    return `${label} is required.`;
  }
  return null;
}

/**
 * Validate password length.
 * @param {string} value
 * @returns {string|null}
 */
export function validatePassword(value) {
  if (!value) return "Password is required.";
  if (value.length < 6) return "Password must be at least 6 characters.";
  return null;
}

/**
 * Validate an optional URL (must start with http:// or https:// if provided).
 * @param {string} value
 * @returns {string|null}
 */
export function validateOptionalUrl(value) {
  if (!value || !value.trim()) return null;
  try {
    const parsed = new URL(value.trim());
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return "URL must start with http:// or https://.";
    }
    return null;
  } catch {
    return "Enter a valid URL (e.g., https://company.com).";
  }
}

/**
 * Validate a non-negative number field.
 * @param {string|number} value
 * @param {string} label
 * @returns {string|null}
 */
export function validateNumber(value, label) {
  if (value === undefined || value === null || String(value).trim() === "") {
    return `${label} is required.`;
  }
  const num = Number(value);
  if (Number.isNaN(num) || num < 0) {
    return `${label} must be a valid non-negative number.`;
  }
  return null;
}
