import test from "node:test";
import assert from "node:assert/strict";
import {
  SIDEBAR_KEY,
  effectiveSidebarCollapsed,
  readSidebarCollapsed,
  saveSidebarCollapsed,
} from "../src/sidebarLogic.ts";

function withStorage(run, { broken = false } = {}) {
  const original = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  const records = new Map();
  const fail = () => {
    throw new Error("Storage unavailable");
  };
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: broken ? fail : (key) => records.get(key) ?? null,
      setItem: broken ? fail : (key, value) => records.set(key, value),
    },
  });
  try {
    run(records);
  } finally {
    if (original) Object.defineProperty(globalThis, "localStorage", original);
    else delete globalThis.localStorage;
  }
}

test("the sidebar starts expanded when no preference is saved", () => {
  withStorage(() => assert.equal(readSidebarCollapsed(), false));
});

test("a collapsed or expanded choice survives a reload", () => {
  withStorage((records) => {
    saveSidebarCollapsed(true);
    assert.equal(records.get(SIDEBAR_KEY), "true");
    assert.equal(readSidebarCollapsed(), true);
    saveSidebarCollapsed(false);
    assert.equal(readSidebarCollapsed(), false);
  });
});

test("unavailable storage falls back to the expanded sidebar without throwing", () => {
  withStorage(
    () => {
      assert.doesNotThrow(() => saveSidebarCollapsed(true));
      assert.equal(readSidebarCollapsed(), false);
    },
    { broken: true },
  );
});

test("narrow viewports start compact without replacing the saved desktop choice", () => {
  assert.equal(effectiveSidebarCollapsed(false, true, null), true);
  assert.equal(effectiveSidebarCollapsed(false, true, false), false);
  assert.equal(effectiveSidebarCollapsed(false, false, null), false);
  assert.equal(effectiveSidebarCollapsed(true, false, null), true);
});
