import type { Tier } from "./membershipPlans";

/** The demo stores plan preferences, not paid subscriptions. Add-ons are independent. */
export function dashboardUpgrade(
  preferredTier: unknown,
): Exclude<Tier, "Free"> | undefined {
  switch (preferredTier) {
    case "Pro":
      return "Team";
    case "Team":
      return undefined;
    default:
      return "Pro";
  }
}
