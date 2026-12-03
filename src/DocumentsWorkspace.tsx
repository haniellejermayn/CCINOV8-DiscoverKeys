import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type RefObject,
} from "react";
import * as stylex from "@stylexjs/stylex";
import { HStack, VStack } from "@astryxdesign/core/Layout";
import { Heading, Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { IconButton } from "@astryxdesign/core/IconButton";
import { TextInput } from "@astryxdesign/core/TextInput";
import { Selector } from "@astryxdesign/core/Selector";
import {
  ArrowLeft,
  ArrowUpRight,
  Building2,
  CheckCircle2,
  ChevronRight,
  Clock3,
  Download,
  ExternalLink,
  FilePen,
  FileText,
  History,
  LayoutGrid,
  Search,
  Share2,
} from "lucide-react";
import { byId, type DemoState, type Doc } from "./data";
import { cs } from "./collaborationStyles";
import { toneStyle } from "./CollaborationsWorkspace";
import { ds } from "./documentStyles";
import {
  documentSorts,
  filterDocuments,
  linkedCollaboration,
  type DocFilter,
  type DocSort,
} from "./documentLogic";

/** Document statuses mapped onto the Collaborations status palette. */
export const documentStatusUI = {
  "In review": { label: "In review", Icon: Clock3, tone: "amber" },
  Draft: { label: "Draft", Icon: FilePen, tone: "neutral" },
  Signed: { label: "Signed", Icon: CheckCircle2, tone: "green" },
} as const;
const statuses = Object.keys(documentStatusUI) as Doc["status"][];
const detailTabs = ["Overview", "Activity", "Versions"] as const;
type DetailTab = (typeof detailTabs)[number];
const narrowQuery = "(max-width: 65.99rem)";

const recorded = (date: string) => {
  const time = Date.parse(date);
  return Number.isFinite(time)
    ? new Intl.DateTimeFormat("en", {
        dateStyle: "medium",
        timeZone: "UTC",
      }).format(time)
    : "Not recorded";
};
const partnerName = (doc: Doc) =>
  byId(doc.partnerId)?.name ?? "Unknown partner";
const collabTitle = (program: string) =>
  program.split("·")[0].trim() || "Untitled collaboration";

/** Same fitting rule as the Collaborations tabs: inactive labels collapse from the end, then scroll. */
function useFitTabs(ref: RefObject<HTMLElement | null>, key: string) {
  useLayoutEffect(() => {
    const container = ref.current;
    if (!container) return;
    function fit() {
      if (!container) return;
      const buttons = Array.from(
        container.querySelectorAll<HTMLButtonElement>('[role="tab"]'),
      );
      const label = (b: HTMLElement) =>
        b.querySelector<HTMLElement>("[data-tab-label]")!;
      const gap = parseFloat(getComputedStyle(container).columnGap) || 0;
      const width = () =>
        buttons.reduce((t, b) => t + b.getBoundingClientRect().width, 0) +
        gap * (buttons.length - 1);
      buttons.forEach((b) => (label(b).style.display = ""));
      for (const b of [...buttons].reverse()) {
        if (width() <= container.clientWidth) break;
        if (b.getAttribute("aria-selected") !== "true")
          label(b).style.display = "none";
      }
      const active = buttons.find(
        (b) => b.getAttribute("aria-selected") === "true",
      );
      if (active) {
        const start =
          active.getBoundingClientRect().left -
          container.getBoundingClientRect().left +
          container.scrollLeft;
        if (start < container.scrollLeft) container.scrollLeft = start;
        else if (
          start + active.offsetWidth >
          container.scrollLeft + container.clientWidth
        )
          container.scrollLeft =
            start + active.offsetWidth - container.clientWidth;
      }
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
  }, [ref, key]);
}

function arrowKeys(
  event: KeyboardEvent<HTMLButtonElement>,
  index: number,
  length: number,
  container: HTMLElement | null,
  select: (index: number) => void,
) {
  if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
  event.preventDefault();
  const next =
    event.key === "Home"
      ? 0
      : event.key === "End"
        ? length - 1
        : (index + (event.key === "ArrowRight" ? 1 : -1) + length) % length;
  container
    ?.querySelectorAll<HTMLButtonElement>('[role="tab"]')
    [next]?.focus({ preventScroll: true });
  select(next);
}

function StatusTabs({
  counts,
  filter,
  onFilter,
}: {
  counts: Record<DocFilter, number>;
  filter: DocFilter;
  onFilter: (filter: DocFilter) => void;
}) {
  const ref = useRef<HTMLElement>(null);
  const views: DocFilter[] = ["All", ...statuses];
  useFitTabs(ref, `${filter}:${views.map((v) => counts[v]).join(",")}`);
  return (
    <HStack
      ref={ref}
      xstyle={cs.tabs}
      role="tablist"
      aria-label="Filter documents by status"
    >
      {views.map((key, index) => {
        const ui =
          key === "All"
            ? { label: "All documents", Icon: LayoutGrid, tone: "all" }
            : documentStatusUI[key];
        return (
          <button
            key={key}
            {...stylex.props(cs.tab, filter === key && cs.tabSelected)}
            style={toneStyle(ui.tone)}
            type="button"
            role="tab"
            id={`document-tab-${key.replaceAll(" ", "-")}`}
            aria-selected={filter === key}
            aria-controls="document-results"
            aria-label={`${ui.label}, ${counts[key]} documents`}
            title={`${ui.label} (${counts[key]})`}
            tabIndex={filter === key ? 0 : -1}
            onClick={() => onFilter(key)}
            onKeyDown={(e) =>
              arrowKeys(e, index, views.length, ref.current, (i) =>
                onFilter(views[i]),
              )
            }
          >
            <ui.Icon size={16} aria-hidden="true" />
            <Text data-tab-label xstyle={cs.tabLabel}>
              {ui.label}
            </Text>
            <Text xstyle={cs.count}>{counts[key]}</Text>
          </button>
        );
      })}
    </HStack>
  );
}

/** Splits stored text into its "01. Heading\nBody" sections; plain text stays as written. */
function DocumentContents({ doc }: { doc: Doc }) {
  if (!doc.kind)
    return (
      <Text as="p" xstyle={ds.prose}>
        {doc.content}
      </Text>
    );
  return (
    <VStack xstyle={ds.sections} aria-label="Document contents">
      {doc.content.split("\n\n").map((section, index) => {
        const [title, ...body] = section.split("\n");
        return (
          <VStack as="section" key={`${index}-${title}`} gap={1}>
            <Heading level={3} xstyle={ds.sectionTitle}>
              {title}
            </Heading>
            {body.length > 0 && (
              <Text as="p" xstyle={ds.prose}>
                {body.join("\n")}
              </Text>
            )}
          </VStack>
        );
      })}
    </VStack>
  );
}

export function DocumentsWorkspace({
  data,
  selectedId,
  onSelect,
  onOpen,
  onOpenCollaboration,
  onNotice,
}: {
  data: DemoState;
  selectedId: string | null;
  onSelect: (id: string) => void;
  onOpen: (doc: Doc) => void;
  onOpenCollaboration: (id: string) => void;
  onNotice: (text: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<DocFilter>("All");
  const [sort, setSort] = useState<DocSort>("Priority");
  const [tab, setTab] = useState<DetailTab>("Overview");
  // A copied link (#Documents?doc=<id>) selects that document on arrival.
  const [linkedId] = useState(() => {
    const id = new URLSearchParams(location.hash.split("?")[1]).get("doc");
    return id && data.docs.some((d) => d.id === id) ? id : null;
  });
  const [arrival, setArrival] = useState(linkedId);
  const wantedId = arrival ?? selectedId;
  // Narrow screens show the list or one document; a requested document opens directly.
  const [showDetail, setShowDetail] = useState(() => !!wantedId);
  const detail = useRef<HTMLElement>(null);
  const tabsRef = useRef<HTMLElement>(null);

  const searched = filterDocuments(data.docs, {
    query,
    sort,
    collabs: data.collabs,
    partnerName,
  });
  const counts = Object.fromEntries(
    (["All", ...statuses] as DocFilter[]).map((key) => [
      key,
      key === "All"
        ? searched.length
        : searched.filter((d) => d.status === key).length,
    ]),
  ) as Record<DocFilter, number>;
  const visible =
    filter === "All" ? searched : searched.filter((d) => d.status === filter);
  const doc = visible.find((d) => d.id === wantedId) ?? visible[0];
  useEffect(() => {
    if (doc && doc.id !== selectedId) onSelect(doc.id);
    else if (arrival && doc?.id === arrival) setArrival(null);
  }, [doc?.id, selectedId, onSelect, arrival]);
  useEffect(() => setTab("Overview"), [doc?.id]);

  const ui = doc && documentStatusUI[doc.status];
  const collab = doc && linkedCollaboration(doc, data.collabs);
  const hideList = showDetail && !!doc;

  function download(d: Doc) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([d.content], { type: "text/plain" }));
    a.download = `${d.name}.txt`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    onNotice("Document text downloaded.");
  }
  async function share(d: Doc) {
    const url = `${location.href.split("#")[0]}#Documents?doc=${encodeURIComponent(d.id)}`;
    try {
      await navigator.clipboard.writeText(url);
      onNotice(
        "Link copied. It opens this document in this browser’s demo workspace.",
      );
    } catch {
      onNotice(`Copy unavailable. Document link: ${url}`);
    }
  }

  return (
    <VStack xstyle={[cs.split, ds.split]}>
      <VStack
        as="section"
        xstyle={[cs.panel, cs.list, hideList && ds.hiddenWhenNarrow]}
        aria-label="Document library"
      >
        <HStack xstyle={ds.tools}>
          <VStack xstyle={ds.search}>
            <TextInput
              label="Search documents"
              isLabelHidden
              type="search"
              value={query}
              onChange={setQuery}
              startIcon={<Search size={17} />}
              placeholder="Search documents…"
              hasClear
            />
          </VStack>
          <Selector
            label="Sort documents"
            isLabelHidden
            variant="secondary"
            value={sort}
            onChange={(value) => setSort(value as DocSort)}
            options={documentSorts.map((value) => ({ value, label: value }))}
          />
        </HStack>
        <StatusTabs counts={counts} filter={filter} onFilter={setFilter} />
        <VStack
          id="document-results"
          role="tabpanel"
          aria-labelledby={`document-tab-${filter.replaceAll(" ", "-")}`}
        >
          {visible.length ? (
            <VStack as="ul" xstyle={cs.records} aria-label="Documents">
              {visible.map((d) => {
                const state = documentStatusUI[d.status];
                return (
                  <li key={d.id}>
                    <button
                      {...stylex.props(
                        cs.row,
                        d.id === doc?.id && cs.rowSelected,
                      )}
                      style={toneStyle(state.tone)}
                      type="button"
                      aria-pressed={d.id === doc?.id}
                      data-document-id={d.id}
                      onClick={() => {
                        onSelect(d.id);
                        setShowDetail(true);
                        if (window.matchMedia(narrowQuery).matches)
                          requestAnimationFrame(() => {
                            detail.current?.focus({ preventScroll: true });
                            detail.current?.scrollIntoView({ block: "start" });
                          });
                      }}
                    >
                      <HStack xstyle={cs.statusIcon}>
                        <state.Icon size={21} aria-hidden="true" />
                      </HStack>
                      <VStack xstyle={cs.rowBody}>
                        <Text xstyle={cs.rowTitle}>
                          {d.name || "Untitled document"}
                        </Text>
                        <Text xstyle={cs.partner}>{partnerName(d)}</Text>
                      </VStack>
                      <Text xstyle={cs.tag}>{state.label}</Text>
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
              <Text weight="bold">
                {data.docs.length
                  ? "No matching documents"
                  : "No documents yet"}
              </Text>
              <Text color="secondary">
                {data.docs.length
                  ? "Try another search or status filter."
                  : "Add a document to keep its text with your collaborations."}
              </Text>
            </VStack>
          )}
        </VStack>
      </VStack>
      {doc && ui ? (
        <VStack
          as="section"
          ref={detail}
          tabIndex={-1}
          xstyle={[
            cs.panel,
            cs.detail,
            ds.container,
            !showDetail && ds.hiddenWhenNarrow,
          ]}
          style={toneStyle(ui.tone)}
          aria-label="Document details"
        >
          <HStack xstyle={ds.backRow}>
            <Button
              label="All documents"
              size="sm"
              variant="secondary"
              icon={<ArrowLeft size={16} aria-hidden="true" />}
              onClick={() => setShowDetail(false)}
            />
          </HStack>
          <HStack as="header" xstyle={ds.head}>
            <Heading level={2} xstyle={ds.title}>
              {doc.name || "Untitled document"}
            </Heading>
            <HStack xstyle={ds.headMeta}>
              <Text xstyle={ds.kind}>{doc.kind ?? "Workspace document"}</Text>
              <Text xstyle={cs.tag}>
                <ui.Icon size={15} aria-hidden="true" />
                {ui.label}
              </Text>
            </HStack>
          </HStack>
          <HStack xstyle={ds.meta}>
            <HStack xstyle={ds.metaItem}>
              <HStack xstyle={ds.partnerIcon}>
                <Building2 size={18} aria-hidden="true" />
              </HStack>
              <VStack xstyle={ds.metaText}>
                <Text xstyle={ds.metaLabel}>Partner</Text>
                <Text xstyle={ds.metaValue}>{partnerName(doc)}</Text>
              </VStack>
            </HStack>
            <HStack xstyle={[ds.metaItem, ds.metaNext]}>
              <VStack xstyle={ds.metaText}>
                <Text xstyle={ds.metaLabel}>Related collaboration</Text>
                <Text xstyle={ds.metaValue}>
                  {collab ? (
                    <button
                      type="button"
                      {...stylex.props(ds.link)}
                      onClick={() => onOpenCollaboration(collab.id)}
                    >
                      {collabTitle(collab.program)}
                      <ArrowUpRight size={14} aria-hidden="true" />
                    </button>
                  ) : (
                    <Text xstyle={ds.muted}>Not linked</Text>
                  )}
                </Text>
              </VStack>
            </HStack>
            <HStack xstyle={[ds.metaItem, ds.metaNext]}>
              <VStack xstyle={ds.metaText}>
                <Text xstyle={ds.metaLabel}>Date added</Text>
                <Text xstyle={ds.metaValue}>{recorded(doc.date)}</Text>
              </VStack>
            </HStack>
          </HStack>
          <HStack xstyle={ds.tabbar}>
            <HStack
              ref={tabsRef}
              xstyle={ds.tabs}
              role="tablist"
              aria-label="Document information"
            >
              {detailTabs.map((key, index) => (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  id={`document-detail-tab-${key}`}
                  aria-selected={tab === key}
                  aria-controls="document-detail-panel"
                  tabIndex={tab === key ? 0 : -1}
                  {...stylex.props(ds.tab, tab === key && ds.tabSelected)}
                  onClick={() => setTab(key)}
                  onKeyDown={(e) =>
                    arrowKeys(
                      e,
                      index,
                      detailTabs.length,
                      tabsRef.current,
                      (i) => setTab(detailTabs[i]),
                    )
                  }
                >
                  {key}
                </button>
              ))}
            </HStack>
            <HStack xstyle={ds.actions}>
              <Button
                label="Open document"
                variant="primary"
                size="sm"
                icon={<ExternalLink size={16} aria-hidden="true" />}
                onClick={() => onOpen(doc)}
              />
              <IconButton
                label="Download document text"
                tooltip="Download document text"
                variant="secondary"
                size="sm"
                icon={<Download size={16} aria-hidden="true" />}
                onClick={() => download(doc)}
              />
              <IconButton
                label="Copy link to document"
                tooltip="Copy link to document"
                variant="secondary"
                size="sm"
                icon={<Share2 size={16} aria-hidden="true" />}
                onClick={() => share(doc)}
              />
            </HStack>
          </HStack>
          <VStack
            id="document-detail-panel"
            role="tabpanel"
            aria-labelledby={`document-detail-tab-${tab}`}
            xstyle={ds.body}
          >
            {tab === "Overview" ? (
              <>
                <VStack xstyle={ds.summary}>
                  <Heading level={3} xstyle={ds.sectionTitle}>
                    Document summary
                  </Heading>
                  <Text as="p" xstyle={ds.prose}>
                    {doc.summary || "No summary has been added."}
                  </Text>
                </VStack>
                <DocumentContents doc={doc} />
              </>
            ) : tab === "Activity" ? (
              <>
                <HStack xstyle={ds.event}>
                  <HStack xstyle={ds.eventIcon}>
                    <ui.Icon size={17} aria-hidden="true" />
                  </HStack>
                  <VStack gap={1}>
                    <Text weight="bold">Current status: {ui.label}</Text>
                    <Text xstyle={ds.note}>
                      Document recorded {recorded(doc.date)}
                    </Text>
                  </VStack>
                </HStack>
                <Text xstyle={ds.note}>
                  Review and signing history isn’t tracked in this demo
                  workspace. Status changes saved from Open document are kept in
                  this browser.
                </Text>
              </>
            ) : (
              <>
                <HStack xstyle={ds.event}>
                  <HStack xstyle={ds.eventIcon}>
                    <FileText size={17} aria-hidden="true" />
                  </HStack>
                  <VStack gap={1}>
                    <Text weight="bold">Current version</Text>
                    <Text xstyle={ds.note}>Recorded {recorded(doc.date)}</Text>
                  </VStack>
                </HStack>
                <HStack gap={2} vAlign="center">
                  <History
                    size={15}
                    aria-hidden="true"
                    color="var(--color-text-secondary)"
                  />
                  <Text xstyle={ds.note}>
                    Earlier versions aren’t stored in this demo workspace.
                  </Text>
                </HStack>
              </>
            )}
          </VStack>
        </VStack>
      ) : (
        <VStack
          as="section"
          xstyle={[cs.panel, cs.empty, ds.hiddenWhenNarrow]}
          aria-label="Document details"
        >
          <Text color="secondary">Select a document to view its details.</Text>
        </VStack>
      )}
    </VStack>
  );
}
