import type { MembershipOffering, Tier } from "./membershipPlans";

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
    description:
      "A cloud infrastructure company that supports campus builders with credits, mentors, and hands-on engineering workshops.",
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
    description:
      "A local food brand that supplies snack stations and product sampling for campus events.",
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
    description:
      "A software consultancy that brings engineers and practical technical talks to student communities.",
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
    description:
      "A creative communications team that partners with student media groups on workshops and campus campaigns.",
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

const studentCouncil: Partner = {
  id: "aud",
  name: "AUD Student Council",
  type: "Student organization",
  industry: "Technology & Software",
  description:
    "The student-led AUD council connects campus programs with industry mentors and event partners.",
  formats: ["Hackathon Title", "Tier Sponsorships", "Workshops"],
  rating: 4.9,
  reviews: 12,
  verified: true,
  initials: "AUD",
  demoStudentReach: 4200,
};

export const requestPartners = [...partners, studentCouncil];

export const personas = {
  student: {
    partnerId: "aud",
    label: "Student organization",
    name: "Claudia Alves",
    organization: "AUD Student Council",
    discover: "Companies",
  },
  company: {
    partnerId: "apex",
    label: "Company",
    name: "Cynthia Ethans",
    organization: "Apex Cloud Solutions",
    discover: "Student organizations",
  },
} as const;
export type Persona = keyof typeof personas;

/** Promotional media shown in Discover cards (partner showcases, opportunity posts). */
export type MediaItem = {
  type: "image" | "video";
  src: string;
  /** Still frame for a video; also used as the static thumbnail. */
  poster?: string;
  alt?: string;
};

export type Opportunity = {
  id: string;
  partnerId: string;
  title: string;
  format: string;
  timing: string;
  audience: string;
  description: string;
  /** Optional promotional media; the first item is the cover. */
  media?: MediaItem[];
  /** When the post was published in this browser (ISO). Seeded samples have none. */
  postedAt?: string;
};

export const opportunitySamples: Opportunity[] = [
  {
    id: "hackathon",
    partnerId: "aud",
    title: "Campus Buildathon · Title sponsor",
    format: "Hackathon Title",
    timing: "February 2027",
    audience: "180 student builders · AUD Innovation Hall",
    description:
      "Help student teams build and pitch prototypes in a two-day campus hackathon. We’re looking for cloud credits, two technical mentors, and a sponsor representative for the final judging panel.",
  },
  {
    id: "cloud-lab",
    partnerId: "apex",
    title: "Cloud Launch Lab",
    format: "Workshops",
    timing: "March 2027",
    audience: "40–60 computing and design students",
    description:
      "Apex is seeking a student society to co-host a hands-on deployment workshop. We’ll supply two engineers, starter cloud credits, and a reusable lab for first-time builders.",
  },
  {
    id: "green",
    partnerId: "greensteps",
    title: "Refill Week · Campus partner call",
    format: "In-Kind Products",
    timing: "April 2027",
    audience: "1,100 students · Three campus venues",
    description:
      "Help us make refill stations visible during Earth Month. We’re looking for reusable bottles, signage support, and a partner interested in sharing the campaign’s waste-reduction results.",
  },
  {
    id: "media",
    partnerId: "confidently",
    title: "Campus Storytelling Studio",
    format: "Workshops",
    timing: "March 2027",
    audience: "30 student photographers and editors",
    description:
      "Co-produce a practical storytelling session with a student media team. Confidently U will provide a producer and an editorial brief, while the student team leads a campus photo essay.",
  },
];

const POST_KEY = "discoverkeys-demo-posts";

export function loadPosts(): Opportunity[] {
  try {
    const posts = JSON.parse(localStorage.getItem(POST_KEY) ?? "[]");
    if (!Array.isArray(posts)) return [];
    // Posts saved before media existed have no `media`; drop malformed items.
    return posts
      .filter((post) => post && typeof post.id === "string")
      .map((post: Opportunity) =>
        Array.isArray(post.media)
          ? {
              ...post,
              media: post.media.filter(
                (item) => item && typeof item.src === "string",
              ),
            }
          : { ...post, media: undefined },
      );
  } catch {
    return [];
  }
}

export function savePosts(posts: Opportunity[]): boolean {
  try {
    localStorage.setItem(POST_KEY, JSON.stringify(posts));
    return true;
  } catch {
    return false;
  }
}

export type Collab = {
  id: string;
  partnerId: string;
  program: string;
  scope: string;
  status: "Pending Review" | "Under Partner Review" | "Accepted" | "Completed";
  message: string;
  createdAt: string;
  /** Day the collaboration was marked Completed. Absent on older saves and samples. */
  completedAt?: string;
  incoming?: boolean;
};
export type Message = {
  id: string;
  partnerId: string;
  body: string;
  mine: boolean;
  time: string;
  /** ISO timestamp. Absent on older saves, which only kept the `time` label. */
  sentAt?: string;
  /** Set once the recipient has viewed the conversation. Unset means unread. */
  read?: boolean;
};
/**
 * Personal inbox reminders for one conversation. These never change a
 * message's `read` state; they only affect this workspace's inbox badge.
 */
export type ConversationMark = {
  /** Manual "Mark as unread" count shown on top of real unread messages. */
  markedUnread?: number;
  /** Unread count immediately before the conversation was last read. */
  lastUnread?: number;
  /** First unread message id at that moment, for the "New messages" line. */
  lastUnreadFrom?: string;
};
export type Doc = {
  id: string;
  name: string;
  partnerId: string;
  /** Optional: partner identity alone cannot identify a collaboration. */
  collaborationId?: string;
  status: "In review" | "Signed" | "Draft";
  date: string;
  content: string;
  kind?: string;
  summary?: string;
};
export type Review = {
  id: string;
  partnerId: string;
  collaborationId?: string;
  rating: number;
  body: string;
  author: string;
  program?: string;
  authorRole?: string;
  /** ISO timestamp of when the review was saved. Absent on sample reviews. */
  createdAt?: string;
};
export type DemoState = {
  version: 1;
  /** Saved partner ids. */
  saved: string[];
  /** Saved opportunity ids, kept apart from saved partners. Absent in older saves. */
  savedOpportunities?: string[];
  collabs: Collab[];
  messages: Message[];
  /** Per-partner inbox reminders. Absent in older saves. */
  conversationMarks?: Record<string, ConversationMark>;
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
  preferredOfferings?: MembershipOffering[];
};
const legacyAgreementContent =
  "Illustrative local demo document.\n\nSubmit Signed MOA to Apex Cloud\nHackathon 2026 contractual sponsorship\nDue Nov. 20, 2026\n\nReplace this sample with your approved agreement before real use.";
const initialAgreementContent =
  "Hackathon 2026 contractual sponsorship\n\nNext step: submit the signed MOA to Apex Cloud Solutions.\nDue: November 20, 2026.";

const hackathonAgreement = {
  id: "d1",
  collaborationId: "c1",
  name: "Campus Buildathon — MOA",
  partnerId: "apex",
  status: "In review",
  date: "2026-11-20",
  kind: "Memorandum of agreement",
  summary:
    "Silver-tier sponsorship, cloud credits, and campus mentoring for an on-campus build weekend.",
  content: [
    "01. Purpose\nAUD Student Council and Apex Cloud Solutions will support the February Campus Buildathon, a two-day event for up to 180 student builders.",
    "02. Partner commitments\nApex will provide cloud credits for up to 30 teams, two technical mentors, and a keynote speaker. The council will manage registration, venue operations, and sponsor recognition in the event program.",
    "03. Follow-up\nWithin two weeks of the event, the council will share attendance, project submissions, and lessons from the mentoring sessions. The final agreement is pending review by both demo parties.",
  ].join("\n\n"),
} satisfies Doc;

const campusCloudOfficeHours = {
  id: "sample-campus-cloud-office-hours",
  partnerId: personas.company.partnerId,
  program: "Campus Cloud Office Hours",
  scope: "Workshops",
  status: "Completed",
  message:
    "Apex mentors helped student teams troubleshoot their deployments. The council shared the troubleshooting notes with teams preparing their demos.",
  createdAt: "2026-10-29",
} satisfies Collab;

const reviewDemoCollaborations = {
  student: campusCloudOfficeHours,
  company: {
    ...campusCloudOfficeHours,
    partnerId: personas.student.partnerId,
    incoming: true,
  },
} satisfies Record<Persona, Collab>;

export const seed: DemoState = {
  version: 1,
  saved: [],
  collabs: [
    {
      id: "c1",
      partnerId: "apex",
      program: "Campus Buildathon · Title sponsor",
      scope: "Silver Tier Package · Keynote Speaker",
      status: "Pending Review",
      message:
        "We’re looking for cloud credits and a keynote mentor for our student hackathon. Could Apex confirm the Silver package and the support available to up to 30 teams?",
      createdAt: "2026-11-18",
    },
    {
      id: "c2",
      partnerId: "wenfrys",
      program: "Finals Week Break Station",
      scope: "In-Kind (Php 5000 value) · Product Sampling",
      status: "Accepted",
      message:
        "Thanks for offering the snack station. We’ve reserved the student commons for two afternoon sessions and can share the delivery map with your team.",
      incoming: true,
      createdAt: "2026-11-16",
    },
    {
      id: "c3",
      partnerId: "saige",
      program: "Tech Talks Summit 2026",
      scope: "Bronze Tier Package · 2 Keynote Speakers",
      status: "Under Partner Review",
      message:
        "We’d like two engineers to speak about building a first production app. Our student committee can share a draft agenda and audience profile this week.",
      createdAt: "2026-11-15",
    },
    {
      id: "c4",
      partnerId: "apex",
      program: "Cloud Foundations Day",
      scope: "Workshops",
      status: "Completed",
      message:
        "The campus lab brought 58 students together for their first guided cloud deployment.",
      createdAt: "2026-10-16",
    },
    reviewDemoCollaborations.student,
  ],
  messages: [
    {
      id: "m1",
      partnerId: "confidently",
      body: "We reviewed your workshop proposal. Could you share the expected group size so we can plan the hands-on activity?",
      mine: false,
      time: "18m ago",
    },
  ],
  docs: [
    hackathonAgreement,
    {
      id: "d2",
      collaborationId: "c2",
      name: "Finals Week Break Station — Agreement",
      partnerId: "wenfrys",
      status: "Signed",
      date: "2026-11-18",
      kind: "In-kind sponsorship",
      summary:
        "Two campus snack stations with product sampling and allergen signage.",
      content:
        "01. Contribution\nWenFry’s will provide up to PHP 5,000 in snacks and staff two afternoon sampling sessions at the student commons.\n\n02. Campus logistics\nAUD Student Council will provide tables, water, student volunteers, and clean-up. WenFry’s will supply ingredient and allergen information for display.\n\n03. Follow-up\nThe council will share a short attendance and feedback recap with the partner.",
    },
    {
      id: "d3",
      collaborationId: "c3",
      name: "Tech Talks Summit — Speaker brief",
      partnerId: "saige",
      status: "Draft",
      date: "2026-11-16",
      kind: "Speaker brief",
      summary: "Draft talk outline and run of show for two industry speakers.",
      content:
        "01. Session format\nTwo 25-minute talks will introduce practical software development to early-year computing students. A moderated Q&A will close the session.\n\n02. Materials\nSpeakers will share titles, short biographies, and slides with the student committee before the schedule is confirmed.",
    },
  ],
  reviews: [
    {
      id: "r1",
      partnerId: "apex",
      rating: 5,
      author: "Claudia Alves",
      authorRole: "AUD Student Council",
      program: "Cloud Foundations Day",
      body: "Apex’s mentors stayed through the final lab and helped teams debug their first deployments. We had 58 students take part, and the starter materials made it easy for our volunteers to run the session.",
    },
    {
      id: "r2",
      partnerId: "wenfrys",
      rating: 5,
      author: "Mara Santos",
      authorRole: "AUD events committee",
      program: "Finals Week Break Station",
      body: "The team arrived early, labelled allergens clearly, and stayed flexible when we moved the second station indoors. The handoff was easy for our volunteers.",
    },
    {
      id: "r3",
      partnerId: "saige",
      rating: 4,
      author: "Liam Cruz",
      authorRole: "AUD technology committee",
      program: "Career Tech Roundtable",
      body: "The engineers made the discussion practical with examples students could use. Getting the speaker notes a few days earlier would make our next event easier to prepare.",
    },
  ],
  profile: {
    name: "Claudia Alves",
    role: "Director of Corporate Partnerships",
    organization: "AUD Student Council",
    email: "",
    bio: "I coordinate sponsorships and industry partnerships for student-led campus programs, from technical workshops to multi-day hackathons.",
    organizationBio: studentCouncil.description,
    partnershipGoals:
      "Connect students with industry mentors and practical projects. We’re currently looking for a title sponsor for Campus Buildathon.",
    partnershipFormats: studentCouncil.formats,
  },
};

const companySeed: DemoState = {
  version: 1,
  saved: [],
  profile: {
    name: personas.company.name,
    role: "Marketing Representative",
    organization: personas.company.organization,
    email: "",
    bio: "I develop campus partnerships that help early-career builders learn cloud engineering through hands-on work.",
    organizationBio: partners[0].description,
    partnershipGoals:
      "Reach student builders through practical learning and sponsor events where our engineers can mentor teams.",
    partnershipFormats: ["Workshops", "Keynote Speaker", "Tier Sponsorships"],
  },
  collabs: [
    { ...seed.collabs[0], partnerId: "aud", incoming: true },
    {
      id: "ac2",
      partnerId: "bytebuilders",
      program: "Cloud Launch Lab",
      scope: "Workshops",
      status: "Under Partner Review",
      message:
        "We can bring two cloud engineers and starter credits if ByteBuilders can host a 50-student lab.",
      createdAt: "2026-11-19",
    },
    { ...seed.collabs[3], partnerId: "aud" },
    reviewDemoCollaborations.company,
  ],
  messages: [
    {
      id: "am1",
      partnerId: "bytebuilders",
      body: "We can host a 50-person lab in the computing studio. We’ll share the dates our committee is considering.",
      mine: false,
      time: "Yesterday",
    },
    {
      id: "am2",
      partnerId: "aud",
      body: "Thanks, Cynthia. We can handle volunteer mentors and reserve the innovation hall. Could Apex confirm the credit allocation for the student teams?",
      mine: false,
      time: "Today",
    },
  ],
  docs: [{ ...hackathonAgreement, partnerId: "aud" }],
  reviews: [
    {
      id: "ar1",
      partnerId: "aud",
      rating: 5,
      author: "Cynthia Ethans",
      authorRole: "Apex Cloud Solutions",
      program: "Cloud Foundations Day",
      body: "The council brought 58 students and kept the workshop moving with prepared volunteers. They sent a useful recap with attendance and follow-up questions the next week.",
    },
    {
      id: "ar2",
      partnerId: "bytebuilders",
      rating: 5,
      author: "Noah Reyes",
      authorRole: "Apex campus engineering team",
      program: "Student Cloud Clinic",
      body: "ByteBuilders paired beginners with club mentors, which gave our engineers time to help teams through the trickier deployment steps.",
    },
  ],
};

export function startingState(persona: Persona) {
  return structuredClone(persona === "company" ? companySeed : seed);
}

export function sampleReceivedReviews(persona: Persona) {
  const partnerReviews =
    persona === "student" ? companySeed.reviews : seed.reviews;
  return partnerReviews.filter(
    ({ partnerId }) => partnerId === personas[persona].partnerId,
  );
}

const KEY = "discoverkeys-demo-v1";
export function currentPersona(): Persona {
  try {
    return localStorage.getItem(`${KEY}-persona`) === "company"
      ? "company"
      : "student";
  } catch {
    return "student";
  }
}

export function rememberPersona(persona: Persona) {
  try {
    localStorage.setItem(`${KEY}-persona`, persona);
  } catch {
    // The role can still change for the current session.
  }
}

export function loadState(persona: Persona): {
  state: DemoState;
  error: string;
} {
  try {
    const raw = localStorage.getItem(
      persona === "student" ? KEY : `${KEY}-company`,
    );
    if (!raw) return { state: startingState(persona), error: "" };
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
    const initialAgreement = startingState(persona).docs[0];
    const state: DemoState = d;
    const reviewDemoCollaboration = reviewDemoCollaborations[persona];
    if (!state.collabs.some((item) => item.id === reviewDemoCollaboration.id)) {
      state.collabs.push({ ...reviewDemoCollaboration });
    }
    state.profile.organizationBio ??= state.profile.bio;
    state.docs = state.docs.map((doc) =>
      doc?.id === initialAgreement.id &&
      [legacyAgreementContent, initialAgreementContent].includes(doc.content)
        ? { ...initialAgreement, status: doc.status }
        : doc,
    );
    // Backfill only identifiable original sample documents. Never associate
    // user-created documents just because they share a partner.
    const sampleDocs = startingState(persona).docs;
    state.docs = state.docs.map((doc) => {
      const original = sampleDocs.find(
        (sample) =>
          sample.id === doc.id &&
          sample.partnerId === doc.partnerId &&
          sample.name === doc.name,
      );
      return !doc.collaborationId && original?.collaborationId
        ? { ...doc, collaborationId: original.collaborationId }
        : doc;
    });
    return { state, error: "" };
  } catch {
    return {
      state: startingState(persona),
      error:
        "Saved changes could not be opened. The workspace has loaded its starting data.",
    };
  }
}
export function persist(state: DemoState, persona: Persona): string {
  try {
    localStorage.setItem(
      persona === "student" ? KEY : `${KEY}-company`,
      JSON.stringify(state),
    );
    return "";
  } catch {
    return "Your browser could not save this change. Keep this tab open or allow local storage.";
  }
}
export const byId = (id: string) => requestPartners.find((p) => p.id === id)!;
