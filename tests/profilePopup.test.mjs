import test from "node:test";
import assert from "node:assert/strict";
import {
  filterPortfolio,
  partnerNamed,
  popVisit,
  portfolioEntries,
  portfolioTabs,
  pushVisit,
} from "../src/profilePopupLogic.ts";
import { requestPartners } from "../src/data.ts";

const record = {
  audience: "Student developers.",
  completed: [
    "Cloud Foundations Day",
    "AUD Student Council",
    "58 students deployed a first project.",
  ],
  upcoming: ["Cloud Launch Lab", "March 2027", "A deployment workshop."],
};

test("portfolio entries link completed collaborators to their profiles", () => {
  const entries = portfolioEntries(record, requestPartners);
  assert.deepEqual(
    entries.map((entry) => entry.status),
    ["completed", "upcoming"],
  );
  assert.equal(entries[0].collaborator?.id, "aud");
  assert.equal(entries[1].collaborator, undefined, "a date is not a partner");
});

test("unlisted collaborators stay plain text", () => {
  const entries = portfolioEntries(
    { ...record, completed: ["Reuse Fair", "Campus facilities team", "…"] },
    requestPartners,
  );
  assert.equal(entries[0].collaborator, undefined);
  assert.equal(partnerNamed("  apex cloud solutions ", requestPartners)?.id, "apex");
});

test("tabs carry counts and filter to their status", () => {
  const entries = portfolioEntries(record, requestPartners);
  assert.deepEqual(portfolioTabs(entries), [
    { tab: "all", count: 2 },
    { tab: "completed", count: 1 },
    { tab: "upcoming", count: 1 },
  ]);
  assert.equal(filterPortfolio(entries, "all").length, 2);
  assert.deepEqual(
    filterPortfolio(entries, "upcoming").map((entry) => entry.title),
    ["Cloud Launch Lab"],
  );
});

test("status tabs without entries are omitted", () => {
  const entries = portfolioEntries(record, requestPartners).filter(
    (entry) => entry.status === "completed",
  );
  assert.deepEqual(
    portfolioTabs(entries).map((item) => item.tab),
    ["all", "completed"],
  );
  assert.deepEqual(portfolioEntries(undefined, requestPartners), []);
  assert.deepEqual(portfolioTabs([]), [{ tab: "all", count: 0 }]);
});

test("profile history returns the last visit with its tab and scroll", () => {
  const first = { partnerId: "apex", tab: "upcoming", scroll: { list: 120, body: 0 } };
  const second = { partnerId: "aud", tab: "all", scroll: { list: 0, body: 40 } };
  const history = pushVisit(pushVisit([], first), second);
  const back = popVisit(history);
  assert.deepEqual(back.visit, second);
  assert.deepEqual(popVisit(back.history), { visit: first, history: [] });
  assert.equal(popVisit([]).visit, undefined);
});
