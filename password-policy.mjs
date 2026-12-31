// Shared by the registration and reset forms and their API endpoints.
export function passwordError(value, confirmation) {
  if (
    typeof value !== "string" ||
    value.length > 512 ||
    [...value.trim()].length < 15
  )
    return "Use 15 to 512 characters.";
  const normalized = value.trim().toLowerCase();
  const words = new Set(
    normalized.split(/\s+/).filter((w) => /\p{L}/u.test(w)),
  );
  const variety = [/\p{Lu}/u, /\p{Ll}/u, /\p{N}/u, /[^\p{L}\p{N}\s]/u].filter(
    (pattern) => pattern.test(value),
  ).length;
  if (words.size < 4 && variety < 3)
    return "Use four different words or mix three of uppercase, lowercase, numbers and symbols.";
  if (
    new Set(normalized).size < 6 ||
    /^(.{1,12})\1+$/u.test(normalized) ||
    /^(?:password|p@ssw[o0]rd|qwerty|letmein|bandpilot|123456|abc123)[\d\W]*$/.test(
      normalized,
    )
  )
    return "Avoid common passwords and repeated patterns.";
  return value !== confirmation ? "Passwords do not match." : "";
}
