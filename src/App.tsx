import {
  Children,
  Fragment,
  isValidElement,
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type ComponentProps,
} from "react";
import { flushSync } from "react-dom";
import * as stylex from "@stylexjs/stylex";
import { AppShell } from "@astryxdesign/core/AppShell";
import {
  VStack,
  HStack,
  Layout,
  LayoutContent,
  LayoutHeader,
  StackItem,
} from "@astryxdesign/core/Layout";
import { Button } from "@astryxdesign/core/Button";
import { IconButton } from "@astryxdesign/core/IconButton";
import { Text, Heading } from "@astryxdesign/core/Text";
import { TextInput } from "@astryxdesign/core/TextInput";
import { TextArea } from "@astryxdesign/core/TextArea";
import { Selector } from "@astryxdesign/core/Selector";

import { Dialog as CoreDialog, DialogHeader } from "@astryxdesign/core/Dialog";
import { Avatar } from "@astryxdesign/core/Avatar";
import {
  Bell,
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
  Check,
  CheckCircle2,
  SlidersHorizontal,
  X,
  Menu,
  Plus,
  MapPin,
  ChevronDown,
  Download,
  ShieldCheck,
  LogOut,
  ArrowUpRight,
  Leaf,
  Code2,
  Camera,
  ChevronRight,
  Send,
  Clock,
} from "lucide-react";
import {
  partners,
  canonicalFormat,
  seed,
  loadState,
  persist,
  byId,
  type Partner,
  type DemoState,
  type Collab,
  type Doc,
} from "./data";
import { s } from "./styles";
import "./workspaceLayout.css";
import {
  DiscoveryFilters,
  emptyFilters,
  matchesReach,
} from "./DiscoveryFilters";
import { PartnerCard } from "./PartnerCard";
import { TierCarousel } from "./TierCarousel";
import { readPreferredTier, tiers, type Tier } from "./membershipPlans";
type Page =
  | "Dashboard"
  | "Discover"
  | "Collaborations"
  | "Messages"
  | "Documents"
  | "Reviews"
  | "My Profile"
  | "Organization Page"
  | "Membership";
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
const icons = { Technology: Code2, Media: Camera, Environmental: Leaf };
const uid = () => crypto.randomUUID();
// DialogHeader is a Layout region; every dialog uses the documented header/content frame.
function Dialog({ children, ...props }: ComponentProps<typeof CoreDialog>) {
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
    <CoreDialog {...props} padding={0}>
      <Layout
        padding={0}
        header={header ? <VStack padding={4}>{header}</VStack> : undefined}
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
function Mark() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" {...stylex.props(s.logoMark)}>
      <path fill="currentColor" d="M15 2v9a7 7 0 1 0 7 8h9A16 16 0 1 1 15 2Z" />
      <path
        fill="currentColor"
        d="M19 1h12v3A12 12 0 0 1 19 16v-7a5 5 0 0 0 5-5h-5Z"
      />
    </svg>
  );
}
function PartnerMark({ p }: { p: Partner }) {
  return (
    <VStack xstyle={s.imageInitial} aria-hidden="true">
      {p.initials}
    </VStack>
  );
}
function Chips({ items }: { items: string[] }) {
  return (
    <HStack gap={2} wrap="wrap">
      {items.map((x) => (
        <VStack key={x} xstyle={s.tag}>
          <Text>{x}</Text>
        </VStack>
      ))}
    </HStack>
  );
}
function Empty({
  title,
  body,
  action,
}: {
  title: string;
  body: string;
  action?: ReactNode;
}) {
  return (
    <VStack xstyle={s.empty}>
      <Heading level={2}>{title}</Heading>
      <Copy muted>{body}</Copy>
      {action}
    </VStack>
  );
}
export default function App() {
  const [loaded] = useState(loadState);
  const [data, setData] = useState<DemoState>(loaded.state);
  const [storageError, setStorageError] = useState(loaded.error);
  const initial = decodeURI(location.hash.slice(1)) as Page;
  const [page, setPage] = useState<Page>(
    nav.some((n) => n[0] === initial) ? initial : "Discover",
  );
  const [mobile, setMobile] = useState(window.innerWidth < 768);
  const [wide, setWide] = useState(window.innerWidth >= 1240);
  const [menu, setMenu] = useState(false);
  const [query, setQuery] = useState("");
  const [type, setType] = useState("Student organizations");
  const [filters, setFilters] = useState(emptyFilters);
  const [savedOnly, setSavedOnly] = useState(false);
  const [sort, setSort] = useState("Best match");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [detail, setDetail] = useState<Partner | null>(null);
  const [request, setRequest] = useState<Partner | null>(null);
  const [notice, setNotice] = useState("");
  const [activeChat, setActiveChat] = useState("confidently");
  const [draft, setDraft] = useState("");
  const [doc, setDoc] = useState<Doc | null>(null);
  const [docForm, setDocForm] = useState(false);
  const [previewDocId, setPreviewDocId] = useState<string | null>(null);
  const [reviewForm, setReviewForm] = useState(false);
  const [auth, setAuth] = useState<"login" | "signup" | null>(null);
  const [view, setView] = useState("All");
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
      const v = decodeURI(location.hash.slice(1));
      if (nav.some((n) => n[0] === v)) setPage(v as Page);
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
    const error = persist(next);
    setStorageError(error);
    notify(error || success);
  }
  function go(p: Page) {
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
    location.hash = encodeURI(p);
    setMenu(false);
    setDetail(null);
    setView("All");
  }
  const { industries, formats, reach, verified } = filters;
  const activeFilters =
    industries.length + formats.length + reach.length + Number(verified);
  const candidates = partners.filter(
    (p) =>
      (type === "All partners" ||
        p.type ===
          (type === "Companies" ? "Company" : "Student organization")) &&
      (!verified || p.verified) &&
      (!savedOnly || data.saved.includes(p.id)) &&
      (!formats.length || formats.some((f) => matchesFormat(p, f))) &&
      matchesReach(p.demoStudentReach, reach) &&
      `${p.name} ${p.industry} ${p.description} ${p.formats.join(" ")}`
        .toLowerCase()
        .includes(query.toLowerCase()),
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
                go(label);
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
          href="#account"
          onClick={(e) => {
            e.preventDefault();
            setMenu(false);
            setAuth("login");
          }}
          {...stylex.props(s.railLink)}
        >
          <LogOut size={18} />
          Switch profile
        </a>
      </VStack>
    </VStack>
  );
  const top = (
    <HStack vAlign="center" gap={3} xstyle={s.top}>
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
          <Mark />
          DiscoverKeys
        </a>
      </VStack>
      {!mobile && (
        <TextInput
          label="Search directory"
          controlXstyle={s.searchControl}
          isLabelHidden
          value={query}
          onChange={setQuery}
          onEnter={() => go("Discover")}
          placeholder="Search partners…"
          startIcon={<Search size={18} />}
        />
      )}
      <IconButton
        label="Recent messages"
        icon={<Bell size={20} />}
        variant="ghost"
        onClick={() => go("Messages")}
      />
      <Button
        label={mobile ? data.profile.name.split(" ")[0] : data.profile.name}
        variant="ghost"
        icon={<Avatar name={data.profile.name} size="sm" />}
        onClick={() => go("My Profile")}
      />
    </HStack>
  );
  const filterProps = {
    values: filters,
    onChange: setFilters,
    industryCounts,
    total: filtered.length,
  };
  function Details({ p }: { p: Partner }) {
    return (
      <VStack gap={5} padding={6}>
        <HStack justify="between" vAlign="center">
          <Copy small>Partner profile</Copy>
          <IconButton
            label="Close partner profile"
            icon={<X size={18} />}
            variant="ghost"
            onClick={() => setDetail(null)}
          />
        </HStack>
        <PartnerMark p={p} />
        <VStack gap={2}>
          <Heading level={2}>{p.name}</Heading>
          <Copy muted>{p.industry}</Copy>
          <HStack gap={2} vAlign="center">
            <Star size={16} />
            <Text>
              {p.reviews
                ? `${p.rating} · ${p.reviews} reviews`
                : "No reviews yet"}
            </Text>
          </HStack>
        </VStack>
        <Copy>{p.description}</Copy>
        {p.demoStudentReach !== undefined && (
          <Copy small>
            Estimated student reach:{" "}
            {p.demoStudentReach.toLocaleString("en-US")}
          </Copy>
        )}
        <VStack gap={3} xstyle={s.rule}>
          <Heading level={3}>Partnership opportunities</Heading>
          <Chips items={p.formats} />
        </VStack>
        <HStack gap={2} vAlign="center">
          <ShieldCheck size={18} />
          <Copy small>
            {p.verified ? "Verification listed" : "Verification unavailable"}
          </Copy>
        </HStack>
        <Button
          label="Start a collaboration"
          variant="primary"
          icon={<Handshake size={18} />}
          onClick={() => setRequest(p)}
        />
        <HStack gap={2}>
          <Button
            label="Message"
            icon={<MessageCircle size={17} />}
            onClick={() => messagePartner(p)}
          />
          <Button
            label={data.saved.includes(p.id) ? "Saved" : "Save partner"}
            icon={<Bookmark size={17} />}
            onClick={() => toggleSave(p.id)}
          />
        </HStack>
      </VStack>
    );
  }
  const discovered = (
    <Layout height="fill" padding={0}>
      <LayoutContent padding={0} label="Partner directory">
        <VStack gap={4} xstyle={s.workspace}>
          <Heading level={1} className={stylex.props(s.pageName).className}>
            Discover
          </Heading>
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
                  placeholder="Search by partner, industry or opportunity…"
                  hasClear
                  size="lg"
                />
              </StackItem>
              <Selector
                label="Sort partners"
                value={sort}
                onChange={setSort}
                options={["Best match", "Highest rated", "Name A–Z"]}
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
                options={["Companies", "Student organizations", "All partners"]}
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
                    onCollaborate={() => setRequest(p)}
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
        </VStack>
      </LayoutContent>
    </Layout>
  );
  function PageTitle({
    title,
    body,
    action,
  }: {
    title: string;
    body: string;
    action?: ReactNode;
  }) {
    return (
      <HStack
        gap={4}
        justify="between"
        vAlign="start"
        wrap="wrap"
        paddingBlock={3}
      >
        <VStack gap={3} xstyle={s.grow}>
          <Heading level={1} className={stylex.props(s.title).className}>
            {title}
          </Heading>
          <Copy muted>{body}</Copy>
        </VStack>
        {action}
      </HStack>
    );
  }
  function CollabRows({ limit }: { limit?: number }) {
    const rows = data.collabs
      .filter((c) => view === "All" || c.status === view)
      .slice(0, limit);
    return rows.length ? (
      <VStack>
        {rows.map((c) => (
          <HStack key={c.id} wrap="wrap" gap={4} vAlign="center" xstyle={s.row}>
            <PartnerMark p={byId(c.partnerId)} />
            <VStack gap={2} xstyle={s.grow}>
              <Heading level={3}>{byId(c.partnerId).name}</Heading>
              <Copy>{c.program}</Copy>
              <Copy small>{c.scope}</Copy>
            </VStack>
            <VStack gap={2}>
              <Copy>{c.status}</Copy>
              {!limit && (
                <Selector
                  label={`Update status for ${byId(c.partnerId).name}`}
                  isLabelHidden
                  size="sm"
                  value={c.status}
                  options={[
                    "Pending Review",
                    "Under Partner Review",
                    "Accepted",
                    "Completed",
                  ]}
                  onChange={(v) =>
                    update(
                      {
                        ...data,
                        collabs: data.collabs.map((x) =>
                          x.id === c.id
                            ? { ...x, status: v as Collab["status"] }
                            : x,
                        ),
                      },
                      "Collaboration status saved locally.",
                    )
                  }
                />
              )}
            </VStack>
            <IconButton
              label={`Message ${byId(c.partnerId).name}`}
              icon={<MessageCircle size={19} />}
              variant="ghost"
              onClick={() => messagePartner(byId(c.partnerId))}
            />
          </HStack>
        ))}
      </VStack>
    ) : (
      <Empty
        title="No collaborations in this view."
        body="Discover a partner and start a conversation to begin."
        action={
          <Button label="Discover partners" onClick={() => go("Discover")} />
        }
      />
    );
  }
  const dashboard = (
    <VStack gap={4}>
      <HStack
        xstyle={[s.mvpPanel, s.welcomeFrame]}
        gap={4}
        padding={4}
        vAlign="center"
      >
        <Avatar name={data.profile.name} size="lg" shape="rounded" />
        <VStack gap={1}>
          <Heading
            level={1}
            className={stylex.props(s.dashboardTitle).className}
          >
            Welcome back, {data.profile.name}
          </Heading>
          <Copy muted>
            {data.profile.role} · {data.profile.organization}
          </Copy>
        </VStack>
      </HStack>
      <VStack xstyle={s.metricsGrid}>
        {[
          ["Active inquiries", "6"],
          ["Confirmed collaborations", "4"],
          ["Documents in review", "3"],
          ["Partner trust score", "4.9"],
        ].map(([label, value]) => (
          <VStack
            key={label}
            xstyle={[s.mvpPanel, s.metric]}
            gap={3}
            padding={4}
          >
            <Text weight="bold" size="sm">
              {label}
            </Text>
            <HStack justify="end" vAlign="end" gap={1}>
              <strong {...stylex.props(s.metricValue)}>{value}</strong>
              {label === "Partner trust score" && <Text>/5.0</Text>}
            </HStack>
          </VStack>
        ))}
      </VStack>
      <VStack xstyle={s.dashboardGrid}>
        <VStack gap={4} xstyle={s.mvpPanel} padding={4}>
          <HStack justify="between" vAlign="center" gap={3} wrap="wrap">
            <Heading level={2} className={stylex.props(s.heading).className}>
              Active collaboration pipeline
            </Heading>
            <Button
              label="View more"
              variant="primary"
              onClick={() => go("Collaborations")}
            />
          </HStack>
          <section
            {...stylex.props(s.pipeline)}
            aria-label="Active collaborations"
          >
            <VStack xstyle={[s.pipelineRow, s.pipelineLabels]}>
              <Text weight="bold">Partner &amp; program</Text>
              <Text weight="bold">Opportunity scope</Text>
              <Text weight="bold">Status</Text>
            </VStack>
            {data.collabs.slice(0, 3).map((c) => (
              <VStack key={c.id} xstyle={s.pipelineRow}>
                <VStack gap={1}>
                  <Text weight="bold">{byId(c.partnerId).name}</Text>
                  <Text size="sm" color="secondary">
                    {c.program}
                  </Text>
                </VStack>
                <Text color="accent" size="sm">
                  {c.scope}
                </Text>
                <span
                  {...stylex.props(
                    s.status,
                    c.status === "Accepted" && s.statusAccepted,
                    c.status === "Under Partner Review" && s.statusReview,
                  )}
                >
                  {c.status}
                </span>
              </VStack>
            ))}
          </section>
        </VStack>
        <VStack gap={4}>
          <VStack gap={3} xstyle={s.mvpPanel} padding={4}>
            <Heading level={2} className={stylex.props(s.heading).className}>
              Recent communications
            </Heading>
            <HStack gap={3} xstyle={s.messagePreview} padding={3}>
              <Avatar name="Bianca Rice" size="sm" />
              <VStack gap={1}>
                <Text weight="bold">Bianca Rice</Text>
                <Text color="accent" size="sm">
                  Confidently U Inc.
                </Text>
                <Text color="secondary" size="sm">
                  “We reviewed your proposal…”
                </Text>
              </VStack>
            </HStack>
            <Button
              label="View all messages"
              variant="primary"
              onClick={() => go("Messages")}
            />
          </VStack>
          <VStack gap={3} xstyle={s.mvpPanel} padding={4}>
            <Heading level={2} className={stylex.props(s.heading).className}>
              Upcoming deadlines
            </Heading>
            <HStack>
              <span {...stylex.props(s.status, s.statusReview)}>
                Due Nov. 20, 2026
              </span>
            </HStack>
            <Text weight="bold">Submit Signed MOA to Apex Cloud</Text>
            <Text color="secondary" size="sm">
              Hackathon 2026 contractual sponsorship
            </Text>
            <Button
              label="Open document"
              variant="ghost"
              onClick={() => {
                go("Documents");
                setDoc(data.docs[0]);
              }}
            />
          </VStack>
        </VStack>
      </VStack>
    </VStack>
  );
  const collaborations = (
    <>
      <PageTitle
        title="Collaborations"
        body="Every conversation, moving toward a shared goal."
        action={
          <Button
            label="Find a partner"
            variant="primary"
            icon={<Plus size={18} />}
            onClick={() => go("Discover")}
          />
        }
      />
      <div className="workspace-split">
        <section
          className="workspace-panel"
          aria-label="Collaboration requests"
        >
          <HStack gap={2} wrap="wrap">
            {[
              "All",
              "Pending Review",
              "Under Partner Review",
              "Accepted",
              "Completed",
            ].map((v) => (
              <Button
                key={v}
                label={v}
                variant={view === v ? "secondary" : "ghost"}
                onClick={() => setView(v)}
              />
            ))}
          </HStack>
          <CollabRows />
        </section>
        <aside className="workspace-panel" aria-labelledby="pipeline-overview">
          <h2 id="pipeline-overview">Pipeline overview</h2>
          <div className="workspace-context-list">
            {(
              [
                "Pending Review",
                "Under Partner Review",
                "Accepted",
                "Completed",
              ] as const
            ).map((status) => (
              <button
                type="button"
                key={status}
                aria-pressed={view === status}
                onClick={() => setView(view === status ? "All" : status)}
              >
                {status}
                <strong>
                  {data.collabs.filter((item) => item.status === status).length}
                </strong>
              </button>
            ))}
          </div>
        </aside>
      </div>
    </>
  );
  const chatIds = [
    ...new Set([
      "confidently",
      ...data.messages.map((m) => m.partnerId),
      ...data.collabs.map((c) => c.partnerId),
      activeChat,
    ]),
  ];
  const messages = (
    <>
      <PageTitle
        title="Messages"
        body="Keep the conversation—and the partnership—moving."
      />
      <div className="workspace-chat">
        <nav
          className="workspace-panel workspace-context-list"
          aria-label="Conversations"
        >
          <h2>Conversations</h2>
          {chatIds.map((id) => (
            <Button
              key={id}
              label={byId(id).name}
              variant={id === activeChat ? "secondary" : "ghost"}
              onClick={() => setActiveChat(id)}
            />
          ))}
        </nav>
        <section
          className="workspace-panel workspace-chat-thread"
          aria-label="Conversation"
        >
          <HStack gap={3} vAlign="center">
            <PartnerMark p={byId(activeChat)} />
            <VStack gap={1}>
              <Heading level={2}>{byId(activeChat).name}</Heading>
              <Copy small>
                {activeChat === "confidently"
                  ? "Bianca Rice"
                  : "Partner conversation"}
              </Copy>
            </VStack>
          </HStack>
          <VStack xstyle={s.messageArea}>
            {data.messages.filter((m) => m.partnerId === activeChat).length ? (
              data.messages
                .filter((m) => m.partnerId === activeChat)
                .map((m) => (
                  <VStack key={m.id} xstyle={[s.bubble, m.mine && s.mine]}>
                    <Text color="inherit">{m.body}</Text>
                    <Text color="inherit" type="supporting">
                      {m.time}
                      {m.mine ? " · saved locally" : ""}
                    </Text>
                  </VStack>
                ))
            ) : (
              <Copy muted>
                No messages yet. Write an introduction to get started.
              </Copy>
            )}
          </VStack>
          <VStack
            as="form"
            gap={3}
            onSubmit={(e: React.FormEvent) => {
              e.preventDefault();
              if (!draft.trim()) return;
              update(
                {
                  ...data,
                  messages: [
                    ...data.messages,
                    {
                      id: uid(),
                      partnerId: activeChat,
                      body: draft.trim(),
                      mine: true,
                      time: "Just now",
                    },
                  ],
                },
                "Message saved to your workspace.",
              );
              setDraft("");
            }}
          >
            <TextArea
              label="Message"
              value={draft}
              onChange={setDraft}
              placeholder="Start a conversation…"
              rows={3}
            />
            <HStack justify="between" vAlign="center" wrap="wrap" gap={3}>
              <Copy small>Saving keeps this message in your workspace.</Copy>
              <Button
                label="Save message"
                type="submit"
                variant="primary"
                icon={<Send size={17} />}
                isDisabled={!draft.trim()}
              />
            </HStack>
          </VStack>
        </section>
        <aside
          className="workspace-panel workspace-context"
          aria-labelledby="conversation-partner"
        >
          <h2 id="conversation-partner">Partner details</h2>
          <p>{byId(activeChat).industry}</p>
          <p>{byId(activeChat).description}</p>
          <Button
            label="View partner profile"
            onClick={() => setDetail(byId(activeChat))}
          />
        </aside>
      </div>
    </>
  );
  const previewDoc =
    data.docs.find((item) => item.id === previewDocId) ?? data.docs[0];
  const documents = (
    <>
      <PageTitle
        title="Documents"
        body="Keep your partnership agreements in one place."
        action={
          <Button
            label="Add document"
            variant="primary"
            icon={<Plus size={18} />}
            onClick={() => setDocForm(true)}
          />
        }
      />
      <div className="workspace-split workspace-split--documents">
        <section className="workspace-panel" aria-labelledby="agreement-list">
          <h2 id="agreement-list">Agreements</h2>
          <div className="workspace-context-list">
            {data.docs.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={item.id === previewDoc?.id}
                onClick={() => setPreviewDocId(item.id)}
              >
                {item.name}
                <span>{item.status}</span>
              </button>
            ))}
          </div>
        </section>
        <section
          className="workspace-panel"
          aria-labelledby="agreement-preview"
        >
          <h2 id="agreement-preview">
            {previewDoc?.name ?? "Document preview"}
          </h2>
          {previewDoc ? (
            <>
              <p>
                {byId(previewDoc.partnerId).name} · {previewDoc.date} ·{" "}
                {previewDoc.status}
              </p>
              <pre className="workspace-agreement">{previewDoc.content}</pre>
              <Button
                label="Open document"
                onClick={() => setDoc(previewDoc)}
              />
            </>
          ) : (
            <p>Add a document to see it here.</p>
          )}
        </section>
      </div>
    </>
  );
  const reviews = (
    <>
      <PageTitle
        title="Reviews"
        body="Share what made a collaboration work."
        action={
          <Button
            label="Write a review"
            variant="primary"
            icon={<Star size={18} />}
            onClick={() => setReviewForm(true)}
          />
        }
      />
      <div className="workspace-split">
        <section className="workspace-panel" aria-labelledby="review-list">
          <h2 id="review-list">Your reviews</h2>
          {data.reviews.length ? (
            data.reviews.map((r) => (
              <VStack key={r.id} xstyle={s.row}>
                <HStack gap={3} vAlign="center">
                  <Star size={20} />
                  <Heading level={2}>{byId(r.partnerId).name}</Heading>
                  <Text>{r.rating} / 5</Text>
                </HStack>
                <Copy>{r.body}</Copy>
                <Copy small>{r.author} · Saved locally</Copy>
              </VStack>
            ))
          ) : (
            <Empty
              title="Your experience can help the next partnership."
              body="After a collaboration, leave a thoughtful review about communication, expectations, and what you accomplished."
            />
          )}
        </section>
        <aside className="workspace-panel" aria-labelledby="partner-ratings">
          <h2 id="partner-ratings">Partner ratings</h2>
          <div className="workspace-context-list">
            {partners
              .filter((partner) => partner.reviews > 0)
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
          </div>
        </aside>
      </div>
    </>
  );
  const membership = (
    <>
      <PageTitle
        title="Membership"
        body="Compare plans for finding partners and managing collaborations."
      />
      <div className="membership-plans workspace-split">
        <TierCarousel tier={tier} onChange={setTier} />
        <div className="membership-settings-column">
          <section
            className="membership-selection workspace-panel"
            aria-labelledby="membership-plan-selection"
          >
            <h2 id="membership-plan-selection">Compare plans</h2>
            <div
              className="membership-selection__options"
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
            </div>
            <p aria-live="polite">
              {preferredTier
                ? `Saved preference: ${preferredTier}`
                : "Choose a plan to save your preference."}
            </p>
            <button
              type="button"
              className="membership-selection__save"
              disabled={preferredTier === tier}
              onClick={() =>
                update(
                  { ...data, preferredTier: tier },
                  `${tier} saved as your preferred plan.`,
                )
              }
            >
              {preferredTier === tier
                ? "Preference saved"
                : `Save ${tier} preference`}
            </button>
            <p>Plan preferences are stored on this device.</p>
          </section>
          <section
            className="workspace-panel"
            aria-labelledby="membership-workspace-settings"
          >
            <h2 id="membership-workspace-settings">Workspace settings</h2>
            <p>
              Restore your workspace to its starting state. Your saved changes
              on this device will be removed.
            </p>
            <Button
              label="Reset workspace"
              onClick={() => setResetOpen(true)}
            />
          </section>
        </div>
      </div>
    </>
  );
  const profile = (
    <ProfileForm
      key={page}
      data={data}
      organization={page === "Organization Page"}
      onSave={(profile) => update({ ...data, profile }, "Profile saved.")}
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
        padding={0}
      >
        <DialogHeader title="Navigation" onOpenChange={setMenu} />
        {rail}
      </Dialog>
      <Dialog
        isOpen={filtersOpen}
        onOpenChange={setFiltersOpen}
        width="24rem"
        padding={0}
      >
        <DialogHeader title="Filters" onOpenChange={setFiltersOpen} />
        <DiscoveryFilters
          {...filterProps}
          onDone={() => setFiltersOpen(false)}
        />
      </Dialog>
      <Dialog
        isOpen={Boolean(detail)}
        onOpenChange={(v) => {
          if (!v) setDetail(null);
        }}
        width="32rem"
        padding={0}
      >
        {detail && (
          <>
            <DialogHeader
              title={detail.name}
              onOpenChange={() => setDetail(null)}
            />
            <Details p={detail} />
          </>
        )}
      </Dialog>
      {request && (
        <RequestForm
          partner={request}
          onClose={() => setRequest(null)}
          onSubmit={(program, scope, message) => {
            update(
              {
                ...data,
                collabs: [
                  {
                    id: uid(),
                    partnerId: request.id,
                    program,
                    scope,
                    message,
                    status: "Pending Review",
                    createdAt: new Date().toISOString().slice(0, 10),
                  },
                  ...data.collabs,
                ],
              },
              "Collaboration request saved locally.",
            );
            setRequest(null);
            go("Collaborations");
          }}
        />
      )}
      {docForm && (
        <DocumentForm
          onClose={() => setDocForm(false)}
          onSave={(d) => {
            update({ ...data, docs: [d, ...data.docs] }, "Document saved.");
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
          padding={4}
        >
          <DialogHeader title={doc.name} onOpenChange={() => setDoc(null)} />
          <VStack gap={4} padding={4}>
            <Copy>
              {byId(doc.partnerId).name} · {doc.status}
            </Copy>
            <pre {...stylex.props(s.preview)}>{doc.content}</pre>
            <HStack gap={3} wrap="wrap">
              <Button
                label="Download text"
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
            </HStack>
          </VStack>
        </Dialog>
      )}
      {reviewForm && (
        <ReviewForm
          data={data}
          onClose={() => setReviewForm(false)}
          onSave={(r) => {
            update(
              { ...data, reviews: [r, ...data.reviews] },
              "Review saved locally.",
            );
            setReviewForm(false);
          }}
        />
      )}
      {auth && (
        <AccountForm
          mode={auth}
          onMode={setAuth}
          onClose={() => setAuth(null)}
          onEnter={(profile) => {
            update(
              { ...data, profile: { ...data.profile, ...profile } },
              "Workspace profile updated.",
            );
            setAuth(null);
            go("Dashboard");
          }}
        />
      )}
      {resetOpen && (
        <Dialog isOpen purpose="form" onOpenChange={setResetOpen} padding={4}>
          <DialogHeader
            title="Reset this workspace?"
            onOpenChange={setResetOpen}
          />
          <VStack padding={4} gap={4}>
            <Copy>
              This replaces saved partners, requests, messages, documents,
              reviews, and profile changes with the starting workspace data.
            </Copy>
            <HStack gap={3} justify="end">
              <Button
                label="Keep my changes"
                onClick={() => setResetOpen(false)}
              />
              <Button
                label="Reset workspace"
                variant="destructive"
                onClick={() => {
                  update(structuredClone(seed), "Workspace reset.");
                  setTier("Free");
                  setResetOpen(false);
                  clear();
                  setDetail(null);
                  setDoc(null);
                  go("Discover");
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
  onClose,
  onSubmit,
}: {
  partner: Partner;
  onClose: () => void;
  onSubmit: (program: string, scope: string, message: string) => void;
}) {
  const [program, setProgram] = useState("");
  const [scope, setScope] = useState(partner.formats[0]);
  const [message, setMessage] = useState("");
  const [attempt, setAttempt] = useState(false);
  return (
    <Dialog
      isOpen
      onOpenChange={onClose}
      purpose="form"
      width="36rem"
      padding={4}
    >
      <DialogHeader
        title="Start a collaboration"
        subtitle={partner.name}
        onOpenChange={onClose}
      />
      <VStack
        as="form"
        gap={5}
        padding={4}
        onSubmit={(e: React.FormEvent) => {
          e.preventDefault();
          setAttempt(true);
          if (program.trim() && message.trim())
            onSubmit(program.trim(), scope, message.trim());
        }}
      >
        <Copy muted>
          Introduce your idea and the opportunity you have in mind.
        </Copy>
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
          options={partner.formats}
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
        <Copy small>Save this request in your workspace for your records.</Copy>
        <HStack gap={3} justify="end">
          <Button label="Cancel" variant="ghost" onClick={onClose} />
          <Button label="Save request" variant="primary" type="submit" />
        </HStack>
      </VStack>
    </Dialog>
  );
}
function ProfileForm({
  data,
  organization,
  onSave,
}: {
  data: DemoState;
  organization: boolean;
  onSave: (p: DemoState["profile"]) => void;
}) {
  const [p, setP] = useState(data.profile);
  const [invalid, setInvalid] = useState(false);
  return (
    <VStack gap={4}>
      <Heading level={1} className={stylex.props(s.title).className}>
        {organization ? "Organization page" : "My profile"}
      </Heading>
      <Copy muted>
        {organization
          ? "Introduce the community behind your collaborations."
          : "Help future partners get to know you."}
      </Copy>
      <div className="workspace-split">
        <section
          className="workspace-panel"
          aria-label={organization ? "Edit organization" : "Edit profile"}
        >
          <VStack
            as="form"
            gap={5}
            onSubmit={(e: React.FormEvent) => {
              e.preventDefault();
              if (!p.name.trim() || !p.organization.trim()) {
                setInvalid(true);
                return;
              }
              onSave(p);
            }}
          >
            <div className="workspace-profile-fields">
              {!organization && (
                <>
                  <TextInput
                    label="Full name"
                    value={p.name}
                    onChange={(name) => setP({ ...p, name })}
                    isRequired
                    status={
                      invalid && !p.name.trim()
                        ? { type: "error", message: "Enter your name." }
                        : undefined
                    }
                  />
                  <TextInput
                    label="Role"
                    value={p.role}
                    onChange={(role) => setP({ ...p, role })}
                  />
                  <TextInput
                    label="Email address"
                    type="email"
                    value={p.email}
                    onChange={(email) => setP({ ...p, email })}
                    placeholder="Your email (optional)"
                  />
                </>
              )}
              <TextInput
                label="Organization"
                value={p.organization}
                onChange={(organization) => setP({ ...p, organization })}
                isRequired
                status={
                  invalid && !p.organization.trim()
                    ? { type: "error", message: "Enter an organization name." }
                    : undefined
                }
              />
            </div>
            <TextArea
              label={organization ? "About the organization" : "About you"}
              value={p.bio}
              onChange={(bio) => setP({ ...p, bio })}
              placeholder="Share your focus and what a great collaboration looks like."
              rows={5}
            />
            <Button label="Save changes" type="submit" variant="primary" />
          </VStack>
        </section>
        <aside className="workspace-panel" aria-labelledby="profile-preview">
          <h2 id="profile-preview">Profile preview</h2>
          <div className="workspace-profile-preview">
            <Avatar name={organization ? p.organization : p.name} size="lg" />
            <strong>
              {organization
                ? p.organization || "Organization name"
                : p.name || "Your name"}
            </strong>
            {!organization && (p.role || p.organization) && (
              <p>{[p.role, p.organization].filter(Boolean).join(" · ")}</p>
            )}
            {p.bio.trim() && <p>{p.bio}</p>}
          </div>
        </aside>
      </div>
    </VStack>
  );
}
function DocumentForm({
  onClose,
  onSave,
}: {
  onClose: () => void;
  onSave: (d: Doc) => void;
}) {
  const [name, setName] = useState("");
  const [partnerId, setPartner] = useState("apex");
  const [content, setContent] = useState("");
  const [error, setError] = useState(false);
  return (
    <Dialog
      isOpen
      onOpenChange={onClose}
      purpose="form"
      width="38rem"
      padding={4}
    >
      <DialogHeader title="Add document" onOpenChange={onClose} />
      <VStack
        as="form"
        gap={5}
        padding={4}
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
          options={partners.map((p) => ({ value: p.id, label: p.name }))}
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
        <Button label="Save document" variant="primary" type="submit" />
      </VStack>
    </Dialog>
  );
}
function ReviewForm({
  data,
  onClose,
  onSave,
}: {
  data: DemoState;
  onClose: () => void;
  onSave: (r: DemoState["reviews"][number]) => void;
}) {
  const [partnerId, setPartner] = useState("apex");
  const [rating, setRating] = useState("5");
  const [body, setBody] = useState("");
  const [error, setError] = useState(false);
  return (
    <Dialog
      isOpen
      onOpenChange={onClose}
      purpose="form"
      width="36rem"
      padding={4}
    >
      <DialogHeader title="Write a review" onOpenChange={onClose} />
      <VStack
        as="form"
        gap={5}
        padding={4}
        onSubmit={(e: React.FormEvent) => {
          e.preventDefault();
          if (!body.trim()) {
            setError(true);
            return;
          }
          onSave({
            id: uid(),
            partnerId,
            rating: Number(rating),
            body: body.trim(),
            author: data.profile.name,
          });
        }}
      >
        <Selector
          label="Partner"
          value={partnerId}
          onChange={setPartner}
          options={partners.map((p) => ({ value: p.id, label: p.name }))}
        />
        <Selector
          label="Rating"
          value={rating}
          onChange={setRating}
          options={["5", "4", "3", "2", "1"].map((v) => ({
            value: v,
            label: `${v} out of 5`,
          }))}
        />
        <TextArea
          label="Your experience"
          value={body}
          onChange={setBody}
          rows={5}
          isRequired
          status={
            error && !body.trim()
              ? {
                  type: "error",
                  message: "Describe your experience before saving.",
                }
              : undefined
          }
        />
        <Copy small>
          Reviews saved here are visible only in this workspace.
        </Copy>
        <Button label="Save review" type="submit" variant="primary" />
      </VStack>
    </Dialog>
  );
}
function AccountForm({
  mode,
  onMode,
  onClose,
  onEnter,
}: {
  mode: "login" | "signup";
  onMode: (v: "login" | "signup") => void;
  onClose: () => void;
  onEnter: (p: Partial<DemoState["profile"]>) => void;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("Student Organization Representative");
  return (
    <Dialog
      isOpen
      onOpenChange={onClose}
      purpose="form"
      width="34rem"
      padding={4}
    >
      <DialogHeader
        title={
          mode === "signup" ? "Set up your profile" : "Welcome to DiscoverKeys"
        }
        onOpenChange={onClose}
      />
      <VStack
        as="form"
        padding={4}
        gap={5}
        onSubmit={(e: React.FormEvent) => {
          e.preventDefault();
          onEnter({
            ...(name.trim() ? { name: name.trim() } : {}),
            ...(email.trim() ? { email: email.trim() } : {}),
            role,
          });
        }}
      >
        <Copy muted>Unlock partnerships. Discover possibilities.</Copy>
        {mode === "signup" && (
          <TextInput label="Full name" value={name} onChange={setName} />
        )}
        <TextInput
          label="Email address"
          type="email"
          value={email}
          onChange={setEmail}
        />
        <Selector
          label="Workspace role"
          value={role}
          onChange={setRole}
          options={[
            "Student Organization Representative",
            "Company Representative",
          ]}
        />
        <Copy small>Your profile is stored on this device.</Copy>
        <Button
          label={mode === "signup" ? "Save profile" : "Open workspace"}
          variant="primary"
          type="submit"
        />
        <Button
          label={
            mode === "signup"
              ? "Continue with your current profile"
              : "Set up a profile"
          }
          variant="ghost"
          onClick={() => onMode(mode === "signup" ? "login" : "signup")}
        />
      </VStack>
    </Dialog>
  );
}
