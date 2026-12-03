import test from "node:test";
import assert from "node:assert/strict";
import { loadState, persist, startingState } from "../src/data.ts";
import {
  readPreferredOfferings,
  readPreferredTier,
} from "../src/membershipPlans.ts";

function withStorage(run) {
  const original = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  const records = new Map();
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: (key) => records.get(key) ?? null,
      setItem: (key, value) => records.set(key, value),
    },
  });
  try {
    run();
  } finally {
    if (original) Object.defineProperty(globalThis, "localStorage", original);
    else delete globalThis.localStorage;
  }
}

test("legacy tier preferences survive adding and clearing independent offerings without replacing workspace records", () => {
  withStorage(() => {
    const legacy = startingState("student");
    legacy.preferredTier = "Pro";
    legacy.profile.bio = "My saved organization profile";
    legacy.docs[0].content = "My edited agreement";
    assert.equal(persist(legacy, "student"), "");

    const loaded = loadState("student");
    assert.equal(loaded.error, "");
    assert.equal(readPreferredTier(loaded.state.preferredTier), "Pro");
    assert.deepEqual(
      readPreferredOfferings(loaded.state.preferredOfferings),
      [],
    );

    const preferred = {
      ...loaded.state,
      preferredOfferings: ["campaigns", "promotions"],
    };
    assert.equal(persist(preferred, "student"), "");
    assert.deepEqual(loadState("student").state, preferred);

    const cleared = {
      ...preferred,
      preferredTier: undefined,
      preferredOfferings: ["promotions"],
    };
    assert.equal(persist(cleared, "student"), "");
    const refreshed = loadState("student").state;
    assert.equal(refreshed.preferredTier, undefined);
    assert.deepEqual(refreshed.preferredOfferings, ["promotions"]);
    for (const key of [
      "profile",
      "saved",
      "collabs",
      "messages",
      "docs",
      "reviews",
    ]) {
      assert.deepEqual(refreshed[key], legacy[key], `${key} must be preserved`);
    }
  });
});

test("membership preferences stay isolated between student and company workspaces", () => {
  withStorage(() => {
    const student = {
      ...startingState("student"),
      preferredTier: "Team",
      preferredOfferings: ["campaigns"],
    };
    const company = {
      ...startingState("company"),
      preferredTier: "Free",
      preferredOfferings: ["promotions"],
    };
    assert.equal(persist(student, "student"), "");
    assert.equal(persist(company, "company"), "");
    assert.deepEqual(loadState("student").state, student);
    assert.deepEqual(loadState("company").state, company);
  });
});
