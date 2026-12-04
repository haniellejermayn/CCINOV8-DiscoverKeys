import {
  Fragment,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { VStack, HStack } from "@astryxdesign/core/Layout";
import { Button } from "@astryxdesign/core/Button";
import { Heading, Text } from "@astryxdesign/core/Text";
import {
  BarChart3,
  Building2,
  Check,
  ChevronDown,
  Columns3,
  Files,
  FolderClosed,
  Inbox,
  MessageCircle,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Table2,
  Target,
  FileText,
  X,
} from "lucide-react";
import {
  membershipFeatures,
  membershipPlans,
  readPreferredOfferings,
  readPreferredTier,
  tiers,
  type MembershipOffering,
  type Tier,
} from "./membershipPlans";
import freeArt from "./membership-art/free.svg";
import proArt from "./membership-art/pro.svg";
import teamArt from "./membership-art/team.svg";
import campaignsArt from "./membership-art/campaigns.svg";
import promotionsArt from "./membership-art/promotions.svg";
import { membershipStyles as m } from "./membershipStyles";
import { SwitchTabs } from "./SwitchTabs";
import "./membership.css";

const illustrations = [freeArt, proArt, teamArt];
const stages = ["Connect", "Grow", "Scale"];
const featureIcons = [
  [Building2, Search, MessageCircle, Files],
  [Target, BarChart3, FileText],
  [Inbox, ShieldCheck, FolderClosed],
];
const offerings = [
  {
    id: "campaigns",
    title: "Campaign & opportunity postings",
    description: "Launch targeted campus campaigns.",
    note: "One-time paid posting",
    art: campaignsArt,
  },
  {
    id: "promotions",
    title: "Featured listings & promotions",
    description: "Increase profile and opportunity visibility.",
    note: "Paid promotion",
    art: promotionsArt,
  },
] satisfies {
  id: MembershipOffering;
  title: string;
  description: string;
  note: string;
  art: string;
}[];

type Preferences = {
  preferredTier?: Tier;
  preferredOfferings?: MembershipOffering[];
};

function PreferenceButton({
  selected,
  name,
  onClick,
  companyOnly = false,
}: {
  selected: boolean;
  name: string;
  onClick: () => void;
  /** Shown to student organizations: a label instead of an action (PRO-02). */
  companyOnly?: boolean;
}) {
  if (companyOnly)
    return (
      <HStack
        className="membership-company-only"
        gap={1}
        vAlign="center"
        justify="center"
        aria-label={`${name} is for company accounts`}
      >
        <Building2 size={14} aria-hidden="true" />
        <Text color="inherit" size="xsm" weight="semibold">
          For companies
        </Text>
      </HStack>
    );
  return (
    <Button
      className="membership-save"
      xstyle={selected ? m.activeButton : m.saveButton}
      label={selected ? "Interest registered" : "Register interest"}
      aria-label={
        selected
          ? `Withdraw interest in ${name}`
          : `Register interest in ${name}`
      }
      aria-pressed={selected}
      icon={selected ? <Check size={15} aria-hidden="true" /> : undefined}
      size="sm"
      onClick={(event) => {
        event.stopPropagation();
        onClick();
      }}
    />
  );
}

export function MembershipPage({
  heading,
  preferredTier: savedTier,
  preferredOfferings: savedOfferings,
  onPreferenceChange,
  onReset,
  isStudent = false,
}: Preferences & {
  heading: ReactNode;
  /** Student organizations see company-only offerings labelled, not offered. */
  isStudent?: boolean;
  onPreferenceChange: (preferences: Preferences, message: string) => void;
  onReset: () => void;
}) {
  const preferredTier = readPreferredTier(savedTier);
  const preferredOfferings = readPreferredOfferings(savedOfferings);
  const [view, setView] = useState<"overview" | "compare">("overview");
  const [expanded, setExpanded] = useState(false);
  const [hovered, setHovered] = useState(-1);
  const plansRef = useRef<HTMLElement>(null);
  const coverageRef = useRef<HTMLElement>(null);
  const topRef = useRef<HTMLElement>(null);
  const toolbarRef = useRef<HTMLElement>(null);
  const moreRef = useRef<HTMLElement>(null);
  const moreToggleRef = useRef<HTMLButtonElement>(null);
  const [compact, setCompact] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);

  useLayoutEffect(() => {
    const top = topRef.current;
    const toolbar = toolbarRef.current;
    if (!top || !toolbar) return;
    let disposed = false;
    const measure = () => {
      if (disposed) return;
      // Measure the real controls without compact layout's stretching/wrapping.
      const probe = toolbar.cloneNode(true) as HTMLElement;
      probe.classList.add("membership-toolbar-measure");
      probe.inert = true;
      probe.setAttribute("aria-hidden", "true");
      probe.removeAttribute("id");
      probe
        .querySelectorAll("[id]")
        .forEach((node) => node.removeAttribute("id"));
      top.append(probe);
      const needed = Math.ceil(probe.getBoundingClientRect().width);
      probe.remove();
      const gutter = parseFloat(getComputedStyle(top).columnGap) || 0;
      top.style.setProperty("--membership-toolbar-min", `${needed}px`);
      setCompact(top.clientWidth < needed * 2 + gutter);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(top);
    observer.observe(toolbar);
    void document.fonts.ready.then(measure);
    document.fonts.addEventListener("loadingdone", measure);
    return () => {
      disposed = true;
      observer.disconnect();
      document.fonts.removeEventListener("loadingdone", measure);
    };
  }, [expanded, view]);

  useLayoutEffect(() => {
    setMoreOpen(false);
    const active = document.activeElement;
    if (compact && moreRef.current?.contains(active)) {
      moreToggleRef.current?.focus();
    } else if (!compact && active === moreToggleRef.current) {
      moreRef.current?.querySelector<HTMLButtonElement>("button")?.focus();
    }
  }, [compact]);

  useEffect(() => {
    if (!compact || !moreOpen) return;
    const outside = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !moreRef.current?.contains(event.target) &&
        !moreToggleRef.current?.contains(event.target)
      )
        setMoreOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMoreOpen(false);
        moreToggleRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [compact, moreOpen]);

  useLayoutEffect(() => {
    const plans = plansRef.current;
    const coverage = coverageRef.current;
    if (!plans || !coverage || hovered < 0 || view !== "overview") return;
    const measure = () => {
      const first = plans.querySelector<HTMLElement>('[data-tier="Free"]');
      const last = plans.querySelector<HTMLElement>(
        `[data-tier="${tiers[hovered]}"]`,
      );
      if (!first || !last) return;
      const start = first.getBoundingClientRect();
      const end = last.getBoundingClientRect();
      coverage.style.setProperty(
        "--coverage-width",
        `${end.right - start.left}px`,
      );
      coverage.style.setProperty(
        "--coverage-height",
        `${end.bottom - start.top}px`,
      );
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(plans);
    return () => observer.disconnect();
  }, [hovered, expanded, view]);

  function chooseTier(tier: Tier) {
    const next = preferredTier === tier ? undefined : tier;
    onPreferenceChange(
      { preferredTier: next },
      next
        ? `Interest in ${next} registered on this device. No subscription or payment is started.`
        : "Plan interest withdrawn.",
    );
  }

  function chooseOffering(offering: MembershipOffering) {
    const selected = preferredOfferings.includes(offering);
    const next = selected
      ? preferredOfferings.filter((id) => id !== offering)
      : [...preferredOfferings, offering];
    const title = offerings.find(({ id }) => id === offering)!.title;
    onPreferenceChange(
      { preferredOfferings: next },
      selected
        ? `Interest in ${title} withdrawn.`
        : `Interest in ${title} registered on this device. No payment is taken.`,
    );
  }

  return (
    <VStack
      as="section"
      className="membership-page"
      gap={0}
      aria-label="Membership plans"
    >
      <VStack
        ref={topRef}
        className="membership-top"
        data-compact={compact}
        xstyle={m.grid}
        gap={6}
      >
        <VStack className="membership-intro" gap={4} justify="between">
          {heading}
          <Button
            ref={moreToggleRef}
            className="membership-more-toggle"
            xstyle={m.moreToggle}
            hidden={!compact}
            label="More upgrades"
            icon={<Sparkles size={16} aria-hidden="true" />}
            endContent={
              <ChevronDown
                className="membership-more-chevron"
                size={16}
                aria-hidden="true"
              />
            }
            aria-expanded={compact && moreOpen}
            aria-controls="membership-more-panel"
            onClick={() => setMoreOpen(!moreOpen)}
            size="sm"
          />
          <HStack
            className="membership-control-row"
            justify="between"
            vAlign="center"
            gap={4}
            wrap="wrap"
          >
            <HStack
              className="membership-toolbar"
              ref={toolbarRef}
              padding={2}
              gap={3}
              vAlign="center"
            >
              <SwitchTabs
                kind="toggle"
                className="membership-view-switch"
                label="Membership view"
                value={view}
                onSelect={(next) => {
                  setView(next);
                  setHovered(-1);
                }}
                items={[
                  {
                    key: "overview",
                    label: "Overview",
                    icon: <Columns3 size={15} aria-hidden="true" />,
                  },
                  {
                    key: "compare",
                    label: "Compare plans",
                    icon: <Table2 size={15} aria-hidden="true" />,
                  },
                ]}
              />
              <Button
                className="membership-details-toggle"
                xstyle={m.button}
                label={
                  expanded ? "Hide feature details" : "Show feature details"
                }
                aria-expanded={expanded}
                aria-controls="membership-overview"
                isDisabled={view === "compare"}
                endContent={<ChevronDown size={15} aria-hidden="true" />}
                onClick={() => setExpanded(!expanded)}
                size="sm"
              />
            </HStack>
          </HStack>
        </VStack>
        <VStack
          as="aside"
          ref={moreRef}
          id="membership-more-panel"
          className="membership-more"
          hidden={compact && !moreOpen}
          gap={3}
          aria-labelledby="membership-more-title"
        >
          <HStack
            className="membership-more-heading"
            gap={2}
            vAlign="center"
            wrap="wrap"
          >
            <Heading level={2} xstyle={m.moreLabel} id="membership-more-title">
              <Sparkles size={16} aria-hidden="true" />
              More upgrades
            </Heading>
            <Text className="membership-more-note" size="xsm" color="secondary">
              Optional paid services for companies
            </Text>
          </HStack>
          <VStack className="membership-extras" xstyle={m.grid} gap={3}>
            {offerings.map((offering) => (
              <VStack
                as="article"
                className="membership-extra"
                key={offering.id}
                data-offering={offering.id}
                data-selected={preferredOfferings.includes(offering.id)}
                gap={0}
                onClick={() => chooseOffering(offering.id)}
                aria-labelledby={`membership-${offering.id}-title`}
              >
                <HStack
                  className="membership-extra-banner"
                  gap={2}
                  vAlign="center"
                  padding={3}
                >
                  <VStack className="membership-extra-title" gap={1}>
                    <Heading level={3} id={`membership-${offering.id}-title`}>
                      {offering.title}
                    </Heading>
                    <Text
                      className="membership-offering-note"
                      color="accent"
                      size="xsm"
                    >
                      {offering.note}
                    </Text>
                  </VStack>
                  <img
                    className="membership-extra-art"
                    src={offering.art}
                    alt=""
                  />
                </HStack>
                <VStack className="membership-extra-body" gap={2} padding={3}>
                  <Text as="p" size="xsm" color="secondary">
                    {offering.description}
                  </Text>
                  <PreferenceButton
                    companyOnly={isStudent}
                    selected={preferredOfferings.includes(offering.id)}
                    name={offering.title}
                    onClick={() => chooseOffering(offering.id)}
                  />
                </VStack>
              </VStack>
            ))}
          </VStack>
        </VStack>
      </VStack>
      <VStack className="membership-layout" xstyle={m.grid} gap={6}>
        <VStack className="membership-primary" gap={4}>
          <VStack
            id="membership-overview"
            className="membership-overview"
            hidden={view !== "overview"}
            gap={4}
          >
            <VStack
              className="membership-plans"
              xstyle={m.grid}
              data-expanded={expanded}
              ref={plansRef}
              gap={4}
              onPointerLeave={() => setHovered(-1)}
            >
              <VStack
                ref={coverageRef}
                className="membership-coverage"
                data-visible={hovered >= 0}
                aria-hidden="true"
              />
              {tiers.map((tier, index) => {
                const selected = preferredTier === tier;
                return (
                  <VStack
                    as="article"
                    key={tier}
                    data-tier={tier}
                    data-selected={selected}
                    className="membership-plan"
                    gap={0}
                    aria-labelledby={`membership-${tier}-title`}
                    onPointerEnter={(event) => {
                      if (event.pointerType !== "touch") setHovered(index);
                    }}
                    onPointerLeave={() => setHovered(-1)}
                    onClick={() => chooseTier(tier)}
                  >
                    <VStack
                      className="membership-plan-head"
                      gap={1}
                      padding={4}
                      justify="end"
                    >
                      {selected && (
                        <HStack
                          className="membership-chosen"
                          gap={1}
                          vAlign="center"
                        >
                          <Check size={13} aria-hidden="true" />
                          <Text color="inherit" size="xsm" weight="semibold">
                            Interested
                          </Text>
                        </HStack>
                      )}
                      <img
                        className="membership-plan-art"
                        src={illustrations[index]}
                        alt=""
                      />
                      <Heading
                        level={2}
                        color="inherit"
                        id={`membership-${tier}-title`}
                      >
                        {tier}
                      </Heading>
                      <Text
                        className="membership-stage"
                        color="inherit"
                        size="sm"
                        weight="semibold"
                      >
                        {stages[index]}
                      </Text>
                    </VStack>
                    <VStack
                      className="membership-plan-body"
                      gap={3}
                      padding={4}
                    >
                      <HStack
                        className="membership-inherit"
                        gap={2}
                        vAlign="center"
                      >
                        <HStack
                          className="membership-tier-marker"
                          gap={0}
                          aria-hidden="true"
                          vAlign="center"
                          justify="center"
                        >
                          {index === 0 ? (
                            <Check size={14} />
                          ) : index === 1 ? (
                            <Plus size={14} />
                          ) : (
                            <>
                              <Plus size={12} />
                              <Plus size={12} />
                            </>
                          )}
                        </HStack>
                        <Text color="inherit" size="xsm" weight="semibold">
                          {index === 0
                            ? "Core partnership tools"
                            : `Everything in ${tiers[index - 1]}, plus`}
                        </Text>
                      </HStack>
                      <VStack as="ul" className="membership-features" gap={2}>
                        {membershipFeatures[tier].map(
                          (feature, featureIndex) => {
                            const Icon = featureIcons[index][featureIndex];
                            return (
                              <HStack
                                as="li"
                                className="membership-feature"
                                key={feature.title}
                                gap={2}
                                vAlign={expanded ? "start" : "center"}
                              >
                                <VStack
                                  className="membership-feature-icon"
                                  hAlign="center"
                                  vAlign="center"
                                  aria-hidden="true"
                                >
                                  <Icon size={18} />
                                </VStack>
                                <VStack gap={1}>
                                  <Heading level={3}>{feature.title}</Heading>
                                  <Text
                                    as="p"
                                    className="membership-feature-description"
                                    hidden={!expanded}
                                    size="sm"
                                    color="secondary"
                                  >
                                    {feature.description}
                                  </Text>
                                </VStack>
                              </HStack>
                            );
                          },
                        )}
                      </VStack>
                      <VStack className="membership-plan-footer" gap={0}>
                        <PreferenceButton
                          companyOnly={isStudent && tier !== "Free"}
                          selected={selected}
                          name={tier}
                          onClick={() => chooseTier(tier)}
                        />
                      </VStack>
                    </VStack>
                  </VStack>
                );
              })}
            </VStack>
            <Text className="membership-note" size="xsm" color="secondary">
              Free for organizations and companies. Pro and Team are planned
              company subscriptions.
            </Text>
          </VStack>

          {view === "compare" && (
            <>
              <VStack
                className="membership-comparison-wrap"
                role="region"
                aria-label="Membership feature comparison"
                tabIndex={0}
              >
                <table className="membership-comparison">
                  <caption>Compare membership features</caption>
                  <thead>
                    <tr>
                      <th scope="col">
                        <Heading level={2}>Compare features</Heading>
                        <Text size="sm" color="secondary">
                          See what each membership includes.
                        </Text>
                      </th>
                      {tiers.map((tier, index) => (
                        <th scope="col" key={tier}>
                          <VStack
                            className="membership-compare-tier"
                            data-tier={tier}
                            padding={3}
                            gap={1}
                            hAlign="center"
                          >
                            <Text color="inherit" size="xl" weight="bold">
                              {tier}
                            </Text>
                            <Text color="inherit" size="sm">
                              {index === 0 ? "Free to use" : "Coming soon"}
                            </Text>
                          </VStack>
                          <PreferenceButton
                            companyOnly={isStudent && tier !== "Free"}
                            selected={preferredTier === tier}
                            name={tier}
                            onClick={() => chooseTier(tier)}
                          />
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {([2, 1, 0] as const).map((group) => (
                      <Fragment key={group}>
                        <tr className="membership-comparison-group">
                          <th colSpan={4} scope="colgroup">
                            {
                              [
                                "Essential partnership tools",
                                "Advanced partnership tools",
                                "Team management",
                              ][group]
                            }
                          </th>
                        </tr>
                        {membershipPlans[tiers[group]].features.map(
                          (feature, featureIndex) => {
                            const Icon = featureIcons[group][featureIndex];
                            return (
                              <tr key={feature}>
                                <th scope="row">
                                  <HStack gap={2} vAlign="center">
                                    <Icon size={18} aria-hidden="true" />
                                    <Text size="sm">{feature}</Text>
                                  </HStack>
                                </th>
                                {tiers.map((tier, tierIndex) => (
                                  <td key={tier}>
                                    <HStack
                                      className="membership-compare-mark"
                                      data-included={tierIndex >= group}
                                      aria-label={
                                        tierIndex >= group
                                          ? "Included"
                                          : "Not included"
                                      }
                                      justify="center"
                                      vAlign="center"
                                    >
                                      {tierIndex >= group ? (
                                        <Check size={17} aria-hidden="true" />
                                      ) : (
                                        <X size={17} aria-hidden="true" />
                                      )}
                                    </HStack>
                                  </td>
                                ))}
                              </tr>
                            );
                          },
                        )}
                      </Fragment>
                    ))}
                  </tbody>
                </table>
              </VStack>
              <Text className="membership-note" size="xsm" color="secondary">
                Pro and Team are planned company subscriptions. Checkmarks show
                proposed inclusions; pricing has not been announced.
              </Text>
            </>
          )}
        </VStack>
      </VStack>

      <details className="membership-workspace-settings">
        <summary>Workspace settings</summary>
        <HStack gap={3} vAlign="center" justify="between" wrap="wrap">
          <Text size="sm" color="secondary">
            Restore your workspace to its starting state. Your saved changes on
            this device will be removed.
          </Text>
          <Button label="Reset workspace" size="sm" onClick={onReset} />
        </HStack>
      </details>
    </VStack>
  );
}
