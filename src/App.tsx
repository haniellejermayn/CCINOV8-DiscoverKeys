import {
  Children,
  Fragment,
  isValidElement,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
  type ComponentProps,
} from "react";
import { flushSync } from "react-dom";
import * as stylex from "@stylexjs/stylex";
import { AppShell } from "@astryxdesign/core/AppShell";
import { Grid } from "@astryxdesign/core/Grid";
import {
  VStack,
  HStack,
  Layout,
  LayoutContent,
  StackItem,
} from "@astryxdesign/core/Layout";
import { Button } from "@astryxdesign/core/Button";
import { IconButton } from "@astryxdesign/core/IconButton";
import { Text, Heading } from "@astryxdesign/core/Text";
import { TextInput } from "@astryxdesign/core/TextInput";
import { TextArea } from "@astryxdesign/core/TextArea";
import { Selector } from "@astryxdesign/core/Selector";
import {
  SegmentedControl,
  SegmentedControlItem,
} from "@astryxdesign/core/SegmentedControl";

import { Dialog as CoreDialog, DialogHeader } from "@astryxdesign/core/Dialog";
import { Avatar } from "@astryxdesign/core/Avatar";
import {
  Compass,
  LayoutDashboard,
  Handshake,
  MessageCircle,
  Files,
  Star,
  UserRound,
  Building2,
  Crown,
  Search,
  Bookmark,
  CheckCircle2,
  SlidersHorizontal,
  X,
  Menu,
  Plus,
  Download,
  LogOut,
  ChevronRight,
  ArrowRight,
  Sparkles,
  Megaphone,
} from "lucide-react";
import {
  partners,
  canonicalFormat,
  currentPersona,
  rememberPersona,
  startingState,
  sampleReceivedReviews,
  personas,
  opportunitySamples,
  loadPosts,
  savePosts,
  requestPartners,
  loadState,
  persist,
  byId,
  type Partner,
  type DemoState,
  type Collab,
  type Doc,
  type Opportunity,
  type Persona,
  type Review,
} from "./data";
import { s } from "./styles";
import "./workspaceLayout.css";
import "./popupMotion.css";
import "./workspacePopup.css";
import { MessagesWorkspace } from "./MessagesWorkspace";
import {
  DiscoveryFilters,
  emptyFilters,
  matchesReach,
} from "./DiscoveryFilters";
import { PartnerCard } from "./PartnerCard";
import { PartnershipProfile } from "./PartnershipProfile";
import { LoginPage, SignupPage } from "./SignupPage";
import discoverKeysLogo from "./discoverkeys-logo.svg";
import { PartnerProfilePopup } from "./ProfilePopup";
import { PitchLanding, PersonaOptions } from "./PitchLanding";
import { OpportunityBoard, OpportunityForm } from "./OpportunityBoard";
import { TierCarousel } from "./TierCarousel";
import { readPreferredTier, tiers, type Tier } from "./membershipPlans";

const reviewViews = ["Received", "Written", "To review"] as const;
type ReviewView = (typeof reviewViews)[number];

function reviewFor(collab: Collab, reviews: Review[]) {
  return reviews.find((review) =>
    review.collaborationId
      ? review.collaborationId === collab.id
      : review.partnerId === collab.partnerId &&
        review.program === collab.program,
  );
}

type Page =
  | "Welcome"
  | "Dashboard"
  | "Discover"
  | "Collaborations"
  | "Messages"
  | "Documents"
  | "Reviews"
  | "My Profile"
  | "Organization Page"
  | "Membership"
  | "Sign up"
  | "Log in";
const nav = [
  ["Dashboard", LayoutDashboard],
  ["Discover", Compass],
  ["Collaborations", Handshake],
  ["Messages", MessageCircle],
  ["Documents", Files],
  ["Reviews", Star],
  ["My Profile", UserRound],
  ["Organization Page", Building2],
  ["Membership", Crown],
] as const;
const collaborationStatuses = [
  "Pending Review",
  "Under Partner Review",
  "Accepted",
  "Completed",
] as const satisfies readonly Collab["status"][];
const collaborationViews = ["All", ...collaborationStatuses] as const;

function locationPage(): Page {
  try {
    const hash = decodeURI(location.hash.slice(1));
    if (hash === "Sign up" || hash === "Log in" || hash === "Welcome")
      return hash;
    return nav.find(([name]) => name === hash)?.[0] ?? "Welcome";
  } catch {
    return "Welcome";
  }
}

const nextSteps: Record<Collab["status"], string> = {
  "Pending Review":
    "Review the introduction and confirm whether the scope fits.",
  "Under Partner Review":
    "Follow up in Messages once the partner has reviewed the proposal.",
  Accepted: "Confirm logistics and record the agreement in Documents.",
  Completed: "Share the outcome and leave feedback in Reviews.",
};

const formatMessageTime = () =>
  new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date());

const uid = () => crypto.randomUUID();
// DialogHeader is a Layout region; every dialog uses the documented header/content frame.
function Dialog({
  children,
  ...props
}: Omit<ComponentProps<typeof CoreDialog>, "padding" | "className">) {
  const flatten = (nodes: ReactNode): ReactNode[] =>
    Children.toArray(nodes).flatMap((node) =>
      isValidElement<{ children?: ReactNode }>(node) && node.type === Fragment
        ? flatten(node.props.children)
        : [node],
    );
  const parts = flatten(children);
  const header = parts.find(
    (node) => isValidElement(node) && node.type === DialogHeader,
  );
  const body = parts.filter((node) => node !== header);
  return (
    <CoreDialog
      {...props}
      padding={0}
      className="workspace-popup workspace-dialog"
    >
      <Layout
        padding={0}
        header={
          header ? (
            <VStack className="workspace-dialog__header">{header}</VStack>
          ) : undefined
        }
      >
        <LayoutContent padding={0}>{body}</LayoutContent>
      </Layout>
    </CoreDialog>
  );
}
function matchesFormat(p: Partner, category: string) {
  return p.formats.some((scope) => canonicalFormat(scope) === category);
}
function Copy({
  children,
  muted = false,
  small = false,
}: {
  children: ReactNode;
  muted?: boolean;
  small?: boolean;
}) {
  return (
    <VStack xstyle={small ? s.tiny : muted ? s.soft : undefined}>
      <Text
        color={muted || small ? "secondary" : undefined}
        size={small ? "sm" : undefined}
      >
        {children}
      </Text>
    </VStack>
  );
}
function Empty({
  title,
  body,
  action,
}: {
  title: string;
  body?: string;
  action?: ReactNode;
}) {
  return (
    <VStack xstyle={s.empty}>
      <Heading level={2}>{title}</Heading>
      {body && <Copy muted>{body}</Copy>}
      {action}
    </VStack>
  );
}

function ReviewEmpty({
  title,
  body,
  action,
}: {
  title: string;
  body: string;
  action?: ReactNode;
}) {
  return (
    <VStack className="pitch-review pitch-review-empty" gap={3} hAlign="start">
      <VStack gap={1}>
        <Heading level={3}>{title}</Heading>
        <Text color="secondary">{body}</Text>
      </VStack>
      {action}
    </VStack>
  );
}

function AgreementText({ doc }: { doc: Doc }) {
  if (!doc.kind)
    return <pre className="workspace-agreement">{doc.content}</pre>;

  return (
    <VStack gap={4} className="pitch-agreement" aria-label="Agreement text">
      {doc.content.split("\n\n").map((section) => {
        const [title, ...body] = section.split("\n");
        return (
          <VStack key={title} gap={1}>
            <Heading level={3}>{title}</Heading>
            <Text as="p">{body.join("\n")}</Text>
          </VStack>
        );
      })}
    </VStack>
  );
}

function PageTitle({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <VStack gap={1} paddingBlock={3}>
      <HStack gap={2} justify="between" vAlign="center" wrap="wrap">
        <Heading level={1} className={stylex.props(s.title).className}>
          {title}
        </Heading>
        {action}
      </HStack>
      {description && <Text color="secondary">{description}</Text>}
    </VStack>
  );
}

export default function App() {
  const [persona, setPersona] = useState(currentPersona);
  const [loaded] = useState(() => loadState(persona));
  const [data, setData] = useState<DemoState>(loaded.state);
  const [storageError, setStorageError] = useState(loaded.error);
  const [page, setPage] = useState<Page>(locationPage);
  const [discoverView, setDiscoverView] = useState<
    "Partners" | "Opportunities"
  >("Partners");
  const [posts, setPosts] = useState(loadPosts);
  const [opportunityId, setOpportunityId] = useState<string | null>(null);
  const [lastPublishedId, setLastPublishedId] = useState<string>();
  const [postOpen, setPostOpen] = useState(false);
  const [mobile, setMobile] = useState(window.innerWidth < 768);
  const [wide, setWide] = useState(window.innerWidth >= 1240);
  const [menu, setMenu] = useState(false);
  const [query, setQuery] = useState("");
  const [type, setType] = useState<string>(personas[persona].discover);
  const [filters, setFilters] = useState(emptyFilters);
  const [savedOnly, setSavedOnly] = useState(false);
  const [sort, setSort] = useState("Featured order");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [detail, setDetail] = useState<Partner | null>(null);
  const [request, setRequest] = useState<{
    partner: Partner;
    opportunity?: Opportunity;
  } | null>(null);
  const [notice, setNotice] = useState("");
  const [activeChat, setActiveChat] = useState(
    loaded.state.messages.at(-1)?.partnerId ?? "confidently",
  );
  const [chatOpen, setChatOpen] = useState(false);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [doc, setDoc] = useState<Doc | null>(null);
  const [docForm, setDocForm] = useState(false);
  const [previewDocId, setPreviewDocId] = useState<string | null>(null);
  const documentPreview = useRef<HTMLElement>(null);
  const [reviewCollabId, setReviewCollabId] = useState<string | null>(null);
  const [reviewView, setReviewView] = useState<ReviewView>("Received");
  const [switchProfileOpen, setSwitchProfileOpen] = useState(false);
  const [view, setView] = useState<(typeof collaborationViews)[number]>("All");
  const [collabId, setCollabId] = useState<string | null>(null);
  const collabDetail = useRef<HTMLElement>(null);
  const [resetOpen, setResetOpen] = useState(false);
  const preferredTier = readPreferredTier(data.preferredTier);
  const [tier, setTier] = useState<Tier>(preferredTier ?? "Free");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const appRef = useRef<HTMLElement>(null);
  const [navigationSequence, setNavigationSequence] = useState(0);
  useEffect(() => {
    if (!navigationSequence) return;
    const frame = requestAnimationFrame(() => {
      const heading = appRef.current?.querySelector<HTMLElement>("h1");
      if (heading) {
        heading.tabIndex = -1;
        heading.focus({ preventScroll: true });
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [page, navigationSequence]);
  useEffect(() => {
    const resize = () => {
      setMobile(window.innerWidth < 768);
      setWide(window.innerWidth >= 1240);
    };
    window.addEventListener("resize", resize);
    const hash = () => {
      if (location.hash === "#astryx-app-shell-main") return;
      setReviewCollabId(null);
      setPage(locationPage());
    };
    window.addEventListener("hashchange", hash);
    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("hashchange", hash);
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);
  function notify(text: string) {
    setNotice(text);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setNotice(""), 5000);
  }
  function update(next: DemoState, success: string) {
    setData(next);
    const error = persist(next, persona);
    setStorageError(error);
    notify(error || success);
  }
  function go(p: Page) {
    if (p === "Messages") setChatOpen(false);
    setNavigationSequence((n) => n + 1);
    const change = () => flushSync(() => setPage(p));
    const transitions = document as Document & {
      startViewTransition?: (update: () => void) => unknown;
    };
    if (
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
      transitions.startViewTransition
    )
      transitions.startViewTransition(change);
    else change();
    location.hash = p === "Welcome" ? "" : encodeURI(p);
    setMenu(false);
    setDetail(null);
    setView("All");
  }
  function activatePersona(next: Persona, state: DemoState, error: string) {
    rememberPersona(next);
    setPersona(next);
    setData(state);
    setStorageError(error);
    setType(personas[next].discover);
    setDiscoverView("Partners");
    setOpportunityId(null);
    setCollabId(null);
    setPreviewDocId(null);
    setReviewCollabId(null);
    setReviewView("Received");
    setDrafts({});
    setActiveChat(state.messages.at(-1)?.partnerId ?? "confidently");
    setChatOpen(false);
    setTier(readPreferredTier(state.preferredTier) ?? "Free");
    setNotice("");
    clear();
  }

  function enterPersona(next: Persona) {
    if (
      page !== "Welcome" &&
      page !== "Sign up" &&
      page !== "Log in" &&
      next === persona
    ) {
      setSwitchProfileOpen(false);
      return;
    }
    const restored = loadState(next);
    activatePersona(next, restored.state, restored.error);
    setSwitchProfileOpen(false);
    go("Dashboard");
  }

  function openDiscover(next: typeof discoverView) {
    setDiscoverView(next);
    go("Discover");
  }
  const { industries, formats, reach, verified } = filters;
  const activeFilters =
    industries.length + formats.length + reach.length + Number(verified);
  const candidates = partners.filter(
    (p) =>
      p.id !== personas[persona].partnerId &&
      (type === "All partners" ||
        p.type ===
          (type === "Companies" ? "Company" : "Student organization")) &&
      (!verified || p.verified) &&
      (!savedOnly || data.saved.includes(p.id)) &&
      (!formats.length || formats.some((f) => matchesFormat(p, f))) &&
      matchesReach(p.demoStudentReach, reach) &&
      `${p.name} ${p.industry} ${p.description} ${p.formats.join(" ")}`
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  const industryCounts = new Map(
    partners.map((partner) => [partner.industry, 0]),
  );
  candidates.forEach(({ industry }) =>
    industryCounts.set(industry, (industryCounts.get(industry) ?? 0) + 1),
  );
  const filtered = candidates
    .filter(
      (partner) => !industries.length || industries.includes(partner.industry),
    )
    .sort((a, b) =>
      sort === "Name A–Z"
        ? a.name.localeCompare(b.name)
        : sort === "Highest rated"
          ? b.rating - a.rating
          : 0,
    );
  const toggleSave = (id: string) =>
    update(
      {
        ...data,
        saved: data.saved.includes(id)
          ? data.saved.filter((x) => x !== id)
          : [...data.saved, id],
      },
      data.saved.includes(id)
        ? "Partner removed from saved."
        : "Partner saved.",
    );
  const clear = () => {
    setFilters(emptyFilters);
    setQuery("");
    setSavedOnly(false);
  };
  function messagePartner(p: Partner) {
    setActiveChat(p.id);
    go("Messages");
    setChatOpen(true);
    setDetail(null);
  }
  const count = data.saved.length;
  const rail = (
    <VStack xstyle={s.rail} as="nav" aria-label="Main navigation">
      <VStack gap={1}>
        {nav.map(([label, Icon]) => (
          <Fragment key={label}>
            <a
              href={`#${encodeURI(label)}`}
              onClick={(e) => {
                e.preventDefault();
                if (label === "Discover") openDiscover("Partners");
                else go(label);
              }}
              aria-current={page === label ? "page" : undefined}
              {...stylex.props(s.railLink, page === label && s.selected)}
            >
              <Icon size={19} />
              {label}
            </a>
          </Fragment>
        ))}
      </VStack>
      <VStack gap={3} xstyle={s.railBottom}>
        <a
          href="#Welcome"
          onClick={(e) => {
            e.preventDefault();
            setMenu(false);
            setSwitchProfileOpen(true);
          }}
          {...stylex.props(s.railLink)}
        >
          <LogOut size={18} />
          Switch profile
        </a>
        <a
          href="#Sign%20up"
          onClick={(event) => {
            event.preventDefault();
            go("Sign up");
          }}
          {...stylex.props(s.railLink)}
        >
          <Plus size={18} aria-hidden="true" />
          Sign up
        </a>
      </VStack>
    </VStack>
  );
  const top = (
    <HStack vAlign="center" gap={mobile ? 2 : 3} xstyle={s.top}>
      {mobile && (
        <IconButton
          label="Open navigation"
          icon={<Menu size={20} />}
          variant="ghost"
          onClick={() => setMenu(true)}
        />
      )}
      <VStack xstyle={s.grow}>
        <a
          href="#Dashboard"
          onClick={(event) => {
            event.preventDefault();
            go("Dashboard");
          }}
          {...stylex.props(s.brand)}
        >
          <img
            src={discoverKeysLogo}
            alt="DiscoverKeys"
            width={724}
            height={106}
            {...stylex.props(s.brandImage)}
          />
        </a>
      </VStack>
      {!mobile && page !== "Discover" && (
        <TextInput
          label="Search directory"
          controlXstyle={s.searchControl}
          isLabelHidden
          value={query}
          onChange={setQuery}
          onEnter={() => openDiscover("Partners")}
          placeholder="Search partners…"
          startIcon={<Search size={18} />}
        />
      )}
      {mobile ? (
        <IconButton
          label={`My profile, ${data.profile.name}`}
          variant="ghost"
          icon={
            <span aria-hidden="true">
              <Avatar name={data.profile.name} size="sm" />
            </span>
          }
          onClick={() => go("My Profile")}
        />
      ) : (
        <Button
          label={data.profile.name}
          variant="ghost"
          icon={
            <span aria-hidden="true">
              <Avatar name={data.profile.name} size="sm" />
            </span>
          }
          onClick={() => go("My Profile")}
        />
      )}
    </HStack>
  );
  const filterProps = {
    values: filters,
    onChange: setFilters,
    industryCounts,
    total: filtered.length,
  };
  const ownPartner = byId(personas[persona].partnerId);
  const partnerOptions = requestPartners
    .filter((partner) => partner.id !== ownPartner.id)
    .map((partner) => ({ value: partner.id, label: partner.name }));
  const allPosts = [
    ...posts,
    ...opportunitySamples.filter((post) => post.partnerId !== ownPartner.id),
    ...opportunitySamples.filter((post) => post.partnerId === ownPartner.id),
  ];
  const discovered = (
    <Layout height="fill" padding={0}>
      <LayoutContent padding={0} label="Partner directory">
        <VStack gap={4} xstyle={s.workspace}>
          <Heading level={1} className={stylex.props(s.pageName).className}>
            Discover
          </Heading>
          <HStack
            className="collaboration-filters pitch-discover-nav"
            role="group"
            aria-label="Discover views"
          >
            {(["Partners", "Opportunities"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                aria-pressed={discoverView === tab}
                onClick={() => setDiscoverView(tab)}
              >
                {tab}
              </button>
            ))}
          </HStack>
          {discoverView === "Opportunities" ? (
            <OpportunityBoard
              key={lastPublishedId}
              posts={allPosts}
              ownId={ownPartner.id}
              selectedId={opportunityId}
              onSelect={setOpportunityId}
              onPost={() => setPostOpen(true)}
              onProfile={(id) =>
                id === ownPartner.id
                  ? go("Organization Page")
                  : setDetail(byId(id))
              }
              onRequest={(opportunity) =>
                setRequest({
                  partner: byId(opportunity.partnerId),
                  opportunity,
                })
              }
            />
          ) : (
            <>
              <VStack xstyle={s.mvpPanel} padding={4} gap={3}>
                <HStack gap={3} wrap="wrap" vAlign="center">
                  <StackItem size="fill">
                    <TextInput
                      label="Search partners"
                      controlXstyle={s.searchControl}
                      isLabelHidden
                      type="search"
                      value={query}
                      onChange={setQuery}
                      startIcon={<Search size={19} />}
                      placeholder="Search partners, industries or formats…"
                      hasClear
                      size="lg"
                    />
                  </StackItem>
                  <Selector
                    label="Sort partners"
                    value={sort}
                    onChange={setSort}
                    options={["Featured order", "Highest rated", "Name A–Z"]}
                    variant="secondary"
                    isLabelHidden
                  />
                  {!wide && (
                    <Button
                      label={
                        activeFilters ? `Filters (${activeFilters})` : "Filters"
                      }
                      icon={<SlidersHorizontal size={17} />}
                      onClick={() => setFiltersOpen(true)}
                    />
                  )}
                </HStack>
                <HStack gap={2} wrap="wrap" vAlign="center">
                  <Selector
                    label="Partner type"
                    value={type}
                    onChange={setType}
                    options={[
                      "Companies",
                      "Student organizations",
                      "All partners",
                    ]}
                    variant="secondary"
                    isLabelHidden
                  />
                  <Button
                    label={`Saved${count ? ` (${count})` : ""}`}
                    variant={savedOnly ? "secondary" : "ghost"}
                    icon={<Bookmark size={17} />}
                    onClick={() => setSavedOnly(!savedOnly)}
                  />
                  <output aria-live="polite">
                    <Text color="secondary" size="sm">
                      {filtered.length}{" "}
                      {filtered.length === 1 ? "result" : "results"}
                    </Text>
                  </output>
                </HStack>
              </VStack>
              <VStack xstyle={[s.discoverLayout, wide && s.discoverWide]}>
                {wide && (
                  <aside {...stylex.props(s.mvpPanel)}>
                    <DiscoveryFilters {...filterProps} />
                  </aside>
                )}
                {filtered.length ? (
                  <VStack
                    xstyle={[
                      s.partnerGrid,
                      filtered.length <= 2 && s.sparsePartnerGrid,
                      filtered.length === 1 && s.singlePartnerGrid,
                    ]}
                  >
                    {filtered.map((p) => (
                      <PartnerCard
                        key={p.id}
                        partner={p}
                        saved={data.saved.includes(p.id)}
                        onOpen={() => setDetail(p)}
                        onCollaborate={() => setRequest({ partner: p })}
                        onToggleSave={() => toggleSave(p.id)}
                      />
                    ))}
                  </VStack>
                ) : (
                  <Empty
                    title="No partners match yet."
                    body="Try a broader search or remove a filter."
                    action={<Button label="Clear filters" onClick={clear} />}
                  />
                )}
              </VStack>
            </>
          )}
        </VStack>
      </LayoutContent>
    </Layout>
  );
  const byStatus = (status: Collab["status"]) =>
    data.collabs.filter((item) => item.status === status).length;
  const dashboardMetrics = [
    {
      label: "Active inquiries",
      value: byStatus("Pending Review") + byStatus("Under Partner Review"),
      Icon: MessageCircle,
      tone: "mist",
    },
    {
      label: "Accepted collaborations",
      value: byStatus("Accepted"),
      Icon: Handshake,
      tone: "sky",
    },
    {
      label: "Documents in review",
      value: data.docs.filter((item) => item.status === "In review").length,
      Icon: Files,
      tone: "cornflower",
    },
    {
      label: "Completed partnerships",
      value: byStatus("Completed"),
      Icon: CheckCircle2,
      tone: "navy",
    },
  ];
  const latestMessage = data.messages.at(-1);
  const nextDocument = data.docs.find((item) => item.status === "In review");
  const pipelineCollaborations = data.collabs
    .filter((item) => item.status !== "Completed")
    .slice(0, 3);
  const dashboard = (
    <VStack gap={4}>
      <HStack
        xstyle={[s.mvpPanel, s.welcomeFrame]}
        gap={4}
        padding={4}
        vAlign="center"
        wrap="wrap"
      >
        <Avatar name={data.profile.name} size="lg" shape="rounded" />
        <VStack gap={1} className="pitch-welcome-copy">
          <Heading
            level={1}
            className={stylex.props(s.dashboardTitle).className}
          >
            Welcome back, {data.profile.name}
          </Heading>
          <Copy muted>
            {data.profile.organization} · {personas[persona].label}
          </Copy>
        </VStack>
        <Button
          label="Browse opportunities"
          variant="primary"
          endContent={<ArrowRight size={17} aria-hidden="true" />}
          onClick={() => openDiscover("Opportunities")}
        />
      </HStack>
      <dl className="dashboard-metrics" aria-label="Partnership metrics">
        {dashboardMetrics.map(({ label, value, Icon, tone }) => (
          <VStack key={label} className="dashboard-metric" data-tone={tone}>
            <dt>
              <VStack
                className="dashboard-metric__icon"
                hAlign="center"
                vAlign="center"
              >
                <Icon size={19} aria-hidden="true" />
              </VStack>
              {label}
            </dt>
            <dd>{value}</dd>
          </VStack>
        ))}
      </dl>
      <VStack xstyle={s.dashboardGrid}>
        <section
          className="dashboard-pipeline"
          aria-labelledby="dashboard-pipeline-heading"
        >
          <HStack justify="between" vAlign="center" gap={3} wrap="wrap">
            <Heading
              id="dashboard-pipeline-heading"
              level={2}
              className={stylex.props(s.heading).className}
            >
              Active collaboration pipeline
            </Heading>
            <Button
              label="All collaborations"
              variant="secondary"
              onClick={() => go("Collaborations")}
            />
          </HStack>
          {pipelineCollaborations.length ? (
            <table
              className="dashboard-pipeline__table"
              role="table"
              aria-labelledby="dashboard-pipeline-heading"
            >
              <thead role="rowgroup">
                <tr role="row">
                  <th scope="col" role="columnheader">
                    Partner &amp; program
                  </th>
                  <th scope="col" role="columnheader">
                    Opportunity scope
                  </th>
                  <th scope="col" role="columnheader">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody role="rowgroup">
                {pipelineCollaborations.map((c) => (
                  <tr key={c.id} role="row">
                    <th scope="row" role="rowheader">
                      <span className="dashboard-pipeline__partner">
                        {byId(c.partnerId).name}
                      </span>
                      <span className="dashboard-pipeline__program">
                        {c.program}
                      </span>
                    </th>
                    <td role="cell">
                      <span
                        className="dashboard-pipeline__compact-label"
                        aria-hidden="true"
                      >
                        Opportunity scope
                      </span>
                      {c.scope}
                    </td>
                    <td role="cell">
                      <span
                        className="dashboard-pipeline__compact-label"
                        aria-hidden="true"
                      >
                        Status
                      </span>
                      <span
                        className={`dashboard-pipeline__status ${
                          stylex.props(
                            s.status,
                            c.status === "Accepted" && s.statusAccepted,
                            c.status === "Under Partner Review" &&
                              s.statusReview,
                          ).className
                        }`}
                      >
                        {c.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <Copy muted>No active collaborations.</Copy>
          )}
        </section>
        <VStack gap={4}>
          <VStack gap={3} xstyle={s.mvpPanel} padding={4}>
            <Heading level={2} className={stylex.props(s.heading).className}>
              Recent communications
            </Heading>
            {latestMessage ? (
              <HStack gap={3} xstyle={s.messagePreview} padding={3}>
                <Avatar name={byId(latestMessage.partnerId).name} size="sm" />
                <VStack gap={1}>
                  <Text weight="bold">
                    {byId(latestMessage.partnerId).name}
                  </Text>
                  <Text color="accent" size="sm">
                    {latestMessage.mine
                      ? "Last message from you"
                      : "Latest partner message"}
                  </Text>
                  <Text
                    color="secondary"
                    size="sm"
                    className="pitch-message-snippet"
                  >
                    “{latestMessage.body}”
                  </Text>
                </VStack>
              </HStack>
            ) : (
              <Copy muted>No messages yet.</Copy>
            )}
            <Button
              label="View all messages"
              variant="primary"
              onClick={() => go("Messages")}
            />
          </VStack>
          <VStack gap={3} xstyle={s.mvpPanel} padding={4}>
            <Heading level={2} className={stylex.props(s.heading).className}>
              Document to review
            </Heading>
            {nextDocument ? (
              <>
                <Text weight="bold">{nextDocument.name}</Text>
                <Text color="secondary" size="sm">
                  {nextDocument.summary ?? byId(nextDocument.partnerId).name}
                </Text>
                <Button
                  label="Open document"
                  variant="ghost"
                  onClick={() => {
                    go("Documents");
                    setPreviewDocId(nextDocument.id);
                    setDoc(nextDocument);
                  }}
                />
              </>
            ) : (
              <Copy muted>No agreements awaiting review.</Copy>
            )}
          </VStack>
        </VStack>
      </VStack>
    </VStack>
  );
  const visibleCollaborations = data.collabs.filter(
    (item) => view === "All" || item.status === view,
  );
  const selectedCollab =
    visibleCollaborations.find((item) => item.id === collabId) ??
    visibleCollaborations[0];
  const selectedReview =
    selectedCollab && reviewFor(selectedCollab, data.reviews);
  const awaitingReviews = data.collabs.filter(
    (item) => item.status === "Completed" && !reviewFor(item, data.reviews),
  );
  const reviewProject = awaitingReviews.find(({ id }) => id === reviewCollabId);
  const receivedReviews = sampleReceivedReviews(persona);
  const visibleReviews =
    reviewView === "Received" ? receivedReviews : data.reviews;
  const collaborations = (
    <>
      <PageTitle
        title="Collaborations"
        description="Track partnership inquiries, decisions, and next steps."
        action={
          <Button
            label="Find a partner"
            variant="primary"
            icon={<Plus size={18} />}
            onClick={() => openDiscover("Partners")}
          />
        }
      />
      <VStack xstyle={s.pitchSplit}>
        <VStack
          as="section"
          className="workspace-panel pitch-list-panel"
          aria-label="Collaboration requests"
        >
          <HStack as="header" className="pitch-panel-heading">
            <Heading level={2}>Partnership pipeline</Heading>
          </HStack>
          <HStack
            className="collaboration-filters"
            role="group"
            aria-label="Filter collaborations by status"
          >
            {collaborationViews.map((status) => (
              <button
                key={status}
                type="button"
                aria-pressed={view === status}
                onClick={() => setView(status)}
              >
                {status}
                <small>
                  {status === "All" ? data.collabs.length : byStatus(status)}
                </small>
              </button>
            ))}
          </HStack>
          {visibleCollaborations.length ? (
            <VStack as="ul" className="pitch-records">
              {visibleCollaborations.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    className="pitch-record-button pitch-record-button--collab"
                    aria-pressed={item.id === selectedCollab?.id}
                    onClick={() => {
                      setCollabId(item.id);
                      if (window.matchMedia("(max-width: 65.99rem)").matches)
                        collabDetail.current?.focus();
                    }}
                  >
                    <Text as="span" weight="bold">
                      {item.program}
                    </Text>
                    <Text size="sm" color="secondary">
                      {byId(item.partnerId).name} ·{" "}
                      {item.incoming ? "Incoming" : "Sent"}
                    </Text>
                    <Text
                      as="span"
                      size="sm"
                      className="pitch-status"
                      data-status={item.status}
                    >
                      {item.status}
                    </Text>
                    <ChevronRight size={17} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </VStack>
          ) : (
            <Empty title="No collaborations match this status" />
          )}
        </VStack>
        {selectedCollab && (
          <VStack
            as="section"
            className="workspace-panel pitch-opportunity-detail"
            gap={4}
            aria-label="Collaboration details"
            tabIndex={-1}
            ref={collabDetail}
          >
            <header>
              <Heading level={2}>{selectedCollab.program}</Heading>
              <Text color="secondary">
                {byId(selectedCollab.partnerId).name} ·{" "}
                {selectedCollab.incoming ? "Incoming inquiry" : "Sent inquiry"}
              </Text>
            </header>
            <HStack
              gap={2}
              wrap="wrap"
              className="pitch-opportunity-detail__facts"
            >
              <Text
                as="span"
                size="sm"
                className="pitch-status"
                data-status={selectedCollab.status}
              >
                {selectedCollab.status}
              </Text>
              <Text size="sm">{selectedCollab.scope}</Text>
            </HStack>
            <VStack gap={1}>
              <Heading level={3}>
                {selectedCollab.status === "Completed"
                  ? "Collaboration outcome"
                  : "Introduction"}
              </Heading>
              <Text color="secondary">{selectedCollab.message}</Text>
            </VStack>
            <VStack gap={1} className="pitch-next-step">
              <Heading level={3}>Next step</Heading>
              <Text size="sm" color="secondary">
                {selectedCollab.status === "Pending Review" &&
                !selectedCollab.incoming
                  ? "Follow up in Messages if your partner needs clarification."
                  : selectedCollab.status === "Completed" && selectedReview
                    ? "Feedback for this collaboration is in Written reviews."
                    : nextSteps[selectedCollab.status]}
              </Text>
            </VStack>
            <HStack gap={2} wrap="wrap" vAlign="end" as="footer">
              <Selector
                label="Status"
                size="sm"
                value={selectedCollab.status}
                options={[...collaborationStatuses]}
                onChange={(value) =>
                  update(
                    {
                      ...data,
                      collabs: data.collabs.map((item) =>
                        item.id === selectedCollab.id
                          ? { ...item, status: value as Collab["status"] }
                          : item,
                      ),
                    },
                    "Collaboration status updated in the preview.",
                  )
                }
              />
              {selectedCollab.status === "Completed" ? (
                <Button
                  label={
                    selectedReview ? "See written reviews" : "Write a review"
                  }
                  variant={selectedReview ? "secondary" : "primary"}
                  onClick={() => {
                    if (!selectedReview) setReviewCollabId(selectedCollab.id);
                    else {
                      setReviewView("Written");
                      go("Reviews");
                    }
                  }}
                />
              ) : (
                <Button
                  label={
                    selectedCollab.status === "Accepted"
                      ? "Open agreements"
                      : `Message ${byId(selectedCollab.partnerId).name}`
                  }
                  variant="primary"
                  onClick={() => {
                    if (selectedCollab.status === "Accepted") {
                      setPreviewDocId(
                        data.docs.find(
                          (item) => item.partnerId === selectedCollab.partnerId,
                        )?.id ?? null,
                      );
                      go("Documents");
                    } else messagePartner(byId(selectedCollab.partnerId));
                  }}
                />
              )}
            </HStack>
          </VStack>
        )}
      </VStack>
    </>
  );
  const chatIds = [
    ...new Set([
      ...data.messages.map((m) => m.partnerId),
      ...data.collabs.map((c) => c.partnerId),
      activeChat,
    ]),
  ];
  const messages = (
    <MessagesWorkspace
      conversationIds={chatIds}
      messages={data.messages}
      documents={data.docs}
      activeId={activeChat}
      threadOpen={chatOpen}
      draft={drafts[activeChat] ?? ""}
      onSelect={(id) => {
        setActiveChat(id);
        setChatOpen(true);
      }}
      onBack={() => setChatOpen(false)}
      onDraft={(value) =>
        setDrafts((current) => ({ ...current, [activeChat]: value }))
      }
      onSave={() => {
        const body = drafts[activeChat]?.trim();
        if (!body) return;
        update(
          {
            ...data,
            messages: [
              ...data.messages,
              {
                id: uid(),
                partnerId: activeChat,
                body,
                mine: true,
                time: formatMessageTime(),
              },
            ],
          },
          "Message saved to your workspace.",
        );
        setDrafts((current) => ({ ...current, [activeChat]: "" }));
      }}
      onProfile={setDetail}
      onDocument={setDoc}
    />
  );
  const previewDoc =
    data.docs.find((item) => item.id === previewDocId) ?? data.docs[0];
  const documents = (
    <>
      <PageTitle
        title="Documents"
        description="Review the scope and commitments behind each campus partnership."
        action={
          <Button
            label="Add document"
            variant="primary"
            icon={<Plus size={18} />}
            onClick={() => setDocForm(true)}
          />
        }
      />
      <VStack xstyle={s.pitchSplit}>
        <VStack
          as="section"
          className="workspace-panel pitch-list-panel"
          aria-labelledby="agreement-list"
        >
          <HStack
            as="header"
            className="pitch-panel-heading"
            vAlign="center"
            justify="between"
            gap={2}
          >
            <Heading level={2} id="agreement-list">
              Agreement library
            </Heading>
            <Text size="sm" color="secondary">
              {data.docs.length}{" "}
              {data.docs.length === 1 ? "document" : "documents"}
            </Text>
          </HStack>
          <VStack as="ul" className="pitch-records">
            {data.docs.map((item) => (
              <li key={item.id}>
                <button
                  className="pitch-record-button"
                  type="button"
                  aria-pressed={item.id === previewDoc?.id}
                  onClick={() => {
                    setPreviewDocId(item.id);
                    if (window.matchMedia("(max-width: 65.99rem)").matches) {
                      documentPreview.current?.focus();
                    }
                  }}
                >
                  <Text as="span" weight="bold">
                    {item.name}
                  </Text>
                  <Text size="sm" color="secondary">
                    {byId(item.partnerId).name} ·{" "}
                    {item.kind ?? "Workspace document"}
                  </Text>
                  <Text
                    as="span"
                    size="sm"
                    className="pitch-status"
                    data-status={item.status}
                  >
                    {item.status}
                  </Text>
                  <ChevronRight size={17} aria-hidden="true" />
                </button>
              </li>
            ))}
          </VStack>
        </VStack>
        <VStack
          as="section"
          className="workspace-panel pitch-opportunity-detail"
          gap={4}
          aria-labelledby="agreement-preview"
          ref={documentPreview}
          tabIndex={-1}
        >
          <HStack
            as="header"
            gap={3}
            justify="between"
            vAlign="start"
            wrap="wrap"
          >
            <VStack gap={2}>
              <Heading level={2} id="agreement-preview">
                {previewDoc?.name ?? "Document preview"}
              </Heading>
              {previewDoc && (
                <>
                  <Text color="secondary" size="sm">
                    {byId(previewDoc.partnerId).name} ·{" "}
                    {previewDoc.kind ?? "Workspace document"}
                  </Text>
                  <HStack gap={2} wrap="wrap" vAlign="center">
                    <Text
                      as="span"
                      size="sm"
                      className="pitch-status"
                      data-status={previewDoc.status}
                    >
                      {previewDoc.status}
                    </Text>
                    <Text color="secondary" size="sm">
                      Recorded{" "}
                      {new Intl.DateTimeFormat("en", {
                        dateStyle: "medium",
                        timeZone: "UTC",
                      }).format(new Date(previewDoc.date))}
                    </Text>
                  </HStack>
                </>
              )}
            </VStack>
            {previewDoc && (
              <Button
                variant="primary"
                label="Open document"
                onClick={() => setDoc(previewDoc)}
              />
            )}
          </HStack>
          {previewDoc ? (
            <>
              {previewDoc.summary && (
                <Text className="pitch-agreement-summary">
                  {previewDoc.summary}
                </Text>
              )}
              <AgreementText doc={previewDoc} />
            </>
          ) : (
            <p>Add a document to see it here.</p>
          )}
        </VStack>
      </VStack>
    </>
  );
  const reviews = (
    <>
      <PageTitle
        title="Reviews"
        description="Read partner feedback and reflect on completed collaborations."
      />
      <VStack xstyle={[s.pitchSplit, s.pitchReviewSplit]}>
        <VStack
          as="section"
          className="workspace-panel pitch-list-panel"
          aria-labelledby="review-list"
        >
          <VStack as="header" className="pitch-panel-heading" gap={3}>
            <Heading level={2} id="review-list">
              Partnership feedback
            </Heading>
            <VStack hAlign="start">
              <SegmentedControl
                label="Review view"
                value={reviewView}
                onChange={(value) => {
                  const next = reviewViews.find((view) => view === value);
                  if (next) setReviewView(next);
                }}
              >
                {reviewViews.map((view) => (
                  <SegmentedControlItem key={view} value={view} label={view} />
                ))}
              </SegmentedControl>
            </VStack>
            <Text size="sm" color="secondary">
              {reviewView === "Received"
                ? "Sample feedback from partners to your organization."
                : reviewView === "Written"
                  ? "Sample feedback and reviews saved in this workspace."
                  : "Completed collaborations awaiting your feedback."}
            </Text>
          </VStack>
          {reviewView === "To review" ? (
            awaitingReviews.length ? (
              <VStack as="ul" className="pitch-records">
                {awaitingReviews.map((collaboration) => (
                  <HStack
                    as="li"
                    key={collaboration.id}
                    className="pitch-review"
                    gap={3}
                    vAlign="center"
                    justify="between"
                    wrap="wrap"
                  >
                    <VStack gap={0.5}>
                      <Heading level={3}>{collaboration.program}</Heading>
                      <Text size="sm" color="secondary">
                        {byId(collaboration.partnerId).name}
                      </Text>
                    </VStack>
                    <Button
                      label="Write a review"
                      variant="secondary"
                      size="sm"
                      onClick={() => setReviewCollabId(collaboration.id)}
                    />
                  </HStack>
                ))}
              </VStack>
            ) : (
              <ReviewEmpty
                title="No collaborations to review"
                body="Newly completed collaborations will appear here."
                action={
                  <Button
                    label="View collaborations"
                    variant="secondary"
                    onClick={() => go("Collaborations")}
                  />
                }
              />
            )
          ) : visibleReviews.length ? (
            <VStack as="ul" className="pitch-records">
              {visibleReviews.map((r) => (
                <VStack as="li" key={r.id} gap={3} className="pitch-review">
                  <HStack justify="between" wrap="wrap" gap={2} vAlign="start">
                    <VStack gap={0.5}>
                      <Heading level={3}>
                        {reviewView === "Received"
                          ? (r.authorRole ?? r.author)
                          : byId(r.partnerId).name}
                      </Heading>
                      {r.program && (
                        <Text size="sm" color="secondary">
                          {r.program}
                        </Text>
                      )}
                    </VStack>
                    <HStack
                      gap={1}
                      vAlign="center"
                      className="pitch-rating"
                      aria-label={`${r.rating} out of 5`}
                    >
                      <Star size={16} fill="currentColor" aria-hidden="true" />
                      <Text as="span" weight="bold">
                        {r.rating} / 5
                      </Text>
                    </HStack>
                  </HStack>
                  <blockquote className="pitch-quote">
                    <Text>{r.body}</Text>
                  </blockquote>
                  <HStack vAlign="center" gap={2}>
                    <Avatar name={r.author} size="sm" />
                    <VStack gap={0.5}>
                      <Text size="sm" weight="bold">
                        {r.author}
                      </Text>
                      {reviewView === "Written" && r.authorRole && (
                        <Text color="secondary" size="sm">
                          {r.authorRole}
                        </Text>
                      )}
                    </VStack>
                  </HStack>
                </VStack>
              ))}
            </VStack>
          ) : (
            <ReviewEmpty
              title={
                reviewView === "Received"
                  ? "No feedback received"
                  : "No reviews written"
              }
              body={
                reviewView === "Received"
                  ? "Partner feedback for this workspace appears here."
                  : "Choose a completed collaboration to write your first review."
              }
              action={
                reviewView === "Written" && (
                  <Button
                    label="See collaborations to review"
                    variant="secondary"
                    onClick={() => setReviewView("To review")}
                  />
                )
              }
            />
          )}
        </VStack>
        <VStack
          as="aside"
          className="workspace-panel"
          aria-labelledby="partner-ratings"
          gap={2}
        >
          <Heading level={2} id="partner-ratings">
            Sample partner ratings
          </Heading>
          <VStack className="workspace-context-list">
            {requestPartners
              .filter((partner) => partner.type !== ownPartner.type)
              .map((partner) => (
                <button
                  type="button"
                  key={partner.id}
                  onClick={() => setDetail(partner)}
                >
                  {partner.name}
                  <strong>{partner.rating} / 5</strong>
                </button>
              ))}
          </VStack>
        </VStack>
      </VStack>
    </>
  );
  const membership = (
    <>
      <PageTitle
        title="Membership"
        description="Explore free partnership tools and proposed options for company teams."
      />
      <Grid gap={5} align="start" xstyle={s.membershipSplit}>
        <VStack className="membership-tier-column" gap={3}>
          <TierCarousel tier={tier} onChange={setTier} />
          <VStack
            as="section"
            className="membership-selection"
            gap={2}
            aria-labelledby="membership-plan-selection"
          >
            <Heading level={2} id="membership-plan-selection">
              Compare plans
            </Heading>
            <HStack
              className="membership-selection__options"
              gap={1}
              role="group"
              aria-label="Membership tier"
            >
              {tiers.map((name) => (
                <button
                  key={name}
                  type="button"
                  aria-pressed={tier === name}
                  onClick={() => setTier(name)}
                >
                  {name}
                </button>
              ))}
            </HStack>
            <HStack gap={2} wrap="wrap" vAlign="center">
              <Button
                label="Save preference"
                size="sm"
                isDisabled={preferredTier === tier}
                onClick={() =>
                  update(
                    { ...data, preferredTier: tier },
                    `${tier} saved as your preferred plan.`,
                  )
                }
              />
              {preferredTier && (
                <Text as="span" size="sm" aria-live="polite">
                  Preferred plan: {preferredTier}
                </Text>
              )}
            </HStack>
            <Text size="sm" color="secondary">
              Plan preferences are stored on this device.
            </Text>
          </VStack>
        </VStack>
        <VStack
          as="section"
          className="workspace-panel membership-offerings"
          aria-labelledby="revenue-options"
        >
          <Heading level={2} id="revenue-options">
            Planned company offerings
          </Heading>
          <VStack as="ul" gap={3} className="pitch-revenue">
            {(
              [
                [
                  "Company subscriptions",
                  Crown,
                  "Monthly or annual access to advanced partner matching, outreach tools, and engagement analytics.",
                ],
                [
                  "Paid opportunity postings",
                  Megaphone,
                  "A one-time posting option for a targeted sponsorship call, hackathon, or campus campaign.",
                ],
                [
                  "Featured listings",
                  Sparkles,
                  "Promote a company profile or opportunity to relevant student organizations.",
                ],
              ] as const
            ).map(([title, Icon, description]) => (
              <HStack as="li" gap={3} vAlign="start" key={title}>
                <VStack
                  className="pitch-icon"
                  hAlign="center"
                  vAlign="center"
                  aria-hidden="true"
                >
                  <Icon size={19} />
                </VStack>
                <VStack gap={1}>
                  <Heading level={3}>{title}</Heading>
                  <Text color="secondary">{description}</Text>
                </VStack>
              </HStack>
            ))}
          </VStack>
        </VStack>
      </Grid>
      <HStack
        as="section"
        className="membership-workspace-settings"
        gap={3}
        vAlign="center"
        justify="between"
        wrap="wrap"
        aria-labelledby="membership-workspace-settings"
      >
        <VStack gap={1}>
          <Heading level={2} id="membership-workspace-settings">
            Workspace settings
          </Heading>
          <Text size="sm" color="secondary">
            Restore your workspace to its starting state. Your saved changes on
            this device will be removed.
          </Text>
        </VStack>
        <Button
          label="Reset workspace"
          size="sm"
          onClick={() => setResetOpen(true)}
        />
      </HStack>
    </>
  );
  const profile = (
    <PartnershipProfile
      key={page}
      data={data}
      organization={page === "Organization Page"}
      partnerId={ownPartner.id}
      company={persona === "company"}
      onSave={(profile) =>
        update(
          { ...data, profile },
          page === "Organization Page"
            ? "Organization saved."
            : "Profile saved.",
        )
      }
      onNavigate={(destination) => {
        if (destination === "Discover") {
          clear();
          openDiscover("Partners");
        } else go(destination);
      }}
      onPartner={setDetail}
      onMessage={messagePartner}
      onDocument={setDoc}
    />
  );
  const content =
    page === "Dashboard"
      ? dashboard
      : page === "Collaborations"
        ? collaborations
        : page === "Messages"
          ? messages
          : page === "Documents"
            ? documents
            : page === "Reviews"
              ? reviews
              : page === "Membership"
                ? membership
                : profile;
  const publicPage =
    page === "Welcome" || page === "Log in" || page === "Sign up";
  const rolePicker = switchProfileOpen && (
    <Dialog isOpen onOpenChange={setSwitchProfileOpen} width="38rem">
      <DialogHeader
        title={publicPage ? "Choose a demo profile" : "Switch profile"}
        onOpenChange={setSwitchProfileOpen}
      />
      <VStack className="workspace-dialog__body" gap={4}>
        <Text color="secondary">
          Explore DiscoverKeys from either side of a campus partnership.
        </Text>
        <PersonaOptions
          active={publicPage ? undefined : persona}
          onSelect={enterPersona}
        />
        {!publicPage && (
          <HStack>
            <Button
              label="Back to introduction"
              variant="ghost"
              onClick={() => {
                setSwitchProfileOpen(false);
                go("Welcome");
              }}
            />
          </HStack>
        )}
      </VStack>
    </Dialog>
  );
  if (page === "Welcome") {
    return (
      <VStack ref={appRef} xstyle={s.root}>
        <PitchLanding
          onStart={() => setSwitchProfileOpen(true)}
          onLogin={() => go("Log in")}
          onSignup={() => go("Sign up")}
        />
        {rolePicker}
      </VStack>
    );
  }
  if (page === "Log in") {
    return (
      <VStack ref={appRef} xstyle={s.root}>
        <LoginPage
          onBack={() => go("Welcome")}
          onAlternate={() => go("Sign up")}
          onDemo={() => setSwitchProfileOpen(true)}
          onLogin={(email) => {
            const companyEmail = loadState("company")
              .state.profile.email.trim()
              .toLowerCase();
            enterPersona(
              email === "cynthia@example.test" || email === companyEmail
                ? "company"
                : "student",
            );
          }}
        />
        {rolePicker}
      </VStack>
    );
  }
  if (page === "Sign up") {
    return (
      <VStack ref={appRef} xstyle={s.root}>
        <SignupPage
          onBack={() => go("Welcome")}
          onAlternate={() => go("Log in")}
          onDemo={() => setSwitchProfileOpen(true)}
          onSignup={(profile) => {
            const nextPersona =
              profile.role === "Company Representative" ? "company" : "student";
            const existing =
              persona === nextPersona ? data : loadState(nextPersona).state;
            const next = {
              ...existing,
              profile: { ...existing.profile, ...profile },
            };
            const error = persist(next, nextPersona);
            if (error) return error;
            activatePersona(nextPersona, next, "");
            notify("Profile created for this preview.");
            go("My Profile");
            return "";
          }}
        />
        {rolePicker}
      </VStack>
    );
  }
  return (
    <VStack ref={appRef} xstyle={s.root}>
      <AppShell
        height="fill"
        variant="surface"
        topNav={top}
        sideNav={mobile ? undefined : rail}
        mobileNav={false}
        contentPadding={0}
      >
        {storageError && (
          <VStack padding={4} role="alert">
            <Text>{storageError}</Text>
          </VStack>
        )}
        {page === "Discover" ? (
          discovered
        ) : (
          <Layout height="fill" padding={0}>
            <LayoutContent padding={0} label={page}>
              <VStack gap={4} xstyle={s.workspace}>
                {content}
              </VStack>
            </LayoutContent>
          </Layout>
        )}
      </AppShell>
      <Dialog
        isOpen={menu}
        onOpenChange={setMenu}
        width="19rem"
        maxHeight="90dvh"
      >
        <DialogHeader title="Navigation" onOpenChange={setMenu} />
        {rail}
      </Dialog>
      <Dialog isOpen={filtersOpen} onOpenChange={setFiltersOpen} width="24rem">
        <DialogHeader title="Refine discovery" onOpenChange={setFiltersOpen} />
        <DiscoveryFilters
          {...filterProps}
          onDone={() => setFiltersOpen(false)}
        />
      </Dialog>
      {detail && (
        <PartnerProfilePopup
          partner={detail}
          saved={data.saved.includes(detail.id)}
          onClose={() => setDetail(null)}
          onMessage={() => messagePartner(detail)}
          onSave={() => toggleSave(detail.id)}
          onCollaborate={() => {
            setRequest({ partner: detail });
            setDetail(null);
          }}
        />
      )}
      {postOpen && (
        <Dialog isOpen onOpenChange={setPostOpen} purpose="form" width="38rem">
          <DialogHeader
            title="Post a partnership opportunity"
            subtitle={data.profile.organization}
            onOpenChange={setPostOpen}
          />
          <OpportunityForm
            onClose={() => setPostOpen(false)}
            onSave={(values) => {
              const post = { ...values, id: uid(), partnerId: ownPartner.id };
              const next = [post, ...posts];
              const stored = savePosts(next);
              setPosts(next);
              setLastPublishedId(post.id);
              setOpportunityId(post.id);
              setPostOpen(false);
              notify(
                stored
                  ? "Opportunity published in this browser."
                  : "Opportunity is visible in this tab. Your browser could not save it.",
              );
            }}
          />
        </Dialog>
      )}
      {request && (
        <RequestForm
          partner={request.partner}
          opportunity={request.opportunity}
          onClose={() => setRequest(null)}
          onSubmit={(program, scope, message) => {
            const partnerId = request.partner.id;
            const id = uid();
            const createdAt = new Date().toISOString().slice(0, 10);
            update(
              {
                ...data,
                collabs: [
                  {
                    id,
                    partnerId,
                    program,
                    scope,
                    message,
                    status: "Pending Review",
                    createdAt,
                  },
                  ...data.collabs,
                ],
                messages: [
                  ...data.messages,
                  {
                    id: uid(),
                    partnerId,
                    body: message,
                    mine: true,
                    time: formatMessageTime(),
                  },
                ],
              },
              "Collaboration request saved locally.",
            );
            setCollabId(id);
            setRequest(null);
            go("Collaborations");
          }}
        />
      )}
      {docForm && (
        <DocumentForm
          defaultPartnerId={persona === "student" ? "apex" : "aud"}
          partnerOptions={partnerOptions}
          onClose={() => setDocForm(false)}
          onSave={(d) => {
            update({ ...data, docs: [d, ...data.docs] }, "Document saved.");
            setPreviewDocId(d.id);
            setDocForm(false);
          }}
        />
      )}
      {doc && (
        <Dialog
          isOpen
          onOpenChange={() => setDoc(null)}
          width="42rem"
          purpose="info"
        >
          <DialogHeader
            title={doc.name}
            subtitle={byId(doc.partnerId).name}
            onOpenChange={() => setDoc(null)}
          />
          <VStack className="workspace-dialog__body" gap={4}>
            {doc.summary && (
              <Text className="pitch-agreement-summary">{doc.summary}</Text>
            )}
            <AgreementText doc={doc} />
            <HStack
              className="workspace-dialog__actions workspace-dialog__actions--document"
              gap={3}
              wrap="wrap"
              vAlign="end"
            >
              <Selector
                label="Document status"
                value={doc.status}
                options={["Draft", "In review", "Signed"]}
                onChange={(v) => {
                  const next = { ...doc, status: v as Doc["status"] };
                  setDoc(next);
                  update(
                    {
                      ...data,
                      docs: data.docs.map((x) => (x.id === doc.id ? next : x)),
                    },
                    "Document status saved locally.",
                  );
                }}
              />
              <Button
                label="Download text"
                variant="secondary"
                icon={<Download size={17} />}
                onClick={() => {
                  const a = document.createElement("a");
                  a.href = URL.createObjectURL(
                    new Blob([doc.content], { type: "text/plain" }),
                  );
                  a.download = `${doc.name}.txt`;
                  a.click();
                  URL.revokeObjectURL(a.href);
                }}
              />
            </HStack>
          </VStack>
        </Dialog>
      )}
      {reviewProject && (
        <ReviewForm
          key={reviewProject.id}
          collaboration={reviewProject}
          onClose={() => setReviewCollabId(null)}
          onSave={({ rating, body }) => {
            const review: Review = {
              id: uid(),
              collaborationId: reviewProject.id,
              partnerId: reviewProject.partnerId,
              program: reviewProject.program,
              rating,
              body,
              author: data.profile.name,
              authorRole: data.profile.organization,
            };
            update(
              { ...data, reviews: [review, ...data.reviews] },
              "Review saved locally.",
            );
            setReviewCollabId(null);
            setReviewView("Written");
            go("Reviews");
          }}
        />
      )}
      {rolePicker}
      {resetOpen && (
        <Dialog isOpen purpose="form" onOpenChange={setResetOpen}>
          <DialogHeader
            title="Reset this workspace?"
            onOpenChange={setResetOpen}
          />
          <VStack className="workspace-dialog__body" gap={4}>
            <Copy>
              This restores the sample records for{" "}
              {personas[persona].organization} and removes opportunities posted
              by this workspace.
            </Copy>
            <HStack
              className="workspace-dialog__actions"
              gap={3}
              wrap="wrap"
              justify="end"
            >
              <Button
                label="Keep my changes"
                onClick={() => setResetOpen(false)}
              />
              <Button
                label="Reset workspace"
                variant="destructive"
                onClick={() => {
                  const reset = startingState(persona);
                  const remainingPosts = posts.filter(
                    (post) => post.partnerId !== ownPartner.id,
                  );
                  const postsSaved = savePosts(remainingPosts);
                  setPosts(remainingPosts);
                  update(
                    reset,
                    postsSaved
                      ? "Workspace reset."
                      : "Workspace reset in this tab. The browser could not save the opportunity changes.",
                  );
                  setTier("Free");
                  setActiveChat(
                    reset.messages.at(-1)?.partnerId ?? "confidently",
                  );
                  setChatOpen(false);
                  setDrafts({});
                  setResetOpen(false);
                  clear();
                  setDetail(null);
                  setDoc(null);
                  setPreviewDocId(null);
                  setCollabId(null);
                  setOpportunityId(null);
                  setType(personas[persona].discover);
                  openDiscover("Partners");
                }}
              />
            </HStack>
          </VStack>
        </Dialog>
      )}
      {notice && (
        <HStack
          role="status"
          aria-live="polite"
          xstyle={[s.notice, s.confirm]}
          gap={3}
          vAlign="center"
        >
          <CheckCircle2 size={20} />
          <VStack xstyle={s.grow}>{notice}</VStack>
          <button
            aria-label="Dismiss notification"
            onClick={() => setNotice("")}
            {...stylex.props(s.partnerName)}
            style={{ color: "inherit" }}
          >
            <X size={18} />
          </button>
        </HStack>
      )}
    </VStack>
  );
}
function RequestForm({
  partner,
  opportunity,
  onClose,
  onSubmit,
}: {
  partner: Partner;
  opportunity?: Opportunity;
  onClose: () => void;
  onSubmit: (program: string, scope: string, message: string) => void;
}) {
  const [program, setProgram] = useState(opportunity?.title ?? "");
  const [scope, setScope] = useState(opportunity?.format ?? partner.formats[0]);
  const [message, setMessage] = useState("");
  const [attempt, setAttempt] = useState(false);
  return (
    <Dialog isOpen onOpenChange={onClose} purpose="form" width="36rem">
      <DialogHeader
        title="Start a collaboration"
        subtitle={partner.name}
        onOpenChange={onClose}
      />
      <VStack
        as="form"
        className="workspace-dialog__body"
        gap={4}
        onSubmit={(e: React.FormEvent) => {
          e.preventDefault();
          setAttempt(true);
          if (program.trim() && message.trim())
            onSubmit(program.trim(), scope, message.trim());
        }}
      >
        <TextInput
          label="Program or event"
          value={program}
          onChange={setProgram}
          isRequired
          placeholder="e.g. Campus Innovation Week"
          status={
            attempt && !program.trim()
              ? { type: "error", message: "Name your program or event." }
              : undefined
          }
        />
        <Selector
          label="Partnership scope"
          value={scope}
          onChange={setScope}
          options={[
            ...new Set(
              opportunity
                ? [opportunity.format, ...partner.formats]
                : partner.formats,
            ),
          ]}
        />
        <TextArea
          label="Your introduction"
          value={message}
          onChange={setMessage}
          isRequired
          rows={4}
          placeholder="Tell your partner what you’d like to create together."
          status={
            attempt && !message.trim()
              ? { type: "error", message: "Add an introduction before saving." }
              : undefined
          }
        />
        <Copy small>Requests are visible only in this workspace.</Copy>
        <HStack
          className="workspace-dialog__actions"
          gap={3}
          wrap="wrap"
          justify="end"
        >
          <Button label="Cancel" variant="ghost" onClick={onClose} />
          <Button label="Save request" variant="primary" type="submit" />
        </HStack>
      </VStack>
    </Dialog>
  );
}
function DocumentForm({
  defaultPartnerId,
  partnerOptions,
  onClose,
  onSave,
}: {
  defaultPartnerId: string;
  partnerOptions: { label: string; value: string }[];
  onClose: () => void;
  onSave: (d: Doc) => void;
}) {
  const [name, setName] = useState("");
  const [partnerId, setPartner] = useState(defaultPartnerId);
  const [content, setContent] = useState("");
  const [error, setError] = useState(false);
  return (
    <Dialog isOpen onOpenChange={onClose} purpose="form" width="38rem">
      <DialogHeader title="Add document" onOpenChange={onClose} />
      <VStack
        as="form"
        className="workspace-dialog__body"
        gap={4}
        onSubmit={(e: React.FormEvent) => {
          e.preventDefault();
          if (!name.trim() || !content.trim()) {
            setError(true);
            return;
          }
          onSave({
            id: uid(),
            name: name.trim(),
            partnerId,
            content: content.trim(),
            date: new Date().toISOString().slice(0, 10),
            status: "Draft",
          });
        }}
      >
        <TextInput
          label="Document name"
          value={name}
          onChange={setName}
          isRequired
        />
        <Selector
          label="Partner"
          value={partnerId}
          onChange={setPartner}
          options={partnerOptions}
        />
        <TextArea
          label="Document text"
          value={content}
          onChange={setContent}
          rows={7}
          isRequired
          placeholder="Paste agreement text or meeting notes."
        />
        {error && (
          <Copy>Name the document and add its content before saving.</Copy>
        )}
        <Copy small>Documents are stored as text in this workspace.</Copy>
        <HStack className="workspace-dialog__actions" justify="end">
          <Button label="Save document" variant="primary" type="submit" />
        </HStack>
      </VStack>
    </Dialog>
  );
}
function ReviewForm({
  collaboration,
  onClose,
  onSave,
}: {
  collaboration: Collab;
  onClose: () => void;
  onSave: (feedback: Pick<Review, "rating" | "body">) => void;
}) {
  const [rating, setRating] = useState(0);
  const [body, setBody] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const ratingError = submitted && !rating;
  const ratingErrorId = useId();
  const firstStar = useRef<HTMLInputElement>(null);
  const experience = useRef<HTMLTextAreaElement>(null);
  return (
    <Dialog isOpen onOpenChange={onClose} purpose="form" width="32rem">
      <DialogHeader title="Write a review" onOpenChange={onClose} />
      <form
        className="workspace-dialog__body"
        noValidate
        onSubmit={(e: React.FormEvent) => {
          e.preventDefault();
          setSubmitted(true);
          if (!rating) firstStar.current?.focus();
          else if (!body.trim()) experience.current?.focus();
          else onSave({ rating, body: body.trim() });
        }}
      >
        <VStack gap={4}>
          <VStack gap={0.5} className="review-project">
            <Text weight="semibold">{collaboration.program}</Text>
            <Text color="secondary" size="sm">
              {byId(collaboration.partnerId).name}
            </Text>
          </VStack>
          <VStack
            as="fieldset"
            className="review-stars"
            gap={1}
            hAlign="center"
          >
            <legend>Rating</legend>
            <HStack gap={1} justify="center">
              {[1, 2, 3, 4, 5].map((value) => (
                <label
                  className="review-stars__option"
                  key={value}
                  data-filled={value <= rating}
                >
                  <input
                    ref={value === 1 ? firstStar : undefined}
                    type="radio"
                    name="review-rating"
                    value={value}
                    aria-label={`${value} out of 5 stars`}
                    aria-invalid={ratingError || undefined}
                    aria-describedby={ratingError ? ratingErrorId : undefined}
                    checked={value === rating}
                    onChange={() => setRating(value)}
                    required
                  />
                  <Star size={24} aria-hidden="true" />
                </label>
              ))}
            </HStack>
            {ratingError ? (
              <Text
                id={ratingErrorId}
                role="alert"
                size="sm"
                className="review-stars__error"
              >
                Select a star rating to continue.
              </Text>
            ) : (
              <Text color="secondary" size="sm">
                {rating ? `${rating} out of 5` : "Select a rating"}
              </Text>
            )}
          </VStack>
          <TextArea
            ref={experience}
            label="Your experience"
            value={body}
            onChange={setBody}
            rows={4}
            placeholder="What worked well? What could improve?"
            isRequired
            status={
              submitted && !body.trim()
                ? {
                    type: "error",
                    message: "Describe your experience before saving.",
                  }
                : undefined
            }
          />
          <Copy small>
            Your review is saved on this device in this workspace.
          </Copy>
          <HStack
            className="workspace-dialog__actions"
            justify="end"
            gap={2}
            wrap="wrap"
          >
            <Button label="Cancel" variant="ghost" onClick={onClose} />
            <Button label="Save review" type="submit" variant="primary" />
          </HStack>
        </VStack>
      </form>
    </Dialog>
  );
}
