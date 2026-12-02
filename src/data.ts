import type { Tier } from "./membershipPlans";

export const partnershipFormats = [
  "Hackathon Title",
  "Workshops",
  "In-Kind Products",
  "Cash Grants",
  "Tier Sponsorships",
  "Product Sampling",
  "Keynote Speaker",
] as const;

export function canonicalFormat(scope: string): string {
  if (/(?:silver|bronze) tier package/i.test(scope)) return "Tier Sponsorships";
  if (/keynote speakers?/i.test(scope)) return "Keynote Speaker";
  return scope;
}

export type Partner = {
  id: string;
  name: string;
  type: "Company" | "Student organization";
  industry: string;
  description: string;
  formats: string[];
  rating: number;
  reviews: number;
  verified: boolean;
  initials: string;
  demoStudentReach?: number;
};
// Names, visible descriptions, scores and scopes transcribed from the user's Canva.
// Student reach figures are estimates.
export const partners: Partner[] = [
  {
    id: "apex",
    name: "Apex Cloud Solutions",
    type: "Company",
    industry: "Technology & Software",
    description: "Hackathon 2026 Title Sponsor",
    formats: ["Silver Tier Package", "Keynote Speaker"],
    rating: 4.9,
    reviews: 0,
    verified: false,
    initials: "AC",
  },
  {
    id: "wenfrys",
    name: "WenFry’s",
    type: "Company",
    industry: "Food & Beverage",
    description: "Finals Week Break Station",
    formats: ["In-Kind Products", "Product Sampling"],
    rating: 4.9,
    reviews: 0,
    verified: false,
    initials: "W",
  },
  {
    id: "saige",
    name: "Saige Systems",
    type: "Company",
    industry: "Technology & Software",
    description: "Tech Talks Summit 2026",
    formats: ["Bronze Tier Package", "2 Keynote Speakers"],
    rating: 4.9,
    reviews: 0,
    verified: false,
    initials: "SS",
  },
  {
    id: "confidently",
    name: "Confidently U Inc.",
    type: "Company",
    industry: "Media & Creatives",
    description: "Connect with Bianca Rice about your next collaboration.",
    formats: ["Workshops", "Tier Sponsorships"],
    rating: 4.9,
    reviews: 0,
    verified: false,
    initials: "CU",
  },
  {
    id: "bytebuilders",
    name: "ByteBuilders Society",
    type: "Student organization",
    industry: "Technology & Software",
    description:
      "A student-led technology organization focused on coding, web development, and digital innovation.",
    formats: [
      "Hackathon Title",
      "In-Kind Products",
      "Workshops",
      "Tier Sponsorships",
    ],
    rating: 4.9,
    reviews: 24,
    verified: true,
    initials: "BB",
    demoStudentReach: 5200,
  },
  {
    id: "spotlight",
    name: "Spotlight Media Guild",
    type: "Student organization",
    industry: "Media & Creatives",
    description:
      "Creates digital content and covers student events through photography and video production.",
    formats: ["Workshops", "Cash Grants", "Tier Sponsorships"],
    rating: 4.9,
    reviews: 20,
    verified: true,
    initials: "SM",
    demoStudentReach: 2700,
  },
  {
    id: "greensteps",
    name: "GreenSteps Initiative",
    type: "Student organization",
    industry: "Environmental & Sustainability",
    description:
      "Promotes sustainable habits through campus campaigns, recycling drives, and community projects.",
    formats: ["Workshops", "In-Kind Products", "Tier Sponsorships"],
    rating: 4.9,
    reviews: 18,
    verified: true,
    initials: "GI",
    demoStudentReach: 1100,
  },
  {
    id: "creativhive",
    name: "CreativHive",
    type: "Student organization",
    industry: "Media & Creatives",
    description:
      "Brings together student artists, designers, photographers, and content creators.",
    formats: ["Tier Sponsorships", "Workshops", "In-Kind Products"],
    rating: 4.8,
    reviews: 56,
    verified: true,
    initials: "CH",
    demoStudentReach: 340,
  },
];
export type Collab = {
  id: string;
  partnerId: string;
  program: string;
  scope: string;
  status: "Pending Review" | "Under Partner Review" | "Accepted" | "Completed";
  message: string;
  createdAt: string;
};
export type Message = {
  id: string;
  partnerId: string;
  body: string;
  mine: boolean;
  time: string;
};
export type Doc = {
  id: string;
  name: string;
  partnerId: string;
  status: "In review" | "Signed" | "Draft";
  date: string;
  content: string;
};
export type Review = {
  id: string;
  partnerId: string;
  rating: number;
  body: string;
  author: string;
};
export type DemoState = {
  version: 1;
  saved: string[];
  collabs: Collab[];
  messages: Message[];
  docs: Doc[];
  reviews: Review[];
  profile: {
    name: string;
    role: string;
    organization: string;
    email: string;
    bio: string;
    organizationBio?: string;
    partnershipGoals?: string;
    partnershipFormats?: string[];
  };
  preferredTier?: Tier;
};
const legacyAgreementContent =
  "Illustrative local demo document.\n\nSubmit Signed MOA to Apex Cloud\nHackathon 2026 contractual sponsorship\nDue Nov. 20, 2026\n\nReplace this sample with your approved agreement before real use.";

export const seed: DemoState = {
  version: 1,
  saved: [],
  collabs: [
    {
      id: "c1",
      partnerId: "apex",
      program: "Hackathon 2026 Title Sponsor",
      scope: "Silver Tier Package · Keynote Speaker",
      status: "Pending Review",
      message: "Hackathon 2026 contractual sponsorship",
      createdAt: "2026-11-18",
    },
    {
      id: "c2",
      partnerId: "wenfrys",
      program: "Finals Week Break Station",
      scope: "In-Kind (Php 5000 value) · Product Sampling",
      status: "Accepted",
      message: "Finals week partnership",
      createdAt: "2026-11-16",
    },
    {
      id: "c3",
      partnerId: "saige",
      program: "Tech Talks Summit 2026",
      scope: "Bronze Tier Package · 2 Keynote Speakers",
      status: "Under Partner Review",
      message: "Tech Talks partnership",
      createdAt: "2026-11-15",
    },
  ],
  messages: [
    {
      id: "m1",
      partnerId: "confidently",
      body: "We reviewed your proposal…",
      mine: false,
      time: "18m ago",
    },
  ],
  docs: [
    {
      id: "d1",
      name: "Hackathon 2026 — MOA",
      partnerId: "apex",
      status: "In review",
      date: "2026-11-20",
      content:
        "Hackathon 2026 contractual sponsorship\n\nNext step: submit the signed MOA to Apex Cloud Solutions.\nDue: November 20, 2026.",
    },
  ],
  reviews: [],
  profile: {
    name: "Claudia Alves",
    role: "Director of Corporate Partnerships",
    organization: "AUD Student Council",
    email: "",
    bio: "",
    organizationBio: "",
  },
};
const KEY = "discoverkeys-demo-v1";
export function loadState(): { state: DemoState; error: string } {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { state: structuredClone(seed), error: "" };
    const d = JSON.parse(raw);
    if (
      d.version !== 1 ||
      !Array.isArray(d.collabs) ||
      !Array.isArray(d.saved) ||
      !Array.isArray(d.messages) ||
      !Array.isArray(d.docs) ||
      !Array.isArray(d.reviews) ||
      !d.profile ||
      typeof d.profile.name !== "string"
    )
      throw Error();
    const initialAgreement = seed.docs[0];
    const state: DemoState = d;
    state.profile.organizationBio ??= state.profile.bio;
    state.docs = state.docs.map((doc) =>
      doc?.id === initialAgreement.id && doc.content === legacyAgreementContent
        ? { ...doc, content: initialAgreement.content }
        : doc,
    );
    return { state, error: "" };
  } catch {
    return {
      state: structuredClone(seed),
      error:
        "Saved changes could not be opened. The workspace has loaded its starting data.",
    };
  }
}
export function persist(state: DemoState): string {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    return "";
  } catch {
    return "Your browser could not save this change. Keep this tab open or allow local storage.";
  }
}
export const byId = (id: string) => partners.find((p) => p.id === id)!;
