export function assert(condition, message) {
  if (!condition) throw new Error(`${message}!`);
}

export function insist(condition, message) {
  if (!condition) console.warn(`${message}...?`);
  return !condition;
}

export function clampInt(value, min, max) {
  return Math.max(min, Math.min(max, Math.trunc(value)));
}

export function capitalize(value) {
  assert(typeof value === "string", `tried to Capitalize a "${typeof value}"; expected a string but got "${value}"`);
  if (insist(value.length > 0, "Capitalize was called on an empty string")) return "";
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character])
}