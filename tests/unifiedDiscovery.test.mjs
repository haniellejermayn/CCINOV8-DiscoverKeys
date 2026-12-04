import test from "node:test";
import assert from "node:assert/strict";
import {
  applicableFilterCount,
  clearApplicableFilters,
  combineResults,
  contactTarget,
  discoveryHeading,
  emptyDiscoveryFilters,
  filterCounts,
  interleave,
  isDiscoveryKind,
  itemKey,
  opportunityItem,
  partnerItem,
  resultCountLabel,
  scopeApplies,
  searchPlaceholders,
} from "../src/unifiedDiscoveryLogic.ts";
import { filterPartners } from "../src/partnerDiscoveryLogic.ts";
import {
  filterOpportunities,
  opportunityCoverTheme,
} from "../src/opportunityDiscoveryLogic.ts";
import {
  canonicalFormat,
  opportunitySamples,
  partners,
  requestPartners,
} from "../src/data.ts";

const partnerOf = (id) => requestPartners.find((partner) => partner.id === id);
const keys = (items) => items.map((item) => item.key);

test("discovery types are All, Partners and Opportunities", () => {
  assert.ok(isDiscoveryKind("All"));
  assert.ok(isDiscoveryKind("Opportunities"));
  assert.ok(!isDiscoveryKind("Companies"));
});

test("partner and opportunity keys never collide, even with the same id", () => {
  const partner = partnerItem({ ...partners[0], id: "shared" });
  const post = opportunityItem(
    { ...opportunitySamples[0], id: "shared" },
    partners[0],
  );
  assert.notEqual(partner.key, post.key);
  assert.equal(partner.key, itemKey("partner", "shared"));
  assert.equal(post.key, itemKey("opportunity", "shared"));
});

test("Featured order mixes the two types evenly and deterministically", () => {
  assert.deepEqual(interleave(["P1", "P2", "P3", "P4"], ["O1", "O2"]), [
    "P1",
    "O1",
    "P2",
    "P3",
    "O2",
    "P4",
  ]);
  assert.deepEqual(interleave(["P1"], []), ["P1"]);
  assert.deepEqual(interleave([], ["O1", "O2"]), ["O1", "O2"]);
  const p = partners.slice(0, 3).map(partnerItem);
  const o = opportunitySamples
    .slice(0, 3)
    .map((post) => opportunityItem(post, partnerOf(post.partnerId)));
  const mixed = combineResults(p, o, "Featured order");
  assert.deepEqual(
    mixed.map((item) => item.kind),
    ["partner", "opportunity", "partner", "opportunity", "partner", "opportunity"],
  );
  // Same input, same order.
  assert.deepEqual(keys(combineResults(p, o, "Featured order")), keys(mixed));
});

test("Name A–Z sorts partner names and opportunity titles together", () => {
  const p = partners.map(partnerItem);
  const o = opportunitySamples.map((post) =>
    opportunityItem(post, partnerOf(post.partnerId)),
  );
  const names = combineResults(p, o, "Name A–Z").map((item) =>
    item.kind === "partner" ? item.partner.name : item.post.title,
  );
  assert.deepEqual(names, [...names].sort((a, b) => a.localeCompare(b)));
  assert.equal(names.length, partners.length + opportunitySamples.length);
});

test("type-specific filters never remove the other type in All", () => {
  // An opportunity date filter...
  const byDate = { ...emptyDiscoveryFilters, timings: ["March 2027"] };
  const posts = filterOpportunities(opportunitySamples, {
    query: "",
    filters: byDate,
    savedOnly: false,
    saved: [],
    ownId: "aud",
    partnerOf,
  });
  assert.ok(posts.length > 0);
  assert.ok(posts.every((post) => post.timing === "March 2027"));
  // ...leaves every partner in place.
  const all = filterPartners(partners, {
    query: "",
    type: "All partners",
    filters: byDate,
    savedOnly: false,
    saved: [],
    canonical: canonicalFormat,
  });
  assert.equal(all.length, partners.length);

  // A verified-only filter leaves every opportunity in place.
  const verified = { ...emptyDiscoveryFilters, verified: true };
  assert.equal(
    filterOpportunities(opportunitySamples, {
      query: "",
      filters: verified,
      savedOnly: false,
      saved: [],
      ownId: "aud",
      partnerOf,
    }).length,
    opportunitySamples.length,
  );
});

test("shared partnership formats narrow both types", () => {
  const filters = { ...emptyDiscoveryFilters, formats: ["Workshops"] };
  const posts = filterOpportunities(opportunitySamples, {
    query: "",
    filters,
    savedOnly: false,
    saved: [],
    ownId: "aud",
    partnerOf,
  });
  assert.ok(posts.every((post) => post.format === "Workshops"));
  const list = filterPartners(partners, {
    query: "",
    type: "All partners",
    filters,
    savedOnly: false,
    saved: [],
    canonical: canonicalFormat,
  });
  assert.ok(list.length > 0 && list.length < partners.length);
});

test("the filter count only includes filters that apply to the current type", () => {
  const filters = {
    ...emptyDiscoveryFilters,
    formats: ["Workshops"],
    verified: true,
    industries: ["Media & Creatives"],
    timings: ["March 2027"],
    postedBy: "Companies",
  };
  const counts = filterCounts(filters, "All partners");
  assert.deepEqual(counts, { shared: 1, partners: 2, opportunities: 2 });
  assert.equal(applicableFilterCount("All", counts), 5);
  assert.equal(applicableFilterCount("Partners", counts), 3);
  assert.equal(applicableFilterCount("Opportunities", counts), 3);
  assert.ok(scopeApplies("shared", "Partners"));
  assert.ok(!scopeApplies("opportunities", "Partners"));
  // Campus scale never counts for companies.
  const reach = { ...emptyDiscoveryFilters, minReach: "500" };
  assert.equal(filterCounts(reach, "Companies").partners, 0);
  assert.equal(filterCounts(reach, "Student organizations").partners, 1);
});

test("Clear all clears the current type and keeps the other type's selections", () => {
  const filters = {
    ...emptyDiscoveryFilters,
    formats: ["Workshops"],
    verified: true,
    timings: ["March 2027"],
  };
  const partnersCleared = clearApplicableFilters(filters, "Partners");
  assert.deepEqual(partnersCleared.formats, []);
  assert.equal(partnersCleared.verified, false);
  assert.deepEqual(partnersCleared.timings, ["March 2027"]);
  const oppsCleared = clearApplicableFilters(filters, "Opportunities");
  assert.equal(oppsCleared.verified, true);
  assert.deepEqual(oppsCleared.timings, []);
  assert.deepEqual(clearApplicableFilters(filters, "All"), emptyDiscoveryFilters);
});

test("headings and counts follow the discovery type", () => {
  const h = (extra) =>
    discoveryHeading({
      kind: "All",
      savedOnly: false,
      query: "",
      refinements: 0,
      typeChanged: false,
      ...extra,
    });
  assert.equal(h({}), "Explore");
  assert.equal(h({ kind: "Partners" }), "Explore partners");
  assert.equal(h({ kind: "Opportunities" }), "Explore opportunities");
  assert.equal(h({ query: "cloud" }), "Search results");
  assert.equal(h({ refinements: 1 }), "Matching results");
  assert.equal(h({ typeChanged: true }), "Matching results");
  // Partner type doesn't change opportunity results.
  assert.equal(
    h({ kind: "Opportunities", typeChanged: true }),
    "Explore opportunities",
  );
  assert.equal(h({ savedOnly: true, query: "x" }), "Saved");
  assert.equal(resultCountLabel("All", 1), "1 result found");
  assert.equal(resultCountLabel("Partners", 2), "2 partners found");
  assert.equal(resultCountLabel("Opportunities", 3), "3 opportunities found");
  assert.ok(searchPlaceholders.All[0].startsWith("Search partners, opportunities"));
});

test("Contact routes partners to themselves and opportunities to their organizer", () => {
  const apex = partners.find((partner) => partner.id === "apex");
  assert.deepEqual(contactTarget(partnerItem(apex), "aud"), {
    partnerId: "apex",
  });
  const post = opportunitySamples.find((item) => item.id === "green");
  const target = contactTarget(
    opportunityItem(post, partnerOf(post.partnerId)),
    "aud",
  );
  assert.equal(target.partnerId, "greensteps");
  assert.match(target.draft, /Refill Week/);
  // Nobody to contact on your own post or your own profile.
  const own = opportunitySamples.find((item) => item.partnerId === "aud");
  assert.equal(contactTarget(opportunityItem(own, partnerOf("aud")), "aud"), null);
  assert.equal(contactTarget(partnerItem(apex), "apex"), null);
});

test("opportunity covers follow the post's format", () => {
  assert.equal(opportunityCoverTheme({ format: "Hackathon Title" }).art, "challenge");
  assert.equal(opportunityCoverTheme({ format: "Workshops" }).art, "workshop");
  assert.equal(opportunityCoverTheme({ format: "Keynote Speaker" }).art, "talk");
  assert.equal(opportunityCoverTheme({ format: "Product Sampling" }).art, "product");
  assert.equal(opportunityCoverTheme({ format: "Cash Grants" }).art, "sponsorship");
  assert.equal(opportunityCoverTheme({ format: "Something new" }).art, "event");
});
