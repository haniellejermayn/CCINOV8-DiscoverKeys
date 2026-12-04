import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react";
import * as stylex from "@stylexjs/stylex";
import { HStack, VStack } from "@astryxdesign/core/Layout";
import { Heading, Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { Selector } from "@astryxdesign/core/Selector";
import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock3,
  FileText,
  Handshake,
  Hourglass,
  LayoutGrid,
  MessageCircle,
  Mic,
  Package,
  Send,
} from "lucide-react";
import { byId, type Collab, type DemoState } from "./data";
import {
  collaborationGroups,
  collaborationStatuses,
  matchesCollabView,
  needsMyReview,
  collaborationSorts,
  collaborationUrgency,
  reviewDocumentsFor,
  sortCollaborations,
  type CollaborationSort,
  type CollaborationView,
} from "./collaborationLogic";
import { cs } from "./collaborationStyles";
import { fitTabs } from "./tabFit";
import { PartnerAvatar } from "./PartnerAvatar";

const statusUI = {
  "Pending Review": {
    label: "Pending review",
    short: "Pending",
    Icon: Clock3,
    tone: "pending",
    stage: 1,
  },
  "Under Partner Review": {
    label: "Awaiting partner",
    short: "Awaiting",
    Icon: Hourglass,
    tone: "awaiting",
    stage: 1,
  },
  Accepted: {
    label: "Accepted",
    short: "Accepted",
    Icon: Handshake,
    tone: "active",
    stage: 2,
  },
  Completed: {
    label: "Completed",
    short: "Done",
    Icon: CheckCircle2,
    tone: "done",
    stage: 3,
  },
} as const;

/** Shared status display (label, icon, tone) for every collaboration surface. */
export const collaborationStatusUI = statusUI;

const semanticTones = ["pending", "awaiting", "active", "done"];

export function toneStyle(tone: string): CSSProperties {
  if (semanticTones.includes(tone)) {
    const p = `--dk-${tone}`;
    return {
      "--collab-ink": `var(${p}-ink)`,
      "--collab-edge": `var(${p}-edge)`,
      "--collab-pill": `var(${p}-fill)`,
      "--collab-wash": `var(${p}-card)`,
      // Hover: a subtle step up; selected: the stronger contextual fill.
      "--collab-selected": `color-mix(in srgb, var(${p}-fill) 60%, var(${p}-card))`,
      "--collab-strong": `var(${p}-hover)`,
      "--collab-strong-edge": `color-mix(in srgb, var(${p}-ink) 35%, var(${p}-edge))`,
    } as CSSProperties;
  }
  if (tone === "all")
    return {
      "--collab-ink": "var(--color-accent)",
      "--collab-edge": "color-mix(in srgb, var(--color-accent) 28%, var(--color-background-surface))",
      "--collab-pill": "var(--discoverkeys-teal-wash)",
      "--collab-wash": "var(--color-background-surface)",
      "--collab-selected": "var(--discoverkeys-teal-wash)",
    } as CSSProperties;
  const prefix = `--discoverkeys-status-${tone === "teal" ? "green" : tone}`;
  const values =
    tone === "amber" || tone === "blue"
      ? {
          ink: `var(${prefix}-ink)`,
          edge: `var(${prefix}-edge)`,
          pill: `var(${prefix}-pill)`,
          wash: `var(${prefix}-card)`,
          selected: `var(${prefix}-${tone === "amber" ? "card-hover" : "hover"})`,
        }
      : tone === "teal"
        ? {
            ink: `var(${prefix}-ink)`,
            edge: `var(${prefix}-edge)`,
            pill: `var(${prefix}-pill)`,
            wash: `var(${prefix}-fill)`,
            selected: `var(${prefix}-hover)`,
          }
        : tone === "green"
          ? {
              ink: "var(--discoverkeys-green-ink)",
              edge: "color-mix(in srgb, var(--discoverkeys-green-ink) 20%, var(--color-background-surface))",
              pill: "var(--discoverkeys-green-wash)",
              wash: "color-mix(in srgb, var(--discoverkeys-green-wash) 45%, var(--color-background-surface))",
              selected: "var(--discoverkeys-green-wash)",
            }
          : {
              ink: "var(--color-text-secondary)",
              edge: "var(--color-border-emphasized)",
              pill: "var(--color-background-muted)",
              wash: "var(--color-background-body)",
              selected: "var(--color-background-muted)",
            };
  return Object.fromEntries(
    Object.entries(values).map(([key, value]) => [`--collab-${key}`, value]),
  ) as CSSProperties;
}

/** Fit actual container width, preserving DOM order, counts and the active label. */
function StatusTabs({
  data,
  view,
  onView,
}: {
  data: DemoState;
  view: CollaborationView;
  onView: (view: CollaborationView) => void;
}) {
  const ref = useRef<HTMLElement>(null);
  const views: CollaborationView[] = ["All", ...collaborationStatuses];
  // Dashboard-specific views remain exact, without cluttering the normal five tabs.
  if (
    collaborationGroups.includes(view as (typeof collaborationGroups)[number])
  )
    views.push(view);
  const counts = views.map(
    (key) => data.collabs.filter((c) => matchesCollabView(c, key)).length,
  );
  useLayoutEffect(() => {
    const container = ref.current;
    if (!container) return;
    function fit() {
      if (container) fitTabs(container);
    }
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(container);
    let disposed = false;
    document.fonts.ready.then(() => {
      if (!disposed) fit();
    });
    return () => {
      disposed = true;
      observer.disconnect();
    };
  }, [view, counts.join(",")]);
  function move(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const next =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? views.length - 1
          : (index + (event.key === "ArrowRight" ? 1 : -1) + views.length) %
            views.length;
    ref.current
      ?.querySelectorAll<HTMLButtonElement>('[role="tab"]')
      [next]?.focus({ preventScroll: true });
    onView(views[next]);
  }
  return (
    <HStack
      ref={ref}
      xstyle={cs.tabs}
      role="tablist"
      aria-label="Filter collaborations by status"
    >
      {views.map((key, index) => {
        const ui =
          key in statusUI
            ? statusUI[key as Collab["status"]]
            : {
                label: key,
                Icon: LayoutGrid,
                short: key,
                tone: key === "Needs my review" ? "pending" : "all",
              };
        return (
          <button
            key={key}
            {...stylex.props(cs.tab, view === key && cs.tabSelected)}
            style={toneStyle(ui.tone)}
            type="button"
            role="tab"
            id={`collab-tab-${key.replaceAll(" ", "-")}`}
            aria-selected={view === key}
            aria-controls="collab-results"
            aria-label={`${ui.label}, ${counts[index]} collaborations`}
            title={`${ui.label} (${counts[index]})`}
            tabIndex={view === key ? 0 : -1}
            onClick={() => onView(key)}
            onKeyDown={(e) => move(e, index)}
          >
            <ui.Icon size={16} aria-hidden="true" />
            <Text data-tab-label xstyle={cs.tabLabel}>
              {ui.label}
            </Text>
            {ui.short !== ui.label && (
              <Text data-tab-short xstyle={cs.tabLabel} style={{ display: "none" }}>
                {ui.short}
              </Text>
            )}
            <Text xstyle={cs.count}>{counts[index]}</Text>
          </button>
        );
      })}
    </HStack>
  );
}

function partnershipFacts(c: Collab) {
  const [, ...suffix] = c.program.split("·");
  const scopes = c.scope
    .split("·")
    .map((part) => part.trim())
    .filter(Boolean);
  const packages = scopes.filter((part) => /tier.*package/i.test(part));
  const involvement = scopes.filter((part) =>
    /keynote|speaker|sampling|workshop/i.test(part),
  );
  const other = scopes.filter(
    (part) => !packages.includes(part) && !involvement.includes(part),
  );
  return [
    ...(suffix.join("·").trim()
      ? [
          {
            label: "Partnership type",
            value: suffix.join("·").trim(),
            Icon: Handshake,
          },
        ]
      : []),
    ...(packages.length
      ? [{ label: "Package", value: packages.join(" · "), Icon: Package }]
      : []),
    ...(other.length
      ? [{ label: "Scope", value: other.join(" · "), Icon: Package }]
      : []),
    ...(involvement.length
      ? [{ label: "Involvement", value: involvement.join(" · "), Icon: Mic }]
      : []),
  ];
}

export function CollaborationsWorkspace({
  data,
  view,
  selectedId,
  onView,
  onSelect,
  onStatus,
  onMessage,
  onDocuments,
  onReview,
  hasReview,
}: {
  data: DemoState;
  view: CollaborationView;
  selectedId: string | null;
  onView: (view: CollaborationView) => void;
  onSelect: (id: string) => void;
  onStatus: (id: string, status: Collab["status"]) => void;
  onMessage: (partnerId: string) => void;
  onDocuments: (documentId: string | null) => void;
  onReview: (collab: Collab) => void;
  hasReview: (collab: Collab) => boolean;
}) {
  const [sort, setSort] = useState<CollaborationSort>("Priority");
  const visible = sortCollaborations(
    data.collabs.filter((c) => matchesCollabView(c, view)),
    data.docs,
    sort,
    hasReview,
  );
  const selected = visible.find((c) => c.id === selectedId) ?? visible[0];
  const detail = useRef<HTMLElement>(null);
  useEffect(() => {
    if (selected && selected.id !== selectedId) onSelect(selected.id);
  }, [selected?.id, selectedId, onSelect]);
  const ui = selected && statusUI[selected.status];
  const reviews = selected ? reviewDocumentsFor(selected, data.docs) : [];
  const linkedDocs = selected
    ? data.docs.filter(
        (d) =>
          d.collaborationId === selected.id &&
          d.partnerId === selected.partnerId,
      )
    : [];
  const facts = selected ? partnershipFacts(selected) : [];
  const steps = [
    { label: "Inquiry", Icon: Send },
    {
      label: "Review",
      Icon: selected?.status === "Under Partner Review" ? Hourglass : Clock3,
    },
    { label: "Accepted", Icon: Handshake },
    { label: "Completed", Icon: CheckCircle2 },
  ];
  const next = !selected
    ? ""
    : needsMyReview(selected)
      ? "Review the introduction and respond to your partner in Messages."
      : reviews.length
        ? `Review ${reviews.length === 1 ? "the agreement" : `${reviews.length} documents`} in Documents and confirm the next steps with your partner.`
        : selected.status === "Pending Review"
          ? "Follow up in Messages if your partner needs clarification."
          : selected.status === "Under Partner Review"
            ? "Wait for your partner’s response. You can follow up in Messages if needed."
            : selected.status === "Accepted"
              ? "Confirm logistics and record the agreement in Documents."
              : hasReview(selected)
                ? "Feedback for this collaboration is in Written reviews."
                : "Share the outcome and leave feedback in Reviews.";
  return (
    <VStack xstyle={cs.split}>
      <VStack
        as="section"
        xstyle={[cs.panel, cs.list]}
        aria-label="Collaboration requests"
      >
        <HStack xstyle={cs.tools}>
          <Selector
            label="Sort collaborations"
            isLabelHidden
            variant="secondary"
            value={sort}
            onChange={(value) => setSort(value as CollaborationSort)}
            options={collaborationSorts.map((value) => ({ value, label: value }))}
          />
        </HStack>
        <StatusTabs data={data} view={view} onView={onView} />
        <VStack
          id="collab-results"
          role="tabpanel"
          aria-labelledby={`collab-tab-${view.replaceAll(" ", "-")}`}
          tabIndex={0}
        >
          {visible.length ? (
            <VStack as="ul" xstyle={cs.records} aria-label="Collaborations">
              {visible.map((c) => {
                const state = statusUI[c.status];
                const next = collaborationUrgency(c, data.docs, hasReview).action;
                return (
                  <li key={c.id}>
                    <button
                      {...stylex.props(
                        cs.row,
                        c.id === selected?.id && cs.rowSelected,
                      )}
                      style={toneStyle(state.tone)}
                      type="button"
                      aria-pressed={c.id === selected?.id}
                      data-collaboration-id={c.id}
                      onClick={() => {
                        onSelect(c.id);
                        if (window.matchMedia("(max-width: 65.99rem)").matches)
                          requestAnimationFrame(() => detail.current?.focus());
                      }}
                    >
                      <PartnerAvatar partner={byId(c.partnerId)} />
                      <VStack xstyle={cs.rowBody}>
                        <Text xstyle={cs.rowTitle}>
                          {c.program || "Untitled collaboration"}
                        </Text>
                        <Text xstyle={cs.partner}>
                          {byId(c.partnerId)?.name ?? "Unknown partner"}
                        </Text>
                        {next && (
                          <Text xstyle={cs.nextAction}>
                            <ArrowRight size={12} aria-hidden="true" />
                            {next}
                          </Text>
                        )}
                      </VStack>
                      <Text xstyle={cs.tag}>
                        <state.Icon size={13} aria-hidden="true" />
                        {state.label}
                      </Text>
                      <ChevronRight
                        {...stylex.props(cs.chevron)}
                        size={16}
                        aria-hidden="true"
                      />
                    </button>
                  </li>
                );
              })}
            </VStack>
          ) : (
            <VStack xstyle={cs.empty}>
              <Text weight="bold">No collaborations match this status</Text>
              <Text color="secondary">
                Choose another filter to see your partnerships.
              </Text>
            </VStack>
          )}
        </VStack>
      </VStack>
      {selected && ui ? (
        <VStack
          as="section"
          ref={detail}
          tabIndex={-1}
          xstyle={[cs.panel, cs.detail]}
          style={toneStyle(ui.tone)}
          aria-label="Collaboration details"
        >
          <HStack as="header" xstyle={cs.head}>
            <VStack xstyle={cs.identity}>
              <Heading level={2} xstyle={cs.title}>
                {selected.program.split("·")[0].trim() ||
                  "Untitled collaboration"}
              </Heading>
              <Text color="secondary">
                {byId(selected.partnerId)?.name ?? "Unknown partner"}
              </Text>
            </VStack>
            <HStack xstyle={cs.headMeta}>
              <Text xstyle={cs.direction}>
                {selected.incoming ? (
                  <ArrowDownLeft size={14} aria-hidden="true" />
                ) : (
                  <ArrowUpRight size={14} aria-hidden="true" />
                )}
                {selected.incoming ? "Incoming inquiry" : "Sent inquiry"}
              </Text>
              <Text xstyle={cs.tag}>
                <ui.Icon size={15} aria-hidden="true" />
                {ui.label}
              </Text>
            </HStack>
          </HStack>
          <HStack
            as="ol"
            xstyle={cs.progress}
            aria-label="Partnership progress"
          >
            {steps.map(({ label, Icon }, index) => (
              <VStack
                as="li"
                key={label}
                xstyle={cs.step}
                aria-label={`${label}, ${index < ui.stage ? "done" : index === ui.stage ? "current" : "upcoming"}`}
                aria-current={index === ui.stage ? "step" : undefined}
              >
                {index < steps.length - 1 && (
                  <Text
                    aria-hidden="true"
                    xstyle={[cs.line, index < ui.stage && cs.lineDone]}
                  >
                    {""}
                  </Text>
                )}
                <HStack
                  xstyle={[
                    cs.dot,
                    index < ui.stage && cs.dotDone,
                    index === ui.stage && cs.dotCurrent,
                  ]}
                >
                  {index < ui.stage ? (
                    <Check size={16} aria-hidden="true" />
                  ) : (
                    <Icon size={16} aria-hidden="true" />
                  )}
                </HStack>
                <Text
                  xstyle={[cs.stepLabel, index === ui.stage && cs.currentLabel]}
                >
                  {label}
                </Text>
              </VStack>
            ))}
          </HStack>
          {facts.length > 0 && (
            <HStack as="dl" xstyle={cs.facts}>
              {facts.map(({ label, value, Icon }, index) => (
                <VStack
                  key={label}
                  xstyle={[
                    cs.fact,
                    index === 0 ? cs.firstFact : cs.nextFact,
                    index === facts.length - 1 && cs.lastFact,
                  ]}
                >
                  <HStack as="dt" xstyle={cs.factLabel}>
                    <Icon
                      {...stylex.props(cs.factIcon)}
                      size={14}
                      aria-hidden="true"
                    />
                    <Text type="inherit">{label}</Text>
                  </HStack>
                  <HStack as="dd" xstyle={cs.factValue}>
                    <Text type="inherit">{value}</Text>
                  </HStack>
                </VStack>
              ))}
            </HStack>
          )}
          <VStack xstyle={cs.section}>
            <Heading level={3} xstyle={cs.sectionTitle}>
              {selected.status === "Completed"
                ? "Collaboration outcome"
                : "Introduction"}
            </Heading>
            <Text as="p" xstyle={cs.introduction}>
              {selected.message || "No introduction provided."}
            </Text>
          </VStack>
          <HStack xstyle={cs.next}>
            <HStack xstyle={cs.statusIcon}>
              {reviews.length && !needsMyReview(selected) ? (
                <FileText size={20} aria-hidden="true" />
              ) : (
                <ui.Icon size={20} aria-hidden="true" />
              )}
            </HStack>
            <VStack xstyle={cs.section}>
              <Heading level={3} xstyle={[cs.sectionTitle, cs.nextTitle]}>
                Next step
              </Heading>
              <Text xstyle={cs.nextCopy}>{next}</Text>
            </VStack>
          </HStack>
          <HStack as="footer" xstyle={cs.footer}>
            <HStack xstyle={cs.statusControl}>
              <Text size="sm" color="secondary">
                Demo status
              </Text>
              <Selector
                label="Demo status"
                isLabelHidden
                size="sm"
                value={selected.status}
                options={collaborationStatuses.map((value) => ({
                  value,
                  label: statusUI[value].label,
                }))}
                onChange={(status) =>
                  onStatus(selected.id, status as Collab["status"])
                }
              />
            </HStack>
            <HStack xstyle={cs.actionGroup}>
              {reviews.length > 0 ? (
                <Button
                  label="Review documents"
                  size="lg"
                  onClick={() => onDocuments(reviews[0].id)}
                />
              ) : selected.status === "Accepted" ? (
                <Button
                  label="Open agreements"
                  size="lg"
                  onClick={() => onDocuments(linkedDocs[0]?.id ?? null)}
                />
              ) : selected.status === "Completed" ? (
                <Button
                  label={
                    hasReview(selected)
                      ? "See written reviews"
                      : "Write a review"
                  }
                  size="lg"
                  onClick={() => onReview(selected)}
                />
              ) : null}
              <Button
                label="Message partner"
                variant="primary"
                size="lg"
                icon={<MessageCircle size={17} aria-hidden="true" />}
                onClick={() => onMessage(selected.partnerId)}
              />
            </HStack>
          </HStack>
        </VStack>
      ) : (
        <VStack
          as="section"
          xstyle={[cs.panel, cs.empty]}
          aria-label="Collaboration details"
        >
          <Text color="secondary">
            Select a collaboration to view its details.
          </Text>
        </VStack>
      )}
    </VStack>
  );
}
