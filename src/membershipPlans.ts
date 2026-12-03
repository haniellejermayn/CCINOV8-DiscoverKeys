export const tiers = ["Free", "Pro", "Team"] as const;
export type Tier = (typeof tiers)[number];

export const membershipOfferings = ["campaigns", "promotions"] as const;
export type MembershipOffering = (typeof membershipOfferings)[number];

export function readPreferredOfferings(value: unknown): MembershipOffering[] {
  return membershipOfferings.filter(
    (offering) => Array.isArray(value) && value.includes(offering),
  );
}

export const membershipFeatures = {
  Free: [
    {
      title: "Showcase your profile",
      description: "Create an organization or company profile.",
    },
    {
      title: "Find & save partners",
      description: "Search, filter, and save potential partners.",
    },
    {
      title: "Requests & messaging",
      description: "Send collaboration requests and messages.",
    },
    {
      title: "Documents & reviews",
      description: "Access partnership documents and reviews.",
    },
  ],
  Pro: [
    {
      title: "Advanced partner matching",
      description: "Advanced partner matching and discovery.",
    },
    {
      title: "Profile & inquiry analytics",
      description: "Profile views and inquiry analytics.",
    },
    {
      title: "Reusable outreach templates",
      description: "Reusable outreach and sponsorship templates.",
    },
  ],
  Team: [
    {
      title: "Shared inbox & pipeline",
      description: "Shared inbox and collaboration pipeline.",
    },
    {
      title: "Team roles & permissions",
      description: "Team roles and access controls.",
    },
    {
      title: "Shared agreements & history",
      description: "Shared agreement library and activity history.",
    },
  ],
} satisfies Record<Tier, { title: string; description: string }[]>;

export const membershipPlans = {
  Free: {
    price: "Free to use",
    audience:
      "For student organizations and companies starting to build partnerships.",
    includes: "Core partnership tools",
    features: [
      "Organization or company profile",
      "Partner discovery, filters, and saved partners",
      "Collaboration requests and messaging",
      "Partnership documents and reviews",
    ],
  },
  Pro: {
    price: "Pricing pending",
    audience:
      "A proposed subscription for companies that run campus partnerships throughout the year.",
    includes: "Everything in Free, plus planned tools",
    features: [
      "Advanced partner matching and discovery",
      "Profile views and inquiry analytics",
      "Reusable outreach and sponsorship templates",
    ],
  },
  Team: {
    price: "Pricing pending",
    audience:
      "A proposed subscription for company teams coordinating several campus campaigns.",
    includes: "Everything in Pro, plus planned tools",
    features: [
      "Shared inbox and collaboration pipeline",
      "Team roles and access controls",
      "Shared agreement library and activity history",
    ],
  },
} satisfies Record<
  Tier,
  {
    price: string;
    audience: string;
    includes: string;
    features: string[];
  }
>;

export function readPreferredTier(value: unknown): Tier | undefined {
  return tiers.find((tier) => tier === value);
}
