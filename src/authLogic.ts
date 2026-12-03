export type SignupIdentity = "student" | "company";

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
