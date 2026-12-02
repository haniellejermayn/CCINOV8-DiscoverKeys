import { HStack, VStack } from "@astryxdesign/core/Layout";
import { Text } from "@astryxdesign/core/Text";
import { BriefcaseBusiness, CalendarDays } from "lucide-react";

const portfolios = {
  aud: {
    audience:
      "4,200 students across AUD, with outreach through club leaders and campus events.",
    completed: [
      "Cloud Foundations Day · Apex Cloud Solutions",
      "58 students completed a guided cloud deployment. Student volunteers and Apex engineers paired up to support first-time builders.",
    ],
    upcoming: [
      "Campus Buildathon · February 2027",
      "A two-day prototype sprint for up to 180 students. Open to a title sponsor, mentors, and in-kind cloud credits.",
    ],
  },
  apex: {
    audience:
      "Student developers and designers building early projects, especially first-time cloud users.",
    completed: [
      "Cloud Foundations Day · AUD Student Council",
      "Two cloud engineers helped 58 students deploy a first project. Apex shared the starter lab with campus volunteers for repeat use.",
    ],
    upcoming: [
      "Cloud Launch Lab · March 2027",
      "A beginner-friendly deployment workshop. Apex can provide engineers, cloud credits, and a reusable starter repository.",
    ],
  },
  bytebuilders: {
    audience:
      "5,200 students in the wider campus network, including first-year computing students and experienced club mentors.",
    completed: [
      "Student Cloud Clinic · Apex Cloud Solutions",
      "36 students joined a guided deployment clinic. Club mentors helped beginners set up, and 11 teams published demo apps.",
    ],
    upcoming: [
      "Prototype Weekend · March 2027",
      "A sprint for student teams. The society is looking for judges, cloud credits, and mentors for the final build session.",
    ],
  },
  spotlight: {
    audience: "2,700 students through the guild’s campus media channels.",
    completed: [
      "Campus Voices · Confidently U Inc.",
      "Student producers published six short interviews spotlighting campus organizations.",
    ],
    upcoming: [
      "Student Stories Lab · March 2027",
      "A photo and interview workshop for new campus contributors.",
    ],
  },
  greensteps: {
    audience: "1,100 students across three campus venues.",
    completed: [
      "Reuse Fair · Campus facilities team",
      "Volunteers collected 240 reusable items for a one-day campus swap.",
    ],
    upcoming: [
      "Refill Week · April 2027",
      "Seeking bottles and signage support for an Earth Month refill campaign.",
    ],
  },
  creativhive: {
    audience:
      "340 student designers, artists, photographers, and content creators.",
    completed: [
      "Student Makers Showcase · Campus arts office",
      "Twenty-four students exhibited design and photography work in a public gallery.",
    ],
    upcoming: [
      "Creative Portfolio Clinic · April 2027",
      "Seeking guest reviewers to give practical feedback to student designers.",
    ],
  },
  wenfrys: {
    audience:
      "Campus communities hosting student wellbeing and high-footfall events.",
    completed: [
      "Finals Week Break Station · AUD Student Council",
      "Two snack stations served students during finals week, with allergen information at both sites.",
    ],
    upcoming: [
      "Welcome Week Sampling · February 2027",
      "Two staffed tasting sessions for a campus welcome event.",
    ],
  },
  saige: {
    audience:
      "Early-year computing students looking for practical software engineering experience.",
    completed: [
      "Career Tech Roundtable · AUD technology committee",
      "Saige engineers used real-world examples to answer student questions about building software.",
    ],
    upcoming: [
      "First Production App · March 2027",
      "Seeking a campus host for a talk on testing, releases, and debugging.",
    ],
  },
  confidently: {
    audience:
      "Student media teams and campus creators working on editorial and visual storytelling.",
    completed: [
      "Campus Voices · Spotlight Media Guild",
      "A producer coached student teams through scripting, filming, and publishing six short interviews.",
    ],
    upcoming: [
      "Campus Storytelling Studio · March 2027",
      "A hands-on session for 30 student photographers and editors.",
    ],
  },
} satisfies Record<
  string,
  { audience: string; completed: string[]; upcoming: string[] }
>;

export function PortfolioEvidence({ partnerId }: { partnerId: string }) {
  const record = portfolios[partnerId as keyof typeof portfolios];
  if (!record) return null;

  return (
    <VStack gap={2} className="pitch-portfolio">
      <Text color="secondary" size="sm">
        {record.audience}
      </Text>
      {(
        [
          ["Completed partnership", BriefcaseBusiness, record.completed],
          ["Upcoming initiative", CalendarDays, record.upcoming],
        ] as const
      ).map(([label, Icon, [title, body]]) => (
        <HStack
          key={label}
          gap={3}
          vAlign="start"
          className="pitch-portfolio__record"
        >
          <VStack
            className="pitch-icon"
            hAlign="center"
            vAlign="center"
            aria-hidden="true"
          >
            <Icon size={18} />
          </VStack>
          <VStack gap={0.5}>
            <Text size="sm" color="secondary">
              {label}
            </Text>
            <Text weight="bold">{title}</Text>
            <Text size="sm" color="secondary">
              {body}
            </Text>
          </VStack>
        </HStack>
      ))}
    </VStack>
  );
}
