import type { Collab, Doc } from "./data";

export type CollabGroup = "Current" | "Active inquiries" | "Needs my review";
export type CollabPageView = CollabGroup | Collab["status"];
export type CollaborationView = "All" | CollabPageView;

export const collaborationStatuses = [
  "Pending Review",
  "Under Partner Review",
  "Accepted",
  "Completed",
] as const satisfies readonly Collab["status"][];
export const collaborationGroups: readonly CollabGroup[] = [
  "Current",
  "Active inquiries",
  "Needs my review",
];

/** Pending alone does not say who needs to act: only received inquiries need us. */
export const needsMyReview = (c: Collab) =>
  c.status === "Pending Review" && !!c.incoming;
export const isActiveInquiry = (c: Collab) =>
  c.status === "Pending Review" || c.status === "Under Partner Review";
export const needsDocumentReview = (doc: Doc) => doc.status === "In review";

export function matchesCollabGroup(c: Collab, group: CollabGroup) {
  if (group === "Current") return c.status !== "Completed";
  if (group === "Needs my review") return needsMyReview(c);
  return isActiveInquiry(c);
}

export function matchesCollabView(c: Collab, view: CollaborationView) {
  return (
    view === "All" ||
    (collaborationGroups.includes(view as CollabGroup)
      ? matchesCollabGroup(c, view as CollabGroup)
      : c.status === view)
  );
}

/** Explicit links only: a partner may have several unrelated collaborations. */
export const reviewDocumentsFor = (c: Collab, docs: Doc[]) =>
  docs.filter(
    (d) =>
      d.collaborationId === c.id &&
      d.partnerId === c.partnerId &&
      needsDocumentReview(d),
  );

export function collaborationPriority(c: Collab, docs: Doc[]) {
  if (needsMyReview(c)) return 0;
  if (reviewDocumentsFor(c, docs).length) return 1;
  if (isActiveInquiry(c)) return 2;
  return c.status === "Accepted" ? 3 : 4;
}

function actionTime(c: Collab, docs: Doc[]) {
  const dates = needsMyReview(c)
    ? [c.createdAt]
    : reviewDocumentsFor(c, docs).map((d) => d.date);
  const timestamps = (dates.length ? dates : [c.createdAt])
    .map((date) => Date.parse(date))
    .filter(Number.isFinite);
  return timestamps.length ? Math.min(...timestamps) : null;
}

/** Dashboard convention: longest-waiting action first, then stable input order. */
export function prioritiseCollaborations(list: Collab[], docs: Doc[]) {
  return list
    .map((c, index) => ({
      c,
      index,
      rank: collaborationPriority(c, docs),
      time: actionTime(c, docs),
    }))
    .sort(
      (a, b) =>
        a.rank - b.rank ||
        (a.time ?? Infinity) - (b.time ?? Infinity) ||
        a.index - b.index,
    )
    .map(({ c }) => c);
}
