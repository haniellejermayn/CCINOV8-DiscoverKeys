// Public profile popup: portfolio tabs and in-modal profile history.
// Type-only import keeps this module runnable by `node --test` directly.
import type { Partner } from "./data";

/** Public-facing portfolio statuses, in tab order. */
export const portfolioStatuses = ["completed", "upcoming"] as const;
export type PortfolioStatus = (typeof portfolioStatuses)[number];
export type PortfolioTab = "all" | PortfolioStatus;

export type PortfolioRecord = {
  audience: string;
  completed: readonly [title: string, context: string, description: string];
  upcoming: readonly [title: string, context: string, description: string];
};

export type PortfolioEntry = {
  key: string;
  status: PortfolioStatus;
  title: string;
  /** Collaborator name (completed) or timing (upcoming). */
  context: string;
  description: string;
  /** Public profile of the collaborator named in `context`, when one exists. */
  collaborator?: Partner;
};

/** Finds a listed company or student organization by its display name. */
export function partnerNamed(
  name: string,
  list: readonly Partner[],
): Partner | undefined {
  const wanted = name.trim().toLocaleLowerCase();
  return list.find((partner) => partner.name.toLocaleLowerCase() === wanted);
}

export function portfolioEntries(
  record: PortfolioRecord | undefined,
  list: readonly Partner[],
): PortfolioEntry[] {
  if (!record) return [];
  return portfolioStatuses.map((status) => {
    const [title, context, description] = record[status];
    return {
      key: status,
      status,
      title,
      context,
      description,
      collaborator:
        status === "completed" ? partnerNamed(context, list) : undefined,
    };
  });
}

/** Tabs with their counts; status tabs without entries are left out. */
export function portfolioTabs(entries: readonly PortfolioEntry[]) {
  const tabs: { tab: PortfolioTab; count: number }[] = [
    { tab: "all", count: entries.length },
  ];
  for (const status of portfolioStatuses) {
    const count = entries.filter((entry) => entry.status === status).length;
    if (count) tabs.push({ tab: status, count });
  }
  return tabs;
}

export function filterPortfolio(
  entries: readonly PortfolioEntry[],
  tab: PortfolioTab,
) {
  return tab === "all"
    ? [...entries]
    : entries.filter((entry) => entry.status === tab);
}

/** A profile the viewer can return to, with where they left it. */
export type ProfileVisit = {
  partnerId: string;
  tab: PortfolioTab;
  /** Portfolio list and whole-body scroll (compact layout scrolls the body). */
  scroll: { list: number; body: number };
};

export function pushVisit(
  history: readonly ProfileVisit[],
  visit: ProfileVisit,
): ProfileVisit[] {
  return [...history, visit];
}

export function popVisit(history: readonly ProfileVisit[]) {
  return {
    visit: history.at(-1),
    history: history.slice(0, -1),
  };
}
