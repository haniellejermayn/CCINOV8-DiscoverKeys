// Shared Discover filter panel: the popover frame, nested-page navigation and
// the option editors. Partners and Opportunities configure these with their
// own categories; the look and interaction live here once.
import {
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import { ArrowLeft, ChevronRight, X } from "lucide-react";
import { isValidRange } from "./discoverLogic";

/** Nested-page state that keeps keyboard focus with the drill-down. */
export function useFilterPages<P extends string>() {
  const [page, setPage] = useState<P | "main">("main");
  const lastRow = useRef<P | null>(null);
  const body = useRef<HTMLDivElement>(null);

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

  return {
    page,
    body,
    open: (next: P) => {
      lastRow.current = next;
      setPage(next);
    },
    back: () => setPage("main"),
  };
}

export function FilterPanel({
  id,
  page,
  title,
  total,
  onBack,
  clear,
  onClose,
  body,
  children,
}: {
  id: string;
  page: string;
  /** Sub-page title; the main page shows "Filters (total)". */
  title?: string;
  total: number;
  onBack?: () => void;
  /** Omit on pages where clearing makes no sense (e.g. single-choice pages). */
  clear?: { label: string; disabled: boolean; onClear: () => void };
  onClose: () => void;
  body: RefObject<HTMLDivElement | null>;
  children: ReactNode;
}) {
  const titleId = useId();
  return (
    <section
      id={id}
      className="pd-popover pd-filter-panel"
      role="dialog"
      aria-modal="false"
      aria-labelledby={titleId}
    >
      <header className="pd-popover__head">
        {onBack && (
          <button
            type="button"
            className="pd-panel-icon pd-panel-back"
            aria-label="Back to all filters"
            title="Back to all filters"
            onClick={onBack}
          >
            <ArrowLeft size={20} aria-hidden="true" />
          </button>
        )}
        <h3 id={titleId}>
          {title ?? (
            <>
              Filters <span className="pd-panel-total">({total})</span>
            </>
          )}
        </h3>
        {clear && (
          <button
            type="button"
            className="pd-clear"
            disabled={clear.disabled}
            onClick={clear.onClear}
          >
            {clear.label}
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
        {children}
      </div>
    </section>
  );
}

export function FilterMenu({ children }: { children: ReactNode }) {
  return <div className="pd-filter-main">{children}</div>;
}

export function FilterDivider() {
  return <hr className="pd-filter-divider" />;
}

/** Group label that says which content type the following filters affect. */
export function FilterSection({ children }: { children: ReactNode }) {
  return <p className="pd-filter-section">{children}</p>;
}

export function FilterSwitchRow({
  icon,
  label,
  checked,
  onChange,
}: {
  icon: ReactNode;
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="pd-verified-row">
      <span className={`pd-filter-icon ${checked ? "is-on" : ""}`}>{icon}</span>
      <strong>{label}</strong>
      <input
        type="checkbox"
        role="switch"
        className="pd-switch"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
    </label>
  );
}

export function FilterMenuRow<P extends string>({
  page,
  icon,
  title,
  detail,
  count = 0,
  onOpen,
}: {
  page: P;
  icon: ReactNode;
  title: string;
  detail: string;
  count?: number;
  onOpen: (page: P) => void;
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

/** Single choice (radio) page, e.g. Partner type or Posted by. */
export function FilterChoiceList({
  name,
  legend,
  options,
  value,
  onChange,
}: {
  name: string;
  legend: string;
  options: readonly { value: string; icon: ReactNode }[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <fieldset className="pd-fieldset">
      <legend className="pd-visually-hidden">{legend}</legend>
      {options.map((option) => (
        <label key={option.value} className="pd-choice pd-type-choice">
          {option.icon}
          <span>{option.value}</span>
          <input
            type="radio"
            name={name}
            value={option.value}
            checked={value === option.value}
            onChange={() => onChange(option.value)}
          />
        </label>
      ))}
    </fieldset>
  );
}

/** Searchable multi-select page with per-option result counts. */
export function FilterOptionList({
  noun,
  options,
  selected,
  count,
  onToggle,
}: {
  /** Plural noun used in the search placeholder, e.g. "industries". */
  noun: string;
  options: readonly string[];
  selected: readonly string[];
  count: (value: string) => number;
  onToggle: (value: string) => void;
}) {
  const [search, setSearch] = useState("");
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

/** Preset ranges plus a custom minimum / maximum. Only valid ranges apply. */
export function FilterRangeEditor({
  note,
  presets,
  min: appliedMin,
  max: appliedMax,
  onChange,
}: {
  note: ReactNode;
  presets: readonly { label: string; min: string; max: string }[];
  min: string;
  max: string;
  onChange: (min: string, max: string) => void;
}) {
  // Local text so an in-progress or invalid entry is never lost; only valid
  // ranges reach the results.
  const [min, setMin] = useState(appliedMin);
  const [max, setMax] = useState(appliedMax);
  const valid = isValidRange(min, max);
  const errorId = useId();

  useEffect(() => {
    setMin(appliedMin);
    setMax(appliedMax);
  }, [appliedMin, appliedMax]);

  const apply = (nextMin: string, nextMax: string) => {
    setMin(nextMin);
    setMax(nextMax);
    if (isValidRange(nextMin, nextMax)) onChange(nextMin.trim(), nextMax.trim());
  };

  return (
    <>
      <p className="pd-range-note">{note}</p>
      <div className="pd-range-presets">
        {presets.map((preset) => {
          const chosen = valid && min === preset.min && max === preset.max;
          return (
            <button
              key={preset.label}
              type="button"
              className={`pd-btn pd-preset ${chosen ? "is-selected" : ""}`}
              aria-pressed={chosen}
              onClick={() => apply(preset.min, preset.max)}
            >
              {preset.label}
            </button>
          );
        })}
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
