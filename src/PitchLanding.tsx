import { useState } from "react";
import {
  ArrowRight,
  Building2,
  GraduationCap,
  Pause,
  Play,
} from "lucide-react";
import { Button } from "@astryxdesign/core/Button";
import { IconButton } from "@astryxdesign/core/IconButton";
import {
  HStack,
  Layout,
  LayoutContent,
  VStack,
} from "@astryxdesign/core/Layout";
import { Heading, Text } from "@astryxdesign/core/Text";
import { personas, type Persona } from "./data";
import logo from "./discoverkeys-logo.svg";
import campusProject from "./landing-photos/campus-project.webp";
import designWorkshop from "./landing-photos/design-workshop.webp";
import hackathon from "./landing-photos/hackathon.webp";
import peerMentoring from "./landing-photos/peer-mentoring.webp";
import teamPlanning from "./landing-photos/team-planning.webp";
import workshopEvent from "./landing-photos/workshop-event.webp";
import { s } from "./styles";

const campusPhotos = [
  {
    src: campusProject,
    width: 560,
    height: 680,
    alt: "University students working on a laptop together outdoors",
  },
  {
    src: hackathon,
    width: 760,
    height: 592,
    alt: "A participant working on a laptop at a hackathon",
  },
  {
    src: designWorkshop,
    width: 560,
    height: 680,
    alt: "Workshop participants discussing a wall of colorful sticky notes",
  },
  {
    src: workshopEvent,
    width: 760,
    height: 592,
    alt: "An audience listening to a speaker during an indoor workshop",
  },
  {
    src: peerMentoring,
    width: 640,
    height: 670,
    alt: "A teacher and students using laptops during a group session",
  },
  {
    src: teamPlanning,
    width: 760,
    height: 592,
    alt: "A team planning together around a glass wall covered with notes",
  },
];

function CampusMarquee() {
  const [paused, setPaused] = useState(false);
  const MotionIcon = paused ? Play : Pause;
  const motionLabel = paused ? "Resume gallery motion" : "Pause gallery motion";

  return (
    <VStack
      as="section"
      className="pitch-landing__marquee"
      data-paused={paused}
    >
      <HStack
        className="pitch-landing__motion-controls"
        xstyle={s.landingMotionOnly}
      >
        <IconButton
          label={motionLabel}
          tooltip={motionLabel}
          variant="secondary"
          size="lg"
          icon={<MotionIcon size={18} aria-hidden="true" />}
          onClick={() => setPaused((current) => !current)}
        />
      </HStack>
      <VStack
        className="pitch-landing__marquee-window"
        role="region"
        aria-label="Campus partnership photographs"
        tabIndex={0}
      >
        <HStack className="pitch-landing__photo-track">
          {[false, true].map((duplicate) => (
            <HStack
              as="ul"
              key={String(duplicate)}
              className="pitch-landing__photo-set"
              aria-hidden={duplicate || undefined}
              role="list"
              xstyle={duplicate ? s.landingMotionOnly : undefined}
            >
              {campusPhotos.map(({ src, width, height, alt }) => (
                <li key={src}>
                  <img
                    src={src}
                    alt={duplicate ? "" : alt}
                    width={width}
                    height={height}
                    decoding="async"
                  />
                </li>
              ))}
            </HStack>
          ))}
        </HStack>
      </VStack>
    </VStack>
  );
}

export function PersonaOptions({
  active,
  onSelect,
}: {
  active?: Persona;
  onSelect: (persona: Persona) => void;
}) {
  return (
    <VStack as="ul" className="pitch-personas" aria-label="Demo profiles">
      {(["student", "company"] as const).map((persona) => {
        const { name, organization, label } = personas[persona];
        const Icon = persona === "student" ? GraduationCap : Building2;
        return (
          <HStack as="li" key={persona} gap={3} vAlign="center" wrap="wrap">
            <VStack
              className="pitch-icon"
              hAlign="center"
              vAlign="center"
              aria-hidden="true"
            >
              <Icon size={22} />
            </VStack>
            <VStack className="pitch-personas__name" gap={0.5}>
              <Text weight="bold">{label}</Text>
              <Text color="secondary" size="sm">
                {name} · {organization}
              </Text>
            </VStack>
            <Button
              label={
                active === persona ? `Continue as ${name}` : `Enter as ${name}`
              }
              variant={active === persona ? "secondary" : "primary"}
              size="sm"
              onClick={() => onSelect(persona)}
            />
          </HStack>
        );
      })}
    </VStack>
  );
}

export function PitchLanding({
  onStart,
  onLogin,
  onSignup,
}: {
  onStart: () => void;
  onLogin: () => void;
  onSignup: () => void;
}) {
  return (
    <Layout height="fill" padding={0}>
      <LayoutContent role="main" padding={0}>
        <VStack className="pitch-landing">
          <HStack
            as="header"
            className="pitch-landing__header"
            vAlign="center"
            justify="between"
            gap={2}
            wrap="wrap"
          >
            <img src={logo} alt="DiscoverKeys" width={724} height={106} />
            <HStack as="nav" aria-label="Account" gap={2}>
              <Button label="Log in" variant="ghost" onClick={onLogin} />
              <Button label="Sign up" variant="secondary" onClick={onSignup} />
            </HStack>
          </HStack>
          <VStack
            as="section"
            className="pitch-landing__hero"
            aria-labelledby="pitch-heading"
            hAlign="center"
            gap={5}
          >
            <Heading
              level={1}
              id="pitch-heading"
              className="pitch-landing__heading"
            >
              Where campus meets <em>industry</em>
            </Heading>
            <Text as="p" color="secondary" className="pitch-landing__lede">
              DiscoverKeys connects student organizations with companies for
              campus sponsorships, hands-on workshops, and mentorship.
            </Text>
            <VStack gap={2} hAlign="center">
              <Button
                label="Get Started"
                size="lg"
                variant="primary"
                onClick={onStart}
                endContent={<ArrowRight size={19} aria-hidden="true" />}
              />
              <Text size="sm" color="secondary">
                No account needed to try the demo.
              </Text>
            </VStack>
          </VStack>
          <CampusMarquee />
          <VStack
            as="section"
            className="pitch-landing__story"
            aria-labelledby="pitch-story"
            gap={6}
          >
            <VStack className="pitch-landing__intro" gap={2}>
              <Heading level={2} id="pitch-story">
                From first contact to a finished project.
              </Heading>
              <Text as="p" color="secondary">
                Find the right people for a campus idea, then keep the details
                and decisions in one workspace.
              </Text>
            </VStack>
            <HStack className="pitch-landing__features" gap={6} wrap="wrap">
              <VStack as="section" gap={2}>
                <Heading level={3}>Find a fit</Heading>
                <Text as="p" color="secondary">
                  Explore partner portfolios and opportunities for hackathons,
                  events, and hands-on programs.
                </Text>
              </VStack>
              <VStack as="section" gap={2}>
                <Heading level={3}>Follow through</Heading>
                <Text as="p" color="secondary">
                  Track conversations and agreements, then leave feedback after
                  the collaboration wraps up.
                </Text>
              </VStack>
            </HStack>
          </VStack>
          <HStack
            as="footer"
            className="pitch-landing__footer"
            wrap="wrap"
            gap={3}
            vAlign="center"
            justify="between"
          >
            <VStack gap={2}>
              <img src={logo} alt="DiscoverKeys" width={724} height={106} />
              <Text size="sm" color="secondary">
                Campus partnerships, from idea to outcome.
              </Text>
            </VStack>
            <Button
              label="Try the demo"
              variant="secondary"
              onClick={onStart}
              endContent={<ArrowRight size={16} aria-hidden="true" />}
            />
          </HStack>
        </VStack>
      </LayoutContent>
    </Layout>
  );
}
