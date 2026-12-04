import test from "node:test";
import assert from "node:assert/strict";
import {
  activeRefinementCount,
  emptyRefinements,
  filterPartners,
  mediaFor,
  partnerCoverKind,
  reachLabel,
  resultHeading,
  sortPartners,
  sponsoredPlacements,
} from "../src/partnerDiscoveryLogic.ts";
import {
  cardsThatFit,
  isValidRange as isValidReach,
  recentlySaved,
} from "../src/discoverLogic.ts";
import { canonicalFormat, partners } from "../src/data.ts";

const base = {
  query: "",
  type: "All partners",
  filters: emptyRefinements,
  savedOnly: false,
  saved: [],
  canonical: canonicalFormat,
};
const ids = (list) => list.map((partner) => partner.id);

test("generated covers follow industry data for new partners and safely fall back", () => {
  assert.equal(partnerCoverKind({ industry: "Cloud Infrastructure" }), "cloud");
  assert.equal(
    partnerCoverKind({
      industry: "Technology & Software",
      description: "A cloud infrastructure team",
    }),
    "cloud",
  );
  assert.equal(partnerCoverKind({ industry: "Technology & Software" }), "code");
  assert.equal(partnerCoverKind({ industry: "Food & Beverage" }), "food");
  assert.equal(partnerCoverKind({ industry: "Media & Creatives" }), "media");
  assert.equal(
    partnerCoverKind({ industry: "Environmental & Sustainability" }),
    "nature",
  );
  assert.equal(
    partnerCoverKind({ industry: "Student Education" }),
    "education",
  );
  assert.equal(partnerCoverKind({ industry: "Other" }), "neutral");
  assert.equal(partnerCoverKind({ industry: "" }), "neutral");
});

test("partner type narrows the directory", () => {
  const companies = filterPartners(partners, { ...base, type: "Companies" });
  assert.ok(companies.length > 0);
  assert.ok(companies.every((partner) => partner.type === "Company"));
});

test("formats match canonical scopes such as tier packages", () => {
  const list = filterPartners(partners, {
    ...base,
    type: "Companies",
    filters: { ...emptyRefinements, formats: ["Tier Sponsorships"] },
  });
  // "Silver Tier Package" and "Bronze Tier Package" count as tier sponsorships.
  assert.ok(ids(list).includes("apex"));
  assert.ok(ids(list).includes("saige"));
});

test("filters combine with search", () => {
  const list = filterPartners(partners, {
    ...base,
    query: "media",
    filters: { ...emptyRefinements, verified: true },
  });
  assert.ok(list.every((partner) => partner.verified));
  assert.ok(ids(list).includes("spotlight"));
});

test("campus scale uses student reach and is ignored for companies", () => {
  const range = { ...emptyRefinements, minReach: "500", maxReach: "1999" };
  const orgs = filterPartners(partners, {
    ...base,
    type: "Student organizations",
    filters: range,
  });
  assert.deepEqual(ids(orgs), ["greensteps"]);
  const companies = filterPartners(partners, {
    ...base,
    type: "Companies",
    filters: range,
  });
  assert.equal(companies.length, 4);
  assert.equal(activeRefinementCount(range, "Companies"), 0);
  assert.equal(activeRefinementCount(range, "Student organizations"), 1);
});

test("reach validation and labels", () => {
  assert.ok(isValidReach("", ""));
  assert.ok(isValidReach("500", "1999"));
  assert.ok(!isValidReach("2000", "100"));
  assert.ok(!isValidReach("-5", ""));
  assert.ok(!isValidReach("1.5", ""));
  assert.equal(
    reachLabel({ ...emptyRefinements, minReach: "5000" }),
    "5,000+ students",
  );
  assert.equal(
    reachLabel({ ...emptyRefinements, minReach: "0", maxReach: "499" }),
    "Up to 499 students",
  );
});

test("saved collection shows every saved partner regardless of type", () => {
  const list = filterPartners(partners, {
    ...base,
    type: "Companies",
    savedOnly: true,
    saved: ["apex", "bytebuilders"],
  });
  assert.deepEqual(ids(list).sort(), ["apex", "bytebuilders"]);
});

test("sorting keeps featured order and sorts by name or rating", () => {
  assert.deepEqual(
    ids(sortPartners(partners, "Featured order")),
    ids(partners),
  );
  const names = sortPartners(partners, "Name A–Z").map(
    (partner) => partner.name,
  );
  assert.deepEqual(
    names,
    [...names].sort((a, b) => a.localeCompare(b)),
  );
  const ratings = sortPartners(partners, "Highest rated").map(
    (partner) => partner.rating,
  );
  assert.deepEqual(
    ratings,
    [...ratings].sort((a, b) => b - a),
  );
});

test("sponsored placements stay out of saved and targeted results", () => {
  const options = {
    eligibleIds: ["saige", "missing"],
    savedOnly: false,
    targeted: false,
  };
  assert.deepEqual(ids(sponsoredPlacements(partners, options)), ["saige"]);
  assert.deepEqual(
    sponsoredPlacements(partners, { ...options, savedOnly: true }),
    [],
  );
  assert.deepEqual(
    sponsoredPlacements(partners, { ...options, targeted: true }),
    [],
  );
});

test("recently saved lists newest first and skips unknown ids", () => {
  assert.deepEqual(ids(recentlySaved(["apex", "nope", "saige"], partners)), [
    "saige",
    "apex",
  ]);
});

test("media puts a featured video first", () => {
  const source = {
    apex: [
      { type: "image", src: "a.png" },
      { type: "video", src: "b.mp4" },
    ],
  };
  assert.deepEqual(
    mediaFor(partners[0], source).map((item) => item.src),
    ["b.mp4", "a.png"],
  );
  assert.deepEqual(mediaFor(partners[1], source), []);
});

test("whole cards that fit a side column", () => {
  assert.equal(cardsThatFit(500, 100, 10), 4);
  assert.equal(cardsThatFit(99, 100, 10), 0);
  assert.equal(cardsThatFit(-5, 100, 10), 0);
});

test("result headings follow context", () => {
  const h = (extra) =>
    resultHeading({
      savedOnly: false,
      query: "",
      refinements: 0,
      typeChanged: false,
      ...extra,
    });
  assert.equal(h({}), "Explore partners");
  assert.equal(h({ query: "x" }), "Search results");
  assert.equal(h({ refinements: 2 }), "Matching partners");
  assert.equal(h({ savedOnly: true, query: "x" }), "Saved partners");
});
