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
import * as stylex from "@stylexjs/stylex";
import { AppShell } from "@astryxdesign/core/AppShell";
import {
  VStack,
  HStack,
  Layout,
  LayoutContent,
  LayoutHeader,
  LayoutPanel,
  StackItem,
} from "@astryxdesign/core/Layout";
import { Grid } from "@astryxdesign/core/Grid";
import { Button } from "@astryxdesign/core/Button";
import { IconButton } from "@astryxdesign/core/IconButton";
import { Text, Heading } from "@astryxdesign/core/Text";
import { TextInput } from "@astryxdesign/core/TextInput";
import { TextArea } from "@astryxdesign/core/TextArea";
import { Selector } from "@astryxdesign/core/Selector";
import { Switch } from "@astryxdesign/core/Switch";
import { CheckboxInput } from "@astryxdesign/core/CheckboxInput";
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
  return p.formats.some((scope) => {
    const canonical = /(?:silver|bronze) tier package/i.test(scope)
      ? "Tier Sponsorships"
      : /keynote speakers?/i.test(scope)
        ? "Keynote Speaker"
        : scope;
    return canonical === category;
  });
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
  const [industry, setIndustry] = useState("All industries");
  const [type, setType] = useState("Companies");
  const [verified, setVerified] = useState(false);
  const [formats, setFormats] = useState<string[]>([]);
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
  const [reviewForm, setReviewForm] = useState(false);
  const [auth, setAuth] = useState<"login" | "signup" | null>(null);
  const [view, setView] = useState("All");
  const [resetOpen, setResetOpen] = useState(false);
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
    setPage(p);
    location.hash = encodeURI(p);
    setMenu(false);
    setDetail(null);
    setView("All");
  }
  const filtered = partners
    .filter(
      (p) =>
        (type === "All partners" ||
          p.type ===
            (type === "Companies" ? "Company" : "Student organization")) &&
        (industry === "All industries" || p.industry === industry) &&
        (!verified || p.verified) &&
        (!savedOnly || data.saved.includes(p.id)) &&
        (!formats.length || formats.some((f) => matchesFormat(p, f))) &&
        `${p.name} ${p.industry} ${p.description} ${p.formats.join(" ")}`
          .toLowerCase()
          .includes(query.toLowerCase()),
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
        : "Partner saved on this browser.",
    );
  const clear = () => {
    setIndustry("All industries");
    setFormats([]);
    setVerified(false);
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
      <a
        href="#Discover"
        onClick={() => go("Discover")}
        {...stylex.props(s.brand)}
      >
        <Mark />
        DiscoverKeys
      </a>
      <VStack xstyle={s.switcher}>
        <Text color="inherit">{data.profile.organization}</Text>
        <Text color="inherit" size="sm">
          {data.profile.role}
        </Text>
      </VStack>
      <VStack gap={1}>
        {nav.map(([label, Icon], i) => (
          <a
            key={label}
            href={`#${encodeURI(label)}`}
            onClick={() => go(label)}
            aria-current={page === label ? "page" : undefined}
            {...stylex.props(
              s.railLink,
              page === label && s.selected,
              i === 6 && s.sectionNav,
            )}
          >
            <Icon size={19} />
            {label}
            {label === "Messages" && <Text>1</Text>}
          </a>
        ))}
      </VStack>
      <VStack gap={3} xstyle={s.railBottom}>
        <Text color="inherit">
          Unlock partnerships.
          <br />
          Discover possibilities.
        </Text>
        <VStack xstyle={s.railMuted}>Local demo · Canva sample data</VStack>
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
          Switch account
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
        <Copy small>
          {mobile ? "DiscoverKeys" : `${data.profile.organization} / ${page}`}
        </Copy>
      </VStack>
      <VStack xstyle={s.desktopTop}>
        <Copy small>Demo workspace</Copy>
      </VStack>
      <Button
        label={mobile ? data.profile.name.split(" ")[0] : data.profile.name}
        variant="ghost"
        icon={<Avatar name={data.profile.name} size="sm" />}
        onClick={() => go("My Profile")}
      />
    </HStack>
  );
  function Filters() {
    return (
      <VStack xstyle={s.filterPanel}>
        <HStack vAlign="center" justify="between">
          <Heading level={2}>Refine discovery</Heading>
          <Button label="Reset" variant="ghost" size="sm" onClick={clear} />
        </HStack>
        <Copy small>Find a partner that fits what you’re building.</Copy>
        <Switch
          label="Verified partners only"
          value={verified}
          onChange={setVerified}
          description="Use the prototype’s verification labels."
        />
        <VStack gap={3}>
          <Heading level={3}>Partnership format</Heading>
          {[
            "Workshops",
            "Tier Sponsorships",
            "In-Kind Products",
            "Cash Grants",
            "Product Sampling",
            "Keynote Speaker",
          ].map((f) => (
            <CheckboxInput
              key={f}
              label={f}
              value={formats.includes(f)}
              onChange={(value) =>
                setFormats(
                  value ? [...formats, f] : formats.filter((x) => x !== f),
                )
              }
            />
          ))}
        </VStack>
        <VStack xstyle={s.rule} gap={3}>
          <Heading level={3}>Your filter stack</Heading>
          <VStack xstyle={s.filterStack}>
            {[
              type,
              industry !== "All industries" ? industry : "Any industry",
              verified ? "Verified partners" : "All verification levels",
              ...formats,
            ].map((x, i) => (
              <HStack
                key={x}
                xstyle={[s.filterLine, i === 0 && s.focusedClause]}
              >
                <CheckCircle2 size={17} />
                <Text color="inherit" weight={i === 0 ? "semibold" : "normal"}>
                  {x}
                </Text>
              </HStack>
            ))}
          </VStack>
          <Copy small>
            {filtered.length} matching{" "}
            {filtered.length === 1 ? "partner" : "partners"}
          </Copy>
        </VStack>
        <VStack xstyle={s.rule} gap={3}>
          <ShieldCheck size={24} />
          <Heading level={3}>Start with a conversation.</Heading>
          <Copy small>
            Compare scopes, ask questions, and agree on the details before a
            partnership.
          </Copy>
        </VStack>
      </VStack>
    );
  }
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
                : "Canva sample partner"}
            </Text>
          </HStack>
        </VStack>
        <Copy>{p.description}</Copy>
        <VStack gap={3} xstyle={s.rule}>
          <Heading level={3}>Partnership opportunities</Heading>
          <Chips items={p.formats} />
        </VStack>
        <HStack gap={2} vAlign="center">
          <ShieldCheck size={18} />
          <Copy small>
            {p.verified
              ? "Verified in prototype"
              : "Verification not shown in prototype"}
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
        <Copy small>
          Sample profile from Canva. Additional operational details in this demo
          are illustrative.
        </Copy>
      </VStack>
    );
  }
  function PartnerRow({ p }: { p: Partner }) {
    return (
      <VStack as="article" xstyle={s.row}>
        <HStack gap={4} vAlign="start">
          <PartnerMark p={p} />
          <VStack gap={2} xstyle={s.grow}>
            <HStack gap={2} wrap="wrap" vAlign="center">
              <button
                onClick={() => setDetail(p)}
                {...stylex.props(s.partnerName)}
              >
                <Heading
                  level={2}
                  className={stylex.props(s.heading).className}
                >
                  {p.name}
                </Heading>
              </button>
              {p.verified && (
                <ShieldCheck size={17} aria-label="Verified in prototype" />
              )}
            </HStack>
            <Copy small>{p.industry}</Copy>
          </VStack>
          <IconButton
            label={`${data.saved.includes(p.id) ? "Unsave" : "Save"} ${p.name}`}
            icon={
              <Bookmark
                size={19}
                fill={data.saved.includes(p.id) ? "currentColor" : "none"}
              />
            }
            variant="ghost"
            onClick={() => toggleSave(p.id)}
          />
        </HStack>
        <VStack gap={4} style={{ paddingInlineStart: mobile ? 0 : "4.25rem" }}>
          <Copy muted>{p.description}</Copy>
          <Chips items={p.formats} />
          <HStack gap={3} vAlign="center" wrap="wrap">
            <VStack
              xstyle={s.grow}
              style={mobile ? { flexBasis: "100%" } : undefined}
            >
              <HStack gap={2} vAlign="center" xstyle={s.score}>
                {p.reviews ? (
                  <>
                    <Star size={15} />
                    <Text weight="semibold">{p.rating}</Text>
                    <Copy small>({p.reviews} reviews)</Copy>
                  </>
                ) : (
                  <Copy small>Canva sample partner</Copy>
                )}
              </HStack>
            </VStack>
            <Button
              label="View profile"
              variant="ghost"
              onClick={() => setDetail(p)}
            />
            <Button
              label="Collab"
              variant="primary"
              icon={<Handshake size={17} />}
              onClick={() => setRequest(p)}
            />
          </HStack>
        </VStack>
      </VStack>
    );
  }
  const discoveryHeader = (
    <LayoutHeader hasDivider padding={4} label="Partner search and filters">
      <VStack gap={4}>
        <VStack xstyle={s.intro}>
          <Heading level={1} className={stylex.props(s.title).className}>
            Find your next
            <br />
            great partnership.
          </Heading>
          <Copy muted>
            The right people. A shared purpose. A new possibility.
          </Copy>
        </VStack>
        <HStack gap={3} wrap="wrap" vAlign="center">
          <StackItem size="fill">
            <TextInput
              label="Search partners"
              isLabelHidden
              type="search"
              value={query}
              onChange={setQuery}
              startIcon={<Search size={19} />}
              placeholder="Search partners, industries, opportunities…"
              hasClear
              size="lg"
            />
          </StackItem>
          <Button
            label="Filters"
            icon={<SlidersHorizontal size={17} />}
            onClick={() => setFiltersOpen(true)}
          />
        </HStack>
        <HStack gap={2} wrap="wrap">
          <Selector
            label="Partner type"
            isLabelHidden
            value={type}
            onChange={setType}
            options={["Companies", "Student organizations", "All partners"]}
            variant="secondary"
          />
          <Selector
            label="Industry"
            isLabelHidden
            value={industry}
            onChange={setIndustry}
            options={[
              "All industries",
              ...new Set(partners.map((p) => p.industry)),
            ]}
            variant="secondary"
          />
          <Button
            label={`Saved${count ? ` (${count})` : ""}`}
            variant={savedOnly ? "secondary" : "ghost"}
            icon={<Bookmark size={17} />}
            onClick={() => setSavedOnly(!savedOnly)}
          />
        </HStack>
      </VStack>
    </LayoutHeader>
  );
  const discovered = (
    <Layout
      height="fill"
      padding={0}
      header={discoveryHeader}
      end={
        wide ? (
          <LayoutPanel
            width={detail ? "22rem" : "19rem"}
            padding={0}
            hasDivider
            label={detail ? "Partner details" : "Discovery filters"}
          >
            {detail ? <Details p={detail} /> : <Filters />}
          </LayoutPanel>
        ) : undefined
      }
    >
      <LayoutContent padding={4} label="Partner directory">
        <VStack xstyle={s.collection}>
          <HStack
            justify="between"
            vAlign="center"
            wrap="wrap"
            gap={3}
            paddingBlock={3}
          >
            <Copy small>
              {savedOnly ? "Saved partners" : type} · {filtered.length}{" "}
              {filtered.length === 1 ? "result" : "results"}
            </Copy>
            <Selector
              label="Sort partners"
              isLabelHidden
              value={sort}
              onChange={setSort}
              options={["Best match", "Highest rated", "Name A–Z"]}
              variant="ghost"
            />
          </HStack>
          {filtered.length ? (
            filtered.map((p) => <PartnerRow key={p.id} p={p} />)
          ) : (
            <Empty
              title="No partners match yet."
              body="Try a broader search or remove a filter to discover more possibilities."
              action={<Button label="Clear filters" onClick={clear} />}
            />
          )}
          <VStack xstyle={s.savedHint}>
            You’re viewing sample partners from the Canva prototype.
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
        paddingBlock={6}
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
    <>
      <PageTitle
        title={`Welcome back, ${data.profile.name.split(" ")[0]}.`}
        body={`${data.profile.role} · ${data.profile.organization}`}
      />
      <VStack xstyle={s.welcome}>
        <Heading level={2} color="inherit">
          A great partnership starts with a hello.
        </Heading>
        <Text color="inherit">
          Find the companies and campus communities that share your purpose.
        </Text>
        <HStack>
          <Button label="Discover partners" onClick={() => go("Discover")} />
        </HStack>
      </VStack>
      <Grid columns={{ minWidth: 170, max: 4 }} gap={6}>
        {[
          ["Active inquiries", "6"],
          ["Confirmed collaborations", "4"],
          ["Documents in review", "3"],
          ["Partner trust score", "4.9 / 5.0"],
        ].map(([label, value]) => (
          <VStack key={label} xstyle={s.stat}>
            <Heading level={2} className={stylex.props(s.statNumber).className}>
              {value}
            </Heading>
            <Copy muted>{label}</Copy>
          </VStack>
        ))}
      </Grid>
      <Copy small>Summary figures from the original Canva dashboard.</Copy>
      <VStack xstyle={s.section}>
        <HStack justify="between" vAlign="center">
          <Heading level={2}>Active collaboration pipeline</Heading>
          <Button
            label="View all"
            variant="ghost"
            onClick={() => go("Collaborations")}
          />
        </HStack>
        <CollabRows limit={3} />
      </VStack>
      <Grid columns={{ minWidth: 260, max: 2 }} gap={8}>
        <VStack gap={4}>
          <Heading level={2}>Upcoming deadline</Heading>
          <Copy>Submit Signed MOA to Apex Cloud</Copy>
          <Copy small>
            Hackathon 2026 contractual sponsorship
            <br />
            Due Nov. 20, 2026 · Canva sample date
          </Copy>
          <Button
            label="Open document"
            onClick={() => {
              go("Documents");
              setDoc(data.docs[0]);
            }}
          />
        </VStack>
        <VStack gap={4}>
          <Heading level={2}>Recent communication</Heading>
          <Copy>Bianca Rice · Confidently U Inc.</Copy>
          <Copy muted>“We reviewed your proposal…”</Copy>
          <Button label="Read conversation" onClick={() => go("Messages")} />
        </VStack>
      </Grid>
    </>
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
    </>
  );
  const chatIds = [
    ...new Set([
      "confidently",
      ...data.messages.map((m) => m.partnerId),
      ...data.collabs.map((c) => c.partnerId),
    ]),
  ];
  const messages = (
    <>
      <PageTitle
        title="Messages"
        body="Keep the conversation—and the partnership—moving."
      />
      <HStack gap={6} vAlign="start" wrap={mobile ? "wrap" : "nowrap"}>
        <VStack width={mobile ? "100%" : "16rem"} gap={2}>
          {chatIds.map((id) => (
            <Button
              key={id}
              label={byId(id).name}
              variant={id === activeChat ? "secondary" : "ghost"}
              onClick={() => setActiveChat(id)}
            />
          ))}
        </VStack>
        <VStack xstyle={s.grow} width={mobile ? "100%" : undefined}>
          <HStack gap={3} vAlign="center">
            <PartnerMark p={byId(activeChat)} />
            <VStack gap={1}>
              <Heading level={2}>{byId(activeChat).name}</Heading>
              <Copy small>
                {activeChat === "confidently"
                  ? "Bianca Rice"
                  : "Partner conversation"}{" "}
                · Local demo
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
                No messages yet. Introduce your organization and what you’d like
                to create together.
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
                "Message saved locally. No external message was sent.",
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
              <Copy small>Messages stay on this browser.</Copy>
              <Button
                label="Save message"
                type="submit"
                variant="primary"
                icon={<Send size={17} />}
                isDisabled={!draft.trim()}
              />
            </HStack>
          </VStack>
        </VStack>
      </HStack>
    </>
  );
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
      <Copy small>
        This demo stores document text locally. Use approved agreements for real
        partnerships.
      </Copy>
      {data.docs.map((d) => (
        <HStack key={d.id} xstyle={s.row} gap={4} wrap="wrap" vAlign="center">
          <Files size={26} />
          <VStack gap={2} xstyle={s.grow}>
            <Heading level={2} className={stylex.props(s.heading).className}>
              {d.name}
            </Heading>
            <Copy small>
              {byId(d.partnerId).name} · {d.date}
            </Copy>
          </VStack>
          <Copy>{d.status}</Copy>
          <Button label="Open document" onClick={() => setDoc(d)} />
        </HStack>
      ))}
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
      <Copy small>
        The partner ratings in Discover come from Canva. Reviews written here
        are local demo content.
      </Copy>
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
    </>
  );
  const membership = (
    <>
      <PageTitle
        title="Membership"
        body="Choose how you explore partnerships."
      />
      <VStack maxWidth="40rem" gap={5}>
        <Heading level={2}>
          {data.member
            ? "Your demo preview is active."
            : "A little more room to discover."}
        </Heading>
        <Copy>
          The project brief proposes a freemium membership. This preview
          demonstrates the membership state without charging or processing
          payments.
        </Copy>
        <Chips
          items={[
            "Partner discovery",
            "Collaboration requests",
            "Messaging",
            "Document workspace",
          ]}
        />
        <Button
          label={data.member ? "Return to free demo" : "Preview membership"}
          variant="primary"
          onClick={() =>
            update(
              { ...data, member: !data.member },
              data.member
                ? "Free demo restored."
                : "Membership preview enabled locally. No payment was taken.",
            )
          }
        />
        <Copy small>
          No price or paid benefits were specified in the supplied brief.
        </Copy>
        <VStack xstyle={s.rule} gap={3}>
          <Heading level={2}>Demo data</Heading>
          <Copy muted>
            Restore the original Canva samples to start another walkthrough.
            This clears only changes saved in this browser.
          </Copy>
          <Button label="Reset demo data" onClick={() => setResetOpen(true)} />
        </VStack>
      </VStack>
    </>
  );
  const profile = (
    <ProfileForm
      key={page}
      data={data}
      organization={page === "Organization Page"}
      onSave={(profile) =>
        update({ ...data, profile }, "Profile saved on this browser.")
      }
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
            <LayoutContent padding={4} label={page}>
              <VStack padding={4} gap={4} maxWidth="90rem">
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
        <Filters />
      </Dialog>
      <Dialog
        isOpen={Boolean(detail) && !wide}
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
            update(
              { ...data, docs: [d, ...data.docs] },
              "Document saved on this browser.",
            );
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
              "Demo account opened. No real authentication was performed.",
            );
            setAuth(null);
            go("Dashboard");
          }}
        />
      )}
      {resetOpen && (
        <Dialog isOpen purpose="form" onOpenChange={setResetOpen} padding={4}>
          <DialogHeader title="Reset demo data?" onOpenChange={setResetOpen} />
          <VStack padding={4} gap={4}>
            <Copy>
              Your locally saved requests, messages, documents, reviews and
              profile edits will be replaced by the original sample data.
            </Copy>
            <HStack gap={3} justify="end">
              <Button
                label="Keep my changes"
                onClick={() => setResetOpen(false)}
              />
              <Button
                label="Restore sample data"
                variant="destructive"
                onClick={() => {
                  update(
                    structuredClone(seed),
                    "Original sample data restored.",
                  );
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
        <Copy small>
          This request is saved locally for the demo. It will not be sent to the
          partner.
        </Copy>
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
    <VStack gap={5} xstyle={s.form}>
      <Heading level={1} className={stylex.props(s.title).className}>
        {organization ? "Organization page" : "My profile"}
      </Heading>
      <Copy muted>
        {organization
          ? "Introduce the community behind your collaborations."
          : "Help future partners get to know you."}
      </Copy>
      <Avatar name={p.name} size="lg" />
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
        <TextArea
          label={organization ? "About the organization" : "About you"}
          value={p.bio}
          onChange={(bio) => setP({ ...p, bio })}
          placeholder="Share your focus and what a great collaboration looks like."
          rows={5}
        />
        <Button label="Save changes" type="submit" variant="primary" />
        <Copy small>Your changes stay on this browser.</Copy>
      </VStack>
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
          placeholder="Paste your sample agreement or meeting notes."
        />
        {error && (
          <Copy>Name the document and add its content before saving.</Copy>
        )}
        <Copy small>
          Stored locally as text; this does not upload a signed agreement.
        </Copy>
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
        <Copy small>This review is demo content saved on this browser.</Copy>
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
          mode === "signup"
            ? "Create a demo account"
            : "Welcome to DiscoverKeys"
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
          label="I am registering as a…"
          value={role}
          onChange={setRole}
          options={[
            "Student Organization Representative",
            "Company Representative",
          ]}
        />
        <Copy small>
          This is a local demo. No password is collected and no real account is
          created.
        </Copy>
        <Button
          label={
            mode === "signup" ? "Create demo profile" : "Enter demo workspace"
          }
          variant="primary"
          type="submit"
        />
        <Button
          label={
            mode === "signup"
              ? "Already have a demo profile? Log in"
              : "Create a demo profile"
          }
          variant="ghost"
          onClick={() => onMode(mode === "signup" ? "login" : "signup")}
        />
      </VStack>
    </Dialog>
  );
}
