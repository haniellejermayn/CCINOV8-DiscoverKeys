import test from "node:test";
import assert from "node:assert/strict";
import { registrationName, signupIdentityFromHash } from "../src/authLogic.ts";

test("introduction identity is scoped to a valid sign-up navigation entry", () => {
  assert.equal(
    signupIdentityFromHash("#Sign%20up?identity=student"),
    "student",
  );
  assert.equal(
    signupIdentityFromHash("#Sign%20up?identity=company"),
    "company",
  );
  for (const hash of [
    "#Sign%20up",
    "#Log%20in?identity=company",
    "#Sign%20up?identity=other",
    "#%E0%A4%A",
    "",
  ]) {
    assert.equal(signupIdentityFromHash(hash), undefined);
  }
});

test("registration preserves the full-name contract with optional middle name", () => {
  assert.equal(registrationName(" Juan ", " Dela Cruz "), "Juan Dela Cruz");
  assert.equal(
    registrationName("Juan", "Dela Cruz", " Santos "),
    "Juan Santos Dela Cruz",
  );
  assert.equal(registrationName("Juan", "Dela Cruz", "  "), "Juan Dela Cruz");
});
