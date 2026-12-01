const EMAIL_RE = /^\S+@\S+\.\S+$/;

export function isValidEmail(email) {
  return typeof email === 'string' && EMAIL_RE.test(email);
}

export function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}
