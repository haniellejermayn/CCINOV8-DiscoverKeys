export type SignupIdentity = "student" | "company";

const sessionKey = "discoverkeys-demo-v1-session";

/** Demo sign-in is separate from saved workspace data and the last persona. */
export function hasDemoSession(): boolean {
  try {
    const session = localStorage.getItem(sessionKey);
    if (session !== null) return session === "signed-in";
    // Retain accounts activated before the explicit session flag existed.
    const persona = localStorage.getItem("discoverkeys-demo-v1-persona");
    return persona === "student" || persona === "company";
  } catch {
    return false;
  }
}

export function rememberDemoSession(signedIn: boolean) {
  try {
    localStorage.setItem(sessionKey, signedIn ? "signed-in" : "signed-out");
  } catch {
    // Like persona switching, sign-in still works in memory without storage.
  }
}

/** Identity belongs to this navigation entry, never a remembered demo persona. */
export function signupIdentityFromHash(
  hash: string,
): SignupIdentity | undefined {
  try {
    const [page, query] = decodeURI(hash.replace(/^#/, "")).split("?");
    if (page !== "Sign up") return undefined;
    const identity = new URLSearchParams(query).get("identity");
    return identity === "student" || identity === "company"
      ? identity
      : undefined;
  } catch {
    return undefined;
  }
}

/** Keep the established profile.name contract without changing stored accounts. */
export function registrationName(first: string, surname: string, middle = "") {
  return [first, middle, surname]
    .map((part) => part.trim())
    .filter(Boolean)
    .join(" ");
}
