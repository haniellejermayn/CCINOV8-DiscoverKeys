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

/** Linked drafts still being prepared for this collaboration. */
const draftDocumentsFor = (c: Collab, docs: Doc[]) =>
  docs.filter(
    (d) =>
      d.collaborationId === c.id &&
      d.partnerId === c.partnerId &&
      d.status === "Draft",
  );

export type CollabUrgency = {
  /**
   * 1 documents to review · 2 request to answer · 3 other task of ours ·
   * 5 waiting on the partner · 6 accepted, nothing pending · 7 completed.
   * (4, "partner reviewing a document", is not representable: documents
   * carry no reviewer, so an "In review" document is treated as ours, as
   * elsewhere in the app.) No due dates exist, so there is no overdue tier.
   */
  rank: number;
  /** Short next step for the signed-in account, when it has one. */
  action?: string;
};

/**
 * Urgency for the signed-in account. Each persona has its own workspace and
 * `incoming` marks requests sent to it, so this is already relative to the
 * current user. Uses documents and reviews, not the status label alone.
 */
export function collaborationUrgency(
  c: Collab,
  docs: Doc[],
  hasReview?: (c: Collab) => boolean,
): CollabUrgency {
  const reviews = reviewDocumentsFor(c, docs).length;
  if (reviews)
    return {
      rank: 1,
      action: reviews === 1 ? "Review document" : `Review ${reviews} documents`,
    };
  if (needsMyReview(c)) return { rank: 2, action: "Respond to request" };
  if (c.status !== "Completed" && draftDocumentsFor(c, docs).length)
    return { rank: 3, action: "Finish draft document" };
  if (c.status === "Completed" && hasReview && !hasReview(c))
    return { rank: 3, action: "Write a review" };
  if (isActiveInquiry(c)) return { rank: 5 };
  return { rank: c.status === "Accepted" ? 6 : 7 };
}

export function collaborationPriority(c: Collab, docs: Doc[]) {
  return collaborationUrgency(c, docs).rank;
}

const timeOf = (date?: string) => {
  const t = date ? Date.parse(date) : NaN;
  return Number.isFinite(t) ? t : null;
};

function actionTime(c: Collab, docs: Doc[], rank: number) {
  const dates =
    rank === 1
      ? reviewDocumentsFor(c, docs).map((d) => d.date)
      : rank === 3
        ? [...draftDocumentsFor(c, docs).map((d) => d.date), c.completedAt ?? ""]
        : [c.createdAt];
  const times = dates.map(timeOf).filter((t): t is number => t !== null);
  if (times.length) return Math.min(...times);
  return timeOf(c.createdAt);
}

/** Latest known activity: creation, completion, or a linked document's date. */
export function lastUpdated(c: Collab, docs: Doc[]) {
  const times = [
    c.createdAt,
    c.completedAt,
    ...docs
      .filter((d) => d.collaborationId === c.id && d.partnerId === c.partnerId)
      .map((d) => d.date),
  ]
    .map(timeOf)
    .filter((t): t is number => t !== null);
  return times.length ? Math.max(...times) : null;
}

export const collaborationSorts = [
  "Priority",
  "Recently updated",
  "Newest",
  "Oldest",
] as const;
export type CollaborationSort = (typeof collaborationSorts)[number];

/** Priority: most urgent tier first, then longest-waiting action, then input order. */
export function prioritiseCollaborations(
  list: Collab[],
  docs: Doc[],
  hasReview?: (c: Collab) => boolean,
) {
  return sortCollaborations(list, docs, "Priority", hasReview);
}

export function sortCollaborations(
  list: Collab[],
  docs: Doc[],
  sort: CollaborationSort,
  hasReview?: (c: Collab) => boolean,
) {
  const rows = list.map((c, index) => {
    const rank = collaborationUrgency(c, docs, hasReview).rank;
    return {
      c,
      index,
      rank,
      action: actionTime(c, docs, rank),
      created: timeOf(c.createdAt),
      updated: lastUpdated(c, docs),
    };
  });
  // Missing dates sort last in every order.
  const asc = (a: number | null, b: number | null) => (a ?? Infinity) - (b ?? Infinity);
  const desc = (a: number | null, b: number | null) => (b ?? -Infinity) - (a ?? -Infinity);
  return rows
    .sort(
      (a, b) =>
        (sort === "Priority"
          ? a.rank - b.rank || asc(a.action, b.action)
          : sort === "Recently updated"
            ? desc(a.updated, b.updated)
            : sort === "Newest"
              ? desc(a.created, b.created)
              : asc(a.created, b.created)) || a.index - b.index,
    )
    .map(({ c }) => c);
}
