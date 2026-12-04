import test from "node:test";
import assert from "node:assert/strict";
import {
  hasDemoSession,
  rememberDemoSession,
  registrationName,
  signupIdentityFromHash,
} from "../src/authLogic.ts";

test("demo session survives refresh and logout preserves saved account data", () => {
  const original = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  const stored = new Map();
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: (key) => stored.get(key) ?? null,
      setItem: (key, value) => stored.set(key, value),
    },
  });
  try {
    assert.equal(hasDemoSession(), false);
    stored.set("discoverkeys-demo-v1-persona", "company");
    stored.set("discoverkeys-demo-v1-company", "saved workspace");
    assert.equal(
      hasDemoSession(),
      true,
      "existing activated accounts are retained",
    );
    rememberDemoSession(true);
    assert.equal(hasDemoSession(), true);
    rememberDemoSession(false);
    assert.equal(
      hasDemoSession(),
      false,
      "logout overrides a remembered persona",
    );
    assert.equal(stored.get("discoverkeys-demo-v1-company"), "saved workspace");
    assert.equal(stored.get("discoverkeys-demo-v1-persona"), "company");
    rememberDemoSession(true);
    assert.equal(hasDemoSession(), true, "the account can sign in again");
  } finally {
    if (original) Object.defineProperty(globalThis, "localStorage", original);
    else delete globalThis.localStorage;
  }
});

test("unavailable storage does not throw during demo sign-in or logout", () => {
  const original = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    get() {
      throw new Error("Storage unavailable");
    },
  });
  try {
    assert.equal(hasDemoSession(), false);
    assert.doesNotThrow(() => rememberDemoSession(true));
    assert.doesNotThrow(() => rememberDemoSession(false));
  } finally {
    if (original) Object.defineProperty(globalThis, "localStorage", original);
    else delete globalThis.localStorage;
  }
});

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
