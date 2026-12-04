import test from "node:test";
import assert from "node:assert/strict";
import {
  activeOpportunityRefinements,
  audienceRangeLabel,
  audienceSize,
  emptyOpportunityRefinements,
  eventMonthKey,
  filterOpportunities,
  opportunityHeading,
  sortOpportunities,
  suggestedOpportunities,
  timingOptions,
} from "../src/opportunityDiscoveryLogic.ts";
import { mediaThumbnail, recentlySaved } from "../src/discoverLogic.ts";
import { opportunitySamples, requestPartners } from "../src/data.ts";

const partnerOf = (id) => requestPartners.find((partner) => partner.id === id);
const base = {
  query: "",
  filters: emptyOpportunityRefinements,
  savedOnly: false,
  saved: [],
  ownId: "aud",
  partnerOf,
};
const ids = (list) => list.map((post) => post.id);
const withFilters = (filters) => ({
  ...base,
  filters: { ...emptyOpportunityRefinements, ...filters },
});

test("posted by narrows to companies, student organizations or my posts", () => {
  const companies = filterOpportunities(
    opportunitySamples,
    withFilters({ postedBy: "Companies" }),
  );
  assert.ok(companies.every((post) => partnerOf(post.partnerId).type === "Company"));
  assert.deepEqual(
    ids(filterOpportunities(opportunitySamples, withFilters({ postedBy: "My posts" }))),
    ["hackathon"],
  );
});

test("search covers the post and the posting organization", () => {
  const byOrg = filterOpportunities(opportunitySamples, { ...base, query: "apex cloud" });
  assert.deepEqual(ids(byOrg), ["cloud-lab"]);
  const byVenue = filterOpportunities(opportunitySamples, {
    ...base,
    query: "innovation hall",
  });
  assert.deepEqual(ids(byVenue), ["hackathon"]);
});

test("format and event date filters use stored values", () => {
  const workshops = filterOpportunities(
    opportunitySamples,
    withFilters({ formats: ["Workshops"] }),
  );
  assert.deepEqual(ids(workshops).sort(), ["cloud-lab", "media"]);
  const april = filterOpportunities(
    opportunitySamples,
    withFilters({ timings: ["April 2027"] }),
  );
  assert.deepEqual(ids(april), ["green"]);
});

test("audience size reads the number at the start of the audience text", () => {
  assert.deepEqual(audienceSize("180 student builders · AUD Innovation Hall"), {
    min: 180,
    max: 180,
  });
  assert.deepEqual(audienceSize("40–60 computing and design students"), {
    min: 40,
    max: 60,
  });
  assert.deepEqual(audienceSize("1,100 students · Three campus venues"), {
    min: 1100,
    max: 1100,
  });
  assert.equal(audienceSize("Open to everyone"), undefined);
  const large = filterOpportunities(
    opportunitySamples,
    withFilters({ minAudience: "1000", maxAudience: "" }),
  );
  assert.deepEqual(ids(large), ["green"]);
  const small = filterOpportunities(
    opportunitySamples,
    withFilters({ minAudience: "0", maxAudience: "49" }),
  );
  assert.deepEqual(ids(small).sort(), ["cloud-lab", "media"]);
  assert.equal(
    audienceRangeLabel({ ...emptyOpportunityRefinements, minAudience: "50", maxAudience: "199" }),
    "50–199 people",
  );
});

test("active refinement count includes posted by and audience range", () => {
  assert.equal(activeOpportunityRefinements(emptyOpportunityRefinements), 0);
  assert.equal(
    activeOpportunityRefinements({
      ...emptyOpportunityRefinements,
      postedBy: "Companies",
      formats: ["Workshops"],
      timings: ["March 2027"],
      minAudience: "10",
    }),
    4,
  );
});

test("saved opportunities are a separate collection", () => {
  const saved = filterOpportunities(opportunitySamples, {
    ...base,
    savedOnly: true,
    saved: ["green", "nope"],
  });
  assert.deepEqual(ids(saved), ["green"]);
  assert.deepEqual(ids(recentlySaved(["media", "nope", "green"], opportunitySamples)), [
    "green",
    "media",
  ]);
});

test("event dates parse month names and sort with free text last", () => {
  assert.equal(eventMonthKey("March 2027"), 2027 * 12 + 2);
  assert.equal(eventMonthKey("Mar 2027"), 2027 * 12 + 2);
  assert.equal(eventMonthKey("2027-03"), 2027 * 12 + 2);
  assert.equal(eventMonthKey("Spring term"), undefined);
  const list = [
    ...opportunitySamples,
    { ...opportunitySamples[0], id: "tbd", timing: "Spring term" },
  ];
  assert.deepEqual(ids(sortOpportunities(list, "Earliest event date")), [
    "hackathon",
    "cloud-lab",
    "media",
    "green",
    "tbd",
  ]);
  assert.deepEqual(ids(sortOpportunities(list, "Latest event date")).slice(0, 1), [
    "green",
  ]);
  assert.equal(ids(sortOpportunities(list, "Latest event date")).at(-1), "tbd");
  assert.deepEqual(timingOptions(list), [
    "February 2027",
    "March 2027",
    "April 2027",
    "Spring term",
  ]);
});

test("latest posted puts newer browser posts first, then samples in order", () => {
  const older = { ...opportunitySamples[1], id: "older", postedAt: "2026-11-01T10:00:00Z" };
  const newer = { ...opportunitySamples[1], id: "newer", postedAt: "2026-12-01T10:00:00Z" };
  assert.deepEqual(
    ids(sortOpportunities([older, ...opportunitySamples, newer], "Latest posted")),
    ["newer", "older", ...ids(opportunitySamples)],
  );
});

test("suggestions match the organization's formats and skip own, saved and targeted", () => {
  const options = {
    formats: ["Workshops"],
    ownId: "aud",
    saved: ["media"],
    savedOnly: false,
    targeted: false,
  };
  assert.deepEqual(ids(suggestedOpportunities(opportunitySamples, options)), ["cloud-lab"]);
  assert.deepEqual(
    suggestedOpportunities(opportunitySamples, { ...options, targeted: true }),
    [],
  );
  assert.deepEqual(
    suggestedOpportunities(opportunitySamples, { ...options, savedOnly: true }),
    [],
  );
});

test("headings and media thumbnails", () => {
  assert.equal(opportunityHeading({ savedOnly: false, query: "", refinements: 0 }), "Explore opportunities");
  assert.equal(opportunityHeading({ savedOnly: true, query: "x", refinements: 1 }), "Saved opportunities");
  assert.equal(opportunityHeading({ savedOnly: false, query: "", refinements: 2 }), "Matching opportunities");
  assert.equal(mediaThumbnail([]), undefined);
  assert.equal(
    mediaThumbnail([
      { type: "video", src: "v.mp4", poster: "p.jpg" },
      { type: "image", src: "a.jpg" },
    ]),
    "a.jpg",
  );
});
