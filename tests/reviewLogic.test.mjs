import test from "node:test";
import assert from "node:assert/strict";
import {
  activeReviewFilterCount,
  awaitingReview,
  dateSummaryLabel,
  datePresets,
  emptyReviewFilters,
  formatReviewDate,
  formatsOf,
  matchesReviewSearch,
  pendingRecords,
  ratingSummary,
  receivedRecords,
  reviewFor,
  sortOptionsFor,
  sortReviewRecords,
  visibleReviewRecords,
  writtenRecords,
} from "../src/reviewLogic.ts";
import {
  canonicalFormat,
  requestPartners,
  sampleReceivedReviews,
  startingState,
} from "../src/data.ts";

const lookup = (state) => ({
  collabs: state.collabs,
  partners: requestPartners,
  canonical: canonicalFormat,
});

const record = (overrides) => ({
  id: overrides.id,
  tab: "Written",
  partnerName: "Partner",
  program: "",
  formats: [],
  ...overrides,
});

test("received reviews name the reviewer's organization and link its collaboration", () => {
  const state = startingState("student");
  const [received] = receivedRecords(sampleReceivedReviews("student"), lookup(state));
  assert.equal(received.partner?.id, "apex");
  assert.equal(received.program, "Cloud Foundations Day");
  assert.equal(received.collaborationId, "c4");
  assert.deepEqual(received.formats, ["Workshops"]);
  assert.equal(received.date, undefined, "sample reviews have no recorded date");
});

test("written reviews fall back to partner + program when no collaboration id is stored", () => {
  const state = startingState("company");
  const written = writtenRecords(state.reviews, lookup(state));
  assert.equal(written.length, 2);
  assert.equal(written[0].partnerName, "AUD Student Council");
  assert.equal(written[0].collaborationId, "c4");
  assert.equal(written[1].collaborationId, undefined, "no stored collaboration");
});

test("awaiting review lists completed collaborations without a review", () => {
  const state = startingState("student");
  const awaiting = awaitingReview(state.collabs, state.reviews);
  assert.deepEqual(
    awaiting.map((c) => c.id),
    ["sample-campus-cloud-office-hours"],
  );
  const reviewed = [
    ...state.reviews,
    { id: "x", partnerId: "apex", collaborationId: awaiting[0].id, rating: 4, body: "Good", author: "Me" },
  ];
  assert.equal(awaitingReview(state.collabs, reviewed).length, 0);
  assert.ok(reviewFor(awaiting[0], reviewed));
  const [pending] = pendingRecords(awaiting, lookup(state));
  assert.equal(pending.tab, "To review");
  assert.equal(pending.rating, undefined);
});

test("rating summary averages received ratings and handles none", () => {
  assert.deepEqual(ratingSummary([]), { average: null, count: 0 });
  assert.deepEqual(
    ratingSummary([record({ id: "a", rating: 5 }), record({ id: "b", rating: 4 })]),
    { average: 4.5, count: 2 },
  );
});

test("search covers partner, collaboration, reviewer and feedback", () => {
  const r = record({
    id: "a",
    partnerName: "Apex Cloud Solutions",
    program: "Cloud Foundations Day",
    author: "Claudia Alves",
    body: "Mentors stayed through the final lab.",
  });
  for (const q of ["apex", "foundations", "claudia", "final lab", ""])
    assert.ok(matchesReviewSearch(r, q), q);
  assert.equal(matchesReviewSearch(r, "wenfry"), false);
});

test("sorting puts undated records last and breaks ties by stored order", () => {
  const records = [
    record({ id: "undated", rating: 3, partnerName: "Zed" }),
    record({ id: "old", rating: 5, date: "2026-10-01T10:00:00Z", partnerName: "beta" }),
    record({ id: "new", rating: 4, date: "2026-12-01T10:00:00Z", partnerName: "Alpha" }),
  ];
  const ids = (sort) => sortReviewRecords(records, sort).map((r) => r.id);
  assert.deepEqual(ids("Newest first"), ["new", "old", "undated"]);
  assert.deepEqual(ids("Oldest first"), ["old", "new", "undated"]);
  assert.deepEqual(ids("Highest rated"), ["old", "new", "undated"]);
  assert.deepEqual(ids("Lowest rated"), ["undated", "new", "old"]);
  assert.deepEqual(ids("Partner name A–Z"), ["new", "old", "undated"]);
});

test("To review offers no rating sorts", () => {
  assert.ok(!sortOptionsFor("To review").some((o) => /rated/i.test(o)));
  assert.equal(sortOptionsFor("To review")[0], "Newest completed");
  assert.equal(sortOptionsFor("Received")[0], "Newest first");
});

test("filters combine with search, and date filters exclude undated records", () => {
  const records = [
    record({ id: "a", rating: 5, partnerName: "Apex", formats: ["Workshops"], date: "2026-12-01" }),
    record({ id: "b", rating: 4, partnerName: "WenFry’s", formats: ["Product Sampling"], date: "2026-11-01" }),
    record({ id: "c", rating: 5, partnerName: "Apex", formats: [] }),
  ];
  const run = (filters, query = "") =>
    visibleReviewRecords(records, {
      query,
      filters: { ...emptyReviewFilters, ...filters },
      sort: "Newest first",
    }).map((r) => r.id);
  assert.deepEqual(run({ ratings: [5] }), ["a", "c"]);
  assert.deepEqual(run({ partners: ["Apex"] }), ["a", "c"]);
  assert.deepEqual(run({ formats: ["Product Sampling"] }), ["b"]);
  assert.deepEqual(run({ from: "2026-11-15" }), ["a"]);
  assert.deepEqual(run({ to: "2026-11-15" }), ["b"]);
  assert.deepEqual(run({ ratings: [5] }, "wenfry"), []);
  assert.equal(
    activeReviewFilterCount({ ...emptyReviewFilters, ratings: [5, 4], from: "2026-01-01" }),
    2,
  );
});

test("formats come from the collaboration scope in canonical form", () => {
  assert.deepEqual(formatsOf("Silver Tier Package · Keynote Speaker", canonicalFormat), [
    "Tier Sponsorships",
    "Keynote Speaker",
  ]);
  assert.deepEqual(formatsOf(undefined, canonicalFormat), []);
});

test("dates format without shifting a bare day, and presets name themselves", () => {
  assert.equal(formatReviewDate("2026-12-03"), "Dec 3, 2026");
  assert.equal(formatReviewDate(undefined), undefined);
  assert.equal(formatReviewDate("not a date"), undefined);
  const presets = datePresets(new Date(2026, 11, 4));
  assert.deepEqual(presets[1], { label: "Last 30 days", from: "2026-11-04", to: "2026-12-04" });
  assert.equal(
    dateSummaryLabel({ ...emptyReviewFilters, from: presets[1].from, to: presets[1].to }, presets),
    "Last 30 days",
  );
  assert.equal(dateSummaryLabel(emptyReviewFilters, presets), "Any date");
});
