import type { Collab, Doc } from "./data";

export type DocFilter = "All" | Doc["status"];
export const documentSorts = ["Priority", "Newest first", "Name A–Z"] as const;
export type DocSort = (typeof documentSorts)[number];

/** Work that needs attention first: in review, then drafts, then signed. */
export const documentStatusRank: Record<Doc["status"], number> = {
  "In review": 0,
  Draft: 1,
  Signed: 2,
};

/** Explicit links only, matching the Collaborations page convention. */
export const linkedCollaboration = (doc: Doc, collabs: Collab[]) =>
  doc.collaborationId
    ? collabs.find(
        (c) => c.id === doc.collaborationId && c.partnerId === doc.partnerId,
      )
    : undefined;

const time = (date: string) => Date.parse(date) || 0;

export function filterDocuments(
  docs: Doc[],
  {
    query = "",
    filter = "All",
    sort = "Priority",
    collabs = [],
    partnerName = () => "",
  }: {
    query?: string;
    filter?: DocFilter;
    sort?: DocSort;
    collabs?: Collab[];
    partnerName?: (doc: Doc) => string;
  } = {},
) {
  const q = query.trim().toLowerCase();
  return docs
    .map((doc, index) => ({ doc, index }))
    .filter(({ doc }) => filter === "All" || doc.status === filter)
    .filter(
      ({ doc }) =>
        !q ||
        [
          doc.name,
          partnerName(doc),
          doc.kind,
          linkedCollaboration(doc, collabs)?.program,
        ]
          .join(" ")
          .toLowerCase()
          .includes(q),
    )
    .sort(
      (a, b) =>
        (sort === "Name A–Z"
          ? a.doc.name.localeCompare(b.doc.name)
          : sort === "Newest first"
            ? time(b.doc.date) - time(a.doc.date)
            : documentStatusRank[a.doc.status] -
                documentStatusRank[b.doc.status] ||
              time(b.doc.date) - time(a.doc.date)) || a.index - b.index,
    )
    .map(({ doc }) => doc);
}
