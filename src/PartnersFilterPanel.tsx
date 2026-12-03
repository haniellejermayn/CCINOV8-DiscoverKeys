import {
  BadgeCheck,
  Building2,
  Factory,
  GraduationCap,
  Handshake,
  Layers,
  Users,
} from "lucide-react";
import {
  FilterChoiceList,
  FilterDivider,
  FilterMenu,
  FilterMenuRow,
  FilterOptionList,
  FilterPanel,
  FilterRangeEditor,
  FilterSwitchRow,
  useFilterPages,
} from "./DiscoverFilterPanel";
import { toggleValue } from "./discoverLogic";
import {
  activeRefinementCount,
  emptyRefinements,
  hasReach,
  partnerTypes,
  reachApplies,
  reachLabel,
  reachPresets,
  type Refinements,
} from "./partnerDiscoveryLogic";

type Page = "type" | "industries" | "formats" | "range";
const pageTitles: Record<Page, string> = {
  type: "Partner type",
  industries: "Industry / focus",
  formats: "Partnership formats",
  range: "Campus scale",
};
const typeIcons = [Building2, GraduationCap, Layers];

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
  const { page, body, open, back } = useFilterPages<Page>();
  const total = activeRefinementCount(filters, type);

  const clear =
    page === "type"
      ? undefined
      : page === "main"
        ? {
            label: "Clear all",
            disabled: total === 0,
            onClear: () => onFilters({ ...emptyRefinements }),
          }
        : page === "range"
          ? {
              label: "Clear",
              disabled: !hasReach(filters),
              onClear: () => onFilters({ ...filters, minReach: "", maxReach: "" }),
            }
          : {
              label: "Clear",
              disabled: filters[page].length === 0,
              onClear: () => onFilters({ ...filters, [page]: [] }),
            };

  return (
    <FilterPanel
      id={id}
      page={page}
      title={page === "main" ? undefined : pageTitles[page]}
      total={total}
      onBack={page === "main" ? undefined : back}
      clear={clear}
      onClose={onClose}
      body={body}
    >
      {page === "main" && (
        <FilterMenu>
          <FilterSwitchRow
            icon={<BadgeCheck size={19} aria-hidden="true" />}
            label="Verified Partners Only"
            checked={filters.verified}
            onChange={(verified) => onFilters({ ...filters, verified })}
          />
          <FilterDivider />
          <FilterMenuRow
            page="type"
            icon={<Building2 size={19} aria-hidden="true" />}
            title="Partner type"
            detail={type}
            onOpen={open}
          />
          <FilterMenuRow
            page="industries"
            icon={<Factory size={19} aria-hidden="true" />}
            title="Industry / focus"
            count={filters.industries.length}
            detail={filters.industries.length ? "Selected industries" : "All industries"}
            onOpen={open}
          />
          <FilterMenuRow
            page="formats"
            icon={<Handshake size={19} aria-hidden="true" />}
            title="Partnership formats"
            count={filters.formats.length}
            detail={filters.formats.length ? "Selected formats" : "All formats"}
            onOpen={open}
          />
          {reachApplies(type) && (
            <FilterMenuRow
              page="range"
              icon={<Users size={19} aria-hidden="true" />}
              title="Campus scale"
              count={hasReach(filters) ? 1 : 0}
              detail={reachLabel(filters)}
              onOpen={open}
            />
          )}
        </FilterMenu>
      )}
      {page === "type" && (
        <FilterChoiceList
          name={`${id}-type`}
          legend="Partner type"
          options={partnerTypes.map((value, index) => {
            const Icon = typeIcons[index];
            return { value, icon: <Icon size={18} aria-hidden="true" /> };
          })}
          value={type}
          onChange={onType}
        />
      )}
      {(page === "industries" || page === "formats") && (
        <FilterOptionList
          noun={page === "industries" ? "industries" : "partnership formats"}
          options={page === "industries" ? industries : formats}
          selected={filters[page]}
          count={(value) => optionCount(page, value)}
          onToggle={(value) =>
            onFilters({ ...filters, [page]: toggleValue(filters[page], value) })
          }
        />
      )}
      {page === "range" && (
        <FilterRangeEditor
          note={
            <>
              Estimated number of students each organization reaches.
              {type === "All partners" &&
                " Companies don’t list a student reach yet, so they’re hidden while this is set."}
            </>
          }
          presets={reachPresets}
          min={filters.minReach}
          max={filters.maxReach}
          onChange={(minReach, maxReach) =>
            onFilters({ ...filters, minReach, maxReach })
          }
        />
      )}
    </FilterPanel>
  );
}
