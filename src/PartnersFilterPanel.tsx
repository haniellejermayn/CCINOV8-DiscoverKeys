import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import {
  ArrowLeft,
  BadgeCheck,
  Building2,
  ChevronRight,
  Factory,
  GraduationCap,
  Handshake,
  Layers,
  Users,
  X,
} from "lucide-react";
import {
  activeRefinementCount,
  emptyRefinements,
  hasReach,
  isValidReach,
  partnerTypes,
  reachApplies,
  reachLabel,
  reachPresets,
  type Refinements,
} from "./partnerDiscoveryLogic";

type Page = "main" | "type" | "industries" | "formats" | "range";
const pageTitles: Record<Exclude<Page, "main">, string> = {
  type: "Partner type",
  industries: "Industry / focus",
  formats: "Partnership formats",
  range: "Campus scale",
};
const typeIcons = [Building2, GraduationCap, Layers];

function toggle(values: string[], value: string) {
  return values.includes(value)
    ? values.filter((item) => item !== value)
    : [...values, value];
}

export function PartnersFilterPanel({
  id,
  filters,
  onFilters,
  type,
  onType,
  industries,
  formats,
  optionCount,
  onClose,
}: {
  id: string;
  filters: Refinements;
  onFilters: (next: Refinements) => void;
  type: string;
  onType: (next: string) => void;
  industries: readonly string[];
  formats: readonly string[];
  optionCount: (kind: "industries" | "formats", value: string) => number;
  onClose: () => void;
}) {
  const [page, setPage] = useState<Page>("main");
  const lastRow = useRef<Exclude<Page, "main"> | null>(null);
  const body = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const total = activeRefinementCount(filters, type);
  const showRange = reachApplies(type);

  // Move focus with the drill-down so keyboard users stay oriented.
  useEffect(() => {
    const root = body.current?.closest<HTMLElement>(".pd-popover");
    if (!root) return;
    if (page === "main") {
      if (lastRow.current)
        root
          .querySelector<HTMLElement>(`[data-page="${lastRow.current}"]`)
          ?.focus();
    } else root.querySelector<HTMLElement>(".pd-panel-back")?.focus();
  }, [page]);

  const open = (next: Exclude<Page, "main">) => {
    lastRow.current = next;
    setPage(next);
  };

  const clearCurrent = () => {
    if (page === "main")
      onFilters({ ...emptyRefinements });
    else if (page === "range") onFilters({ ...filters, minReach: "", maxReach: "" });
    else if (page === "industries" || page === "formats")
      onFilters({ ...filters, [page]: [] });
  };
  const canClear =
    page === "main"
      ? total > 0
      : page === "range"
        ? hasReach(filters)
        : page === "industries" || page === "formats"
          ? filters[page].length > 0
          : false;

  return (
    <section
      id={id}
      className="pd-popover pd-filter-panel"
      role="dialog"
      aria-modal="false"
      aria-labelledby={titleId}
    >
      <header className="pd-popover__head">
        {page !== "main" && (
          <button
            type="button"
            className="pd-panel-icon pd-panel-back"
            aria-label="Back to all filters"
            title="Back to all filters"
            onClick={() => setPage("main")}
          >
            <ArrowLeft size={20} aria-hidden="true" />
          </button>
        )}
        <h3 id={titleId}>
          {page === "main" ? (
            <>
              Filters <span className="pd-panel-total">({total})</span>
            </>
          ) : (
            pageTitles[page]
          )}
        </h3>
        {page !== "type" && (
          <button
            type="button"
            className="pd-clear"
            disabled={!canClear}
            onClick={clearCurrent}
          >
            {page === "main" ? "Clear all" : "Clear"}
          </button>
        )}
        <button
          type="button"
          className="pd-panel-icon pd-panel-close"
          aria-label="Close filters"
          title="Close filters"
          onClick={onClose}
        >
          <X size={18} aria-hidden="true" />
        </button>
      </header>
      <div className="pd-popover__body pd-panel-page" key={page} ref={body}>
        {page === "main" && (
          <div className="pd-filter-main">
            <label className="pd-verified-row">
              <span className={`pd-filter-icon ${filters.verified ? "is-on" : ""}`}>
                <BadgeCheck size={19} aria-hidden="true" />
              </span>
              <strong>Verified Partners Only</strong>
              <input
                type="checkbox"
                role="switch"
                className="pd-switch"
                checked={filters.verified}
                onChange={(event) =>
                  onFilters({ ...filters, verified: event.target.checked })
                }
              />
            </label>
            <hr className="pd-filter-divider" />
            <MenuRow
              page="type"
              icon={<Building2 size={19} aria-hidden="true" />}
              title="Partner type"
              detail={type}
              onOpen={open}
            />
            <MenuRow
              page="industries"
              icon={<Factory size={19} aria-hidden="true" />}
              title="Industry / focus"
              count={filters.industries.length}
              detail={filters.industries.length ? "Selected industries" : "All industries"}
              onOpen={open}
            />
            <MenuRow
              page="formats"
              icon={<Handshake size={19} aria-hidden="true" />}
              title="Partnership formats"
              count={filters.formats.length}
              detail={filters.formats.length ? "Selected formats" : "All formats"}
              onOpen={open}
            />
            {showRange && (
              <MenuRow
                page="range"
                icon={<Users size={19} aria-hidden="true" />}
                title="Campus scale"
                count={hasReach(filters) ? 1 : 0}
                detail={reachLabel(filters)}
                onOpen={open}
              />
            )}
          </div>
        )}
        {page === "type" && (
          <fieldset className="pd-fieldset">
            <legend className="pd-visually-hidden">Partner type</legend>
            {partnerTypes.map((option, index) => {
              const Icon = typeIcons[index];
              return (
                <label key={option} className="pd-choice pd-type-choice">
                  <Icon size={18} aria-hidden="true" />
                  <span>{option}</span>
                  <input
                    type="radio"
                    name={`${id}-type`}
                    value={option}
                    checked={type === option}
                    onChange={() => onType(option)}
                  />
                </label>
              );
            })}
          </fieldset>
        )}
        {(page === "industries" || page === "formats") && (
          <OptionList
            kind={page}
            options={page === "industries" ? industries : formats}
            selected={filters[page]}
            count={(value) => optionCount(page, value)}
            onToggle={(value) =>
              onFilters({ ...filters, [page]: toggle(filters[page], value) })
            }
          />
        )}
        {page === "range" && (
          <RangeEditor filters={filters} type={type} onFilters={onFilters} />
        )}
      </div>
    </section>
  );
}

function MenuRow({
  page,
  icon,
  title,
  detail,
  count = 0,
  onOpen,
}: {
  page: Exclude<Page, "main">;
  icon: ReactNode;
  title: string;
  detail: string;
  count?: number;
  onOpen: (page: Exclude<Page, "main">) => void;
}) {
  return (
    <button
      type="button"
      className="pd-filter-row"
      data-page={page}
      onClick={() => onOpen(page)}
    >
      <span className={`pd-filter-icon ${count ? "is-on" : ""}`}>{icon}</span>
      <span className="pd-filter-row__text">
        <strong>
          {title}
          {count > 0 && <span className="pd-category-count"> ({count})</span>}
        </strong>
        <small>{detail}</small>
      </span>
      <ChevronRight size={16} className="pd-row-chevron" aria-hidden="true" />
    </button>
  );
}

function OptionList({
  kind,
  options,
  selected,
  count,
  onToggle,
}: {
  kind: "industries" | "formats";
  options: readonly string[];
  selected: string[];
  count: (value: string) => number;
  onToggle: (value: string) => void;
}) {
  const [search, setSearch] = useState("");
  const noun = kind === "industries" ? "industries" : "partnership formats";
  const q = search.trim().toLowerCase();
  const visible = options.filter((option) => option.toLowerCase().includes(q));
  return (
    <>
      <div className="pd-filter-search">
        <input
          type="search"
          className="pd-mini-search"
          placeholder={`Search ${noun}…`}
          aria-label={`Search ${noun}`}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <p className="pd-selection-summary" aria-live="polite">
          {selected.length} selected
        </p>
      </div>
      <fieldset className="pd-fieldset pd-options">
        <legend className="pd-visually-hidden">{noun}</legend>
        {visible.map((option) => (
          <label key={option} className="pd-choice">
            <input
              type="checkbox"
              checked={selected.includes(option)}
              onChange={() => onToggle(option)}
            />
            <span>{option}</span>
            <small>{count(option)}</small>
          </label>
        ))}
        {!visible.length && <p className="pd-nochoice">No matching options</p>}
      </fieldset>
    </>
  );
}

function RangeEditor({
  filters,
  type,
  onFilters,
}: {
  filters: Refinements;
  type: string;
  onFilters: (next: Refinements) => void;
}) {
  // Local text so an in-progress or invalid entry is never lost; only valid
  // ranges reach the results.
  const [min, setMin] = useState(filters.minReach);
  const [max, setMax] = useState(filters.maxReach);
  const valid = isValidReach(min, max);
  const errorId = useId();

  useEffect(() => {
    setMin(filters.minReach);
    setMax(filters.maxReach);
  }, [filters.minReach, filters.maxReach]);

  const apply = (nextMin: string, nextMax: string) => {
    setMin(nextMin);
    setMax(nextMax);
    if (isValidReach(nextMin, nextMax))
      onFilters({ ...filters, minReach: nextMin.trim(), maxReach: nextMax.trim() });
  };

  return (
    <>
      <p className="pd-range-note">
        Estimated number of students each organization reaches.
        {type === "All partners" &&
          " Companies don’t list a student reach yet, so they’re hidden while this is set."}
      </p>
      <div className="pd-range-presets">
        {reachPresets.map((preset) => (
          <button
            key={preset.label}
            type="button"
            className={`pd-btn pd-preset ${valid && min === preset.min && max === preset.max ? "is-selected" : ""}`}
            aria-pressed={valid && min === preset.min && max === preset.max}
            onClick={() => apply(preset.min, preset.max)}
          >
            {preset.label}
          </button>
        ))}
      </div>
      <h4 className="pd-range-label">Custom range</h4>
      <div className="pd-range-fields">
        <label>
          Minimum
          <input
            type="number"
            inputMode="numeric"
            min={0}
            step={1}
            value={min}
            placeholder="No min"
            aria-invalid={!valid}
            aria-describedby={errorId}
            onChange={(event) => apply(event.target.value, max)}
          />
        </label>
        <label>
          Maximum
          <input
            type="number"
            inputMode="numeric"
            min={0}
            step={1}
            value={max}
            placeholder="No max"
            aria-invalid={!valid}
            aria-describedby={errorId}
            onChange={(event) => apply(min, event.target.value)}
          />
        </label>
      </div>
      <p className="pd-range-error" id={errorId} role="status">
        {valid
          ? ""
          : "Enter whole numbers with the minimum no larger than the maximum. The last valid range is still applied."}
      </p>
    </>
  );
}
