import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import {
  ArrowRight,
  ArrowRightLeft,
  LogOut,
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
import { VisuallyHidden } from "@astryxdesign/core/VisuallyHidden";
import { personas, type Persona } from "./data";
import logo from "./discoverkeys-logo.svg";
import campusProject from "./landing-photos/campus-project.webp";
import designWorkshop from "./landing-photos/design-workshop.webp";
import hackathon from "./landing-photos/hackathon.webp";
import peerMentoring from "./landing-photos/peer-mentoring.webp";
import teamPlanning from "./landing-photos/team-planning.webp";
import workshopEvent from "./landing-photos/workshop-event.webp";
import {
  ArtDefs,
  BenefitArtBottom,
  BenefitArtTop,
  EdgeGeometry,
  PartnershipArt,
} from "./BenefitArt";
import { s } from "./styles";
import "./pitchLanding.css";

const campusPhotos = [
  campusProject,
  hackathon,
  designWorkshop,
  workshopEvent,
  peerMentoring,
  teamPlanning,
];

/** Roughly 20 px/s, inside the 15–25 px/s range for atmospheric motion. */
const RAIL_SPEED = 20;
/** Long enough for three staggered benefits plus the CTA to settle. */
const REVEAL_MS = 1050;

const identities: {
  persona: Persona;
  label: string;
  Icon: typeof GraduationCap;
  benefits: string[];
}[] = [
  {
    persona: "student",
    label: "Student organization",
    Icon: GraduationCap,
    benefits: ["Get sponsored", "Gain industry partners", "Show off your work"],
  },
  {
    persona: "company",
    label: "Company",
    Icon: Building2,
    benefits: [
      "Show off your brand",
      "Find talented hires",
      "Attract more customers",
    ],
  },
];

const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function PhotoRail({
  side,
  order,
}: {
  side: "left" | "right";
  order: string[];
}) {
  const setRef = useRef<HTMLUListElement>(null);
  const [duration, setDuration] = useState(60);

  useEffect(() => {
    const set = setRef.current;
    if (!set) return;
    const observer = new ResizeObserver(([entry]) => {
      const height = entry.contentRect.height;
      if (height > 0) setDuration(height / RAIL_SPEED);
    });
    observer.observe(set);
    return () => observer.disconnect();
  }, []);

  return (
    <VStack
      className={`pitch-rail pitch-rail--${side}`}
      xstyle={s.landingRail}
      aria-hidden="true"
      style={{ "--rail-duration": `${duration}s` } as CSSProperties}
    >
      <VStack className="pitch-rail__track">
        {[false, true].map((duplicate) => (
          <VStack
            as="ul"
            key={String(duplicate)}
            ref={duplicate ? undefined : setRef}
            className="pitch-rail__set"
            role="list"
          >
            {order.map((src) => (
              <li key={src}>
                <img src={src} alt="" decoding="async" draggable={false} />
              </li>
            ))}
          </VStack>
        ))}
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

type Snapshot = Map<HTMLElement, number>;

export function PitchLanding({
  account,
  onEnter,
  onLogin,
  onSignup,
}: {
  account?: {
    name: string;
    onContinue: () => void;
    onSwitch: () => void;
    onLogout: () => void;
  };
  onEnter: (persona: Persona) => void;
  onLogin: () => void;
  onSignup: () => void;
}) {
  const [selected, setSelected] = useState<Persona | null>(null);
  // The last chosen identity stays rendered while the panel closes.
  const [shown, setShown] = useState<Persona>("student");
  const [mode, setMode] = useState<"first" | "again">("first");
  const [run, setRun] = useState(0);
  const [revealing, setRevealing] = useState(false);
  const [paused, setPaused] = useState(false);
  const seen = useRef(new Set<Persona>());
  const revealTimer = useRef<number | undefined>(undefined);
  const selectorRef = useRef<HTMLElement>(null);
  const snapshot = useRef<Snapshot | null>(null);
  const introRef = useRef<HTMLElement>(null);
  const [idleSpace, setIdleSpace] = useState<number | null>(null);

  useEffect(() => () => window.clearTimeout(revealTimer.current), []);

  // Before a choice, the illustration under the selector matches the space
  // taken by the brand above it, so the selector itself sits at the centre.
  useEffect(() => {
    const intro = introRef.current;
    const selector = selectorRef.current;
    if (!intro || !selector) return;
    const sync = () =>
      setIdleSpace(
        intro.getBoundingClientRect().height +
          parseFloat(getComputedStyle(selector).marginBlockStart),
      );
    const observer = new ResizeObserver(sync);
    observer.observe(intro);
    sync();
    return () => observer.disconnect();
  }, []);

  function capture() {
    const selector = selectorRef.current;
    if (!selector || prefersReducedMotion()) return;
    selector.getAnimations({ subtree: true }).forEach((a) => a.finish());
    const heights: Snapshot = new Map([
      [selector, selector.getBoundingClientRect().height],
    ]);
    selector
      .querySelectorAll<HTMLElement>(".pitch-identity__option")
      .forEach((option) =>
        heights.set(option, option.getBoundingClientRect().height),
      );
    snapshot.current = heights;
  }

  // Smooth the selector's switch between its inviting and compact layouts:
  // the panel and buttons change height while their contents settle in place.
  useLayoutEffect(() => {
    const before = snapshot.current;
    const selector = selectorRef.current;
    snapshot.current = null;
    if (!before || !selector) return;
    const timing = { duration: 320, easing: "cubic-bezier(.2,.75,.25,1)" };
    // Measure every final height before animating any of them; an animated
    // button would otherwise stretch its grid neighbour.
    const after = new Map(
      [...before.keys()].map((el) => [el, el.getBoundingClientRect().height]),
    );
    before.forEach((from, element) => {
      const to = after.get(element)!;
      element.animate(
        [
          { height: `${from}px`, minHeight: `${from}px` },
          { height: `${to}px`, minHeight: `${to}px` },
        ],
        timing,
      );
    });
    selector.querySelectorAll("[data-flip]").forEach((part) =>
      part.animate(
        [
          { opacity: 0, transform: "scale(0.9)" },
          { opacity: 0, transform: "scale(0.9)", offset: 0.2 },
          { opacity: 1, transform: "none" },
        ],
        timing,
      ),
    );
  }, [selected === null]);

  function choose(persona: Persona) {
    const next = persona === selected ? null : persona;
    if ((next === null) !== (selected === null)) capture();
    window.clearTimeout(revealTimer.current);
    setSelected(next);
    if (!next) {
      setRevealing(false);
      return;
    }
    const first = !seen.current.has(next);
    seen.current.add(next);
    setShown(next);
    setMode(first ? "first" : "again");
    setRun((n) => n + 1);
    setRevealing(first);
    if (first)
      revealTimer.current = window.setTimeout(
        () => setRevealing(false),
        REVEAL_MS,
      );
  }

  const shownIdentity = identities.find((i) => i.persona === shown)!;
  const open = selected !== null;
  const MotionIcon = paused ? Play : Pause;
  const motionLabel = paused ? "Play photo motion" : "Pause photo motion";

  return (
    <Layout height="fill" padding={0}>
      <LayoutContent role="main" padding={0}>
        <VStack className="pitch-landing">
          <ArtDefs />
          <HStack
            as="header"
            className="pitch-landing__header"
            vAlign="center"
            justify="between"
            gap={2}
            wrap="wrap"
          >
            <img src={logo} alt="DiscoverKeys" width={724} height={106} />
            {!account && (
              <HStack as="nav" aria-label="Account" gap={2}>
                <Button label="Log in" variant="ghost" onClick={onLogin} />
                <Button
                  label="Sign up"
                  variant="secondary"
                  onClick={onSignup}
                />
              </HStack>
            )}
          </HStack>
          <VStack
            className="pitch-stage"
            xstyle={s.landingStage}
            data-paused={paused || revealing}
            data-chosen={open}
            style={
              idleSpace === null
                ? undefined
                : ({ "--idle-space": `${idleSpace}px` } as CSSProperties)
            }
          >
            <VStack className="pitch-backdrop" aria-hidden="true">
              <EdgeGeometry edge="top" />
              <EdgeGeometry edge="bottom" />
            </VStack>
            <PhotoRail side="left" order={campusPhotos} />
            <VStack className="pitch-center" hAlign="center">
              <VStack
                as="section"
                ref={introRef}
                className="pitch-intro"
                aria-labelledby="pitch-heading"
                hAlign="center"
                gap={1}
              >
                <Heading
                  level={1}
                  id="pitch-heading"
                  className="pitch-wordmark"
                >
                  <em>Discover</em>Keys
                </Heading>
                <Text as="p" color="secondary" className="pitch-tagline">
                  Connecting student organizations with companies.
                </Text>
              </VStack>
              {account ? (
                <VStack
                  as="section"
                  aria-label="Account actions"
                  gap={3}
                  className="pitch-account"
                >
                  <Button
                    label={`Continue as ${account.name}`}
                    variant="primary"
                    size="lg"
                    className="pitch-account__button"
                    elevation="none"
                    endContent={
                      <ArrowRight aria-hidden="true" strokeWidth={1.7} />
                    }
                    onClick={account.onContinue}
                  >
                    Continue as <strong>{account.name}</strong>
                  </Button>
                  <Button
                    label="Switch account"
                    variant="secondary"
                    size="lg"
                    className="pitch-account__button"
                    elevation="none"
                    endContent={
                      <ArrowRightLeft aria-hidden="true" strokeWidth={1.7} />
                    }
                    onClick={account.onSwitch}
                  />
                  <Button
                    label="Log out"
                    variant="secondary"
                    size="lg"
                    className="pitch-account__button"
                    elevation="none"
                    endContent={<LogOut aria-hidden="true" strokeWidth={1.7} />}
                    onClick={account.onLogout}
                  />
                </VStack>
              ) : (
                <>
                  <VStack
                    as="section"
                    ref={selectorRef}
                    className="pitch-identity"
                    data-compact={open}
                    aria-labelledby="pitch-identity-prompt"
                  >
                    <Text
                      as="p"
                      id="pitch-identity-prompt"
                      className="pitch-identity__prompt"
                      color="accent"
                      weight="semibold"
                    >
                      I represent a
                    </Text>
                    <HStack
                      className="pitch-identity__options"
                      xstyle={s.landingGrid}
                      role="group"
                      aria-labelledby="pitch-identity-prompt"
                    >
                      {identities.map(({ persona, label, Icon }) => (
                        <button
                          key={persona}
                          type="button"
                          className="pitch-identity__option"
                          aria-pressed={selected === persona}
                          aria-controls="pitch-benefits"
                          onClick={() => choose(persona)}
                        >
                          <Icon
                            className="pitch-identity__icon"
                            data-flip=""
                            aria-hidden="true"
                            strokeWidth={1.7}
                          />
                          <Text
                            as="span"
                            color="inherit"
                            className="pitch-identity__label"
                            data-flip=""
                          >
                            {label}
                          </Text>
                        </button>
                      ))}
                    </HStack>
                  </VStack>
                  <VStack
                    className="pitch-idle"
                    xstyle={s.landingGrid}
                    data-open={!open}
                    aria-hidden="true"
                  >
                    <VStack className="pitch-idle__inner">
                      <PartnershipArt />
                    </VStack>
                  </VStack>
                  <VStack
                    as="section"
                    id="pitch-benefits"
                    className="pitch-reveal"
                    xstyle={s.landingGrid}
                    data-open={open}
                    aria-label={`What ${shownIdentity.label.toLowerCase()}s can gain`}
                    inert={!open}
                  >
                    <VStack className="pitch-reveal__inner">
                      <VStack
                        key={`${shown}-${run}`}
                        className="pitch-reveal__content"
                        data-mode={mode}
                        hAlign="center"
                      >
                        <HStack
                          as="ul"
                          className="pitch-benefits"
                          xstyle={s.landingGrid}
                          role="list"
                        >
                          {shownIdentity.benefits.map((benefit, i) => (
                            <VStack
                              as="li"
                              key={benefit}
                              className="pitch-benefit"
                              xstyle={s.landingGrid}
                              style={{ "--i": i } as CSSProperties}
                            >
                              <BenefitArtTop label={benefit} />
                              <Heading
                                level={2}
                                className="pitch-benefit__label"
                              >
                                {benefit}
                              </Heading>
                              <BenefitArtBottom label={benefit} />
                            </VStack>
                          ))}
                        </HStack>
                        <VStack className="pitch-cta">
                          <Button
                            label="Make it happen!"
                            size="lg"
                            variant="primary"
                            icon={<ArrowRight size={18} aria-hidden="true" />}
                            onClick={() => onEnter(shown)}
                          />
                        </VStack>
                      </VStack>
                    </VStack>
                  </VStack>
                  <VisuallyHidden>
                    <Text role="status">
                      {open
                        ? `${shownIdentity.label} benefits shown.`
                        : run > 0
                          ? "Benefits hidden."
                          : ""}
                    </Text>
                  </VisuallyHidden>
                </>
              )}
            </VStack>
            <PhotoRail
              side="right"
              order={[...campusPhotos.slice(3), ...campusPhotos.slice(0, 3)]}
            />
            <HStack className="pitch-motion" xstyle={s.landingMotion}>
              <IconButton
                label={motionLabel}
                tooltip={motionLabel}
                variant="secondary"
                icon={<MotionIcon size={16} aria-hidden="true" />}
                aria-pressed={paused}
                onClick={() => setPaused((p) => !p)}
              />
            </HStack>
          </VStack>
        </VStack>
      </LayoutContent>
    </Layout>
  );
}
