import test from "node:test";
import assert from "node:assert/strict";
import { dashboardUpgrade } from "../src/dashboardMembership.ts";
import { startingState, persist, loadState } from "../src/data.ts";

test("dashboard promotes the next base plan and safely defaults missing or invalid preferences", () => {
  for (const [current, promoted] of [
    [undefined, "Pro"],
    ["Free", "Pro"],
    ["Pro", "Team"],
    ["Team", undefined],
    ["promotions", "Pro"],
    ["campaigns", "Pro"],
    [null, "Pro"],
  ])
    assert.equal(dashboardUpgrade(current), promoted);
});

test("dashboard follows saved profile preferences and changes independently of add-ons", () => {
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
    const student = {
      ...startingState("student"),
      preferredTier: "Free",
      preferredOfferings: ["campaigns", "promotions"],
    };
    const company = {
      ...startingState("company"),
      preferredTier: "Pro",
      preferredOfferings: ["promotions"],
    };
    persist(student, "student");
    persist(company, "company");
    assert.equal(
      dashboardUpgrade(loadState("student").state.preferredTier),
      "Pro",
    );
    assert.equal(
      dashboardUpgrade(loadState("company").state.preferredTier),
      "Team",
    );
    persist({ ...company, preferredTier: "Team" }, "company");
    assert.equal(
      dashboardUpgrade(loadState("company").state.preferredTier),
      undefined,
    );
    assert.equal(
      dashboardUpgrade(loadState("student").state.preferredTier),
      "Pro",
    );
    persist({ ...student, preferredTier: undefined }, "student");
    assert.equal(
      dashboardUpgrade(loadState("student").state.preferredTier),
      "Pro",
    );
  } finally {
    if (original) Object.defineProperty(globalThis, "localStorage", original);
    else delete globalThis.localStorage;
  }
});
