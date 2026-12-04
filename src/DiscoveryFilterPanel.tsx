// Discover filter panel. One Filter button opens this panel, and its
// categories follow the discovery type: partner filters, opportunity filters,
// or both (grouped by the type they affect) in All.
import {
  BadgeCheck,
  Building2,
  CalendarDays,
  Factory,
  GraduationCap,
  Handshake,
  Layers,
  UserRound,
  Users,
  UsersRound,
} from "lucide-react";
import {
  FilterChoiceList,
  FilterDivider,
  FilterMenu,
  FilterMenuRow,
  FilterOptionList,
  FilterPanel,
  FilterRangeEditor,
  FilterSection,
  FilterSwitchRow,
  useFilterPages,
} from "./DiscoverFilterPanel";
import { toggleValue } from "./discoverLogic";
import {
  audiencePresets,
  audienceRangeLabel,
  hasAudienceRange,
  postedByOptions,
} from "./opportunityDiscoveryLogic";
import {
  hasReach,
  partnerTypes,
  reachApplies,
  reachLabel,
  reachPresets,
} from "./partnerDiscoveryLogic";
import {
  applicableFilterCount,
  clearApplicableFilters,
  filterCounts,
  scopeApplies,
  type DiscoveryFilters,
  type DiscoveryKind,
} from "./unifiedDiscoveryLogic";

type Page =
  | "type"
  | "industries"
  | "formats"
  | "range"
  | "postedBy"
  | "timings"
  | "audience";

const pageTitles: Record<Page, string> = {
  type: "Partner type",
  industries: "Industry / focus",
  formats: "Partnership formats",
  range: "Campus scale",
  postedBy: "Organizer type",
  timings: "Opportunity dates",
  audience: "Target audience size",
};
const typeIcons = [Building2, GraduationCap, Layers];
const postedByIcons = [Layers, GraduationCap, Building2, UserRound];

export type OptionKind = "industries" | "formats" | "timings";

export function DiscoveryFilterPanel({
  id,
  kind,
  filters,
  onFilters,
  partnerType,
  onPartnerType,
  industries,
  formats,
  timings,
  optionCount,
  onClose,
}: {
  id: string;
  kind: DiscoveryKind;
  filters: DiscoveryFilters;
  onFilters: (next: DiscoveryFilters) => void;
  partnerType: string;
  onPartnerType: (next: string) => void;
  industries: readonly string[];
  formats: readonly string[];
  timings: readonly string[];
  /** Results each option would match in the current type and search. */
  optionCount: (kind: OptionKind, value: string) => number;
  onClose: () => void;
}) {
  const { page, body, open, back } = useFilterPages<Page>();
  const counts = filterCounts(filters, partnerType);
  const total = applicableFilterCount(kind, counts);
  const partners = scopeApplies("partners", kind);
  const opportunities = scopeApplies("opportunities", kind);
  const both = kind === "All";

  const clear =
    page === "type" || page === "postedBy"
      ? undefined
      : page === "main"
        ? {
            label: "Clear all",
            disabled: total === 0,
            onClear: () => onFilters(clearApplicableFilters(filters, kind)),
          }
        : page === "range"
          ? {
              label: "Clear",
              disabled: !hasReach(filters),
              onClear: () => onFilters({ ...filters, minReach: "", maxReach: "" }),
            }
          : page === "audience"
            ? {
                label: "Clear",
                disabled: !hasAudienceRange(filters),
                onClear: () =>
                  onFilters({ ...filters, minAudience: "", maxAudience: "" }),
              }
            : {
                label: "Clear",
                disabled: filters[page].length === 0,
                onClear: () => onFilters({ ...filters, [page]: [] }),
              };

  const formatsRow = (
    <FilterMenuRow
      page="formats"
      icon={<Handshake size={19} aria-hidden="true" />}
      title="Partnership formats"
      count={filters.formats.length}
      detail={
        filters.formats.length
          ? "Selected formats"
          : both
            ? "Partners and opportunities"
            : "All formats"
      }
      onOpen={open}
    />
  );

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
          {both && formatsRow}
          {partners && (
            <>
              {both && (
                <FilterSection>
                  <UsersRound size={14} aria-hidden="true" />
                  Partners only
                </FilterSection>
              )}
              <FilterSwitchRow
                icon={<BadgeCheck size={19} aria-hidden="true" />}
                label="Verified Partners Only"
                checked={filters.verified}
                onChange={(verified) => onFilters({ ...filters, verified })}
              />
              {!both && <FilterDivider />}
              <FilterMenuRow
                page="type"
                icon={<Building2 size={19} aria-hidden="true" />}
                title="Partner type"
                detail={partnerType}
                onOpen={open}
              />
              <FilterMenuRow
                page="industries"
                icon={<Factory size={19} aria-hidden="true" />}
                title="Industry / focus"
                count={filters.industries.length}
                detail={
                  filters.industries.length
                    ? "Selected industries"
                    : "All industries"
                }
                onOpen={open}
              />
              {!both && formatsRow}
              {reachApplies(partnerType) && (
                <FilterMenuRow
                  page="range"
                  icon={<Users size={19} aria-hidden="true" />}
                  title="Campus scale"
                  count={hasReach(filters) ? 1 : 0}
                  detail={reachLabel(filters)}
                  onOpen={open}
                />
              )}
            </>
          )}
          {opportunities && (
            <>
              {both && (
                <FilterSection>
                  <CalendarDays size={14} aria-hidden="true" />
                  Opportunities only
                </FilterSection>
              )}
              <FilterMenuRow
                page="postedBy"
                icon={<Building2 size={19} aria-hidden="true" />}
                title="Organizer type"
                count={filters.postedBy === "All organizations" ? 0 : 1}
                detail={filters.postedBy}
                onOpen={open}
              />
              {!both && formatsRow}
              <FilterMenuRow
                page="timings"
                icon={<CalendarDays size={19} aria-hidden="true" />}
                title="Opportunity dates"
                count={filters.timings.length}
                detail={filters.timings.length ? "Selected dates" : "Any date"}
                onOpen={open}
              />
              <FilterMenuRow
                page="audience"
                icon={<Users size={19} aria-hidden="true" />}
                title="Target audience size"
                count={hasAudienceRange(filters) ? 1 : 0}
                detail={audienceRangeLabel(filters)}
                onOpen={open}
              />
            </>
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
          value={partnerType}
          onChange={onPartnerType}
        />
      )}
      {page === "postedBy" && (
        <FilterChoiceList
          name={`${id}-posted-by`}
          legend="Organizer type"
          options={postedByOptions.map((value, index) => {
            const Icon = postedByIcons[index];
            return { value, icon: <Icon size={18} aria-hidden="true" /> };
          })}
          value={filters.postedBy}
          onChange={(postedBy) => onFilters({ ...filters, postedBy })}
        />
      )}
      {(page === "industries" || page === "formats" || page === "timings") && (
        <FilterOptionList
          noun={
            page === "industries"
              ? "industries"
              : page === "formats"
                ? "partnership formats"
                : "opportunity dates"
          }
          options={
            page === "industries"
              ? industries
              : page === "formats"
                ? formats
                : timings
          }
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
              {partnerType === "All partners" &&
                " Companies don’t list a student reach yet, so they’re hidden while this is set."}
              {both && " Opportunities aren’t affected."}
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
      {page === "audience" && (
        <FilterRangeEditor
          note={`Expected audience size, read from the number each post gives in its audience. Posts without a number are hidden while this is set.${both ? " Partners aren’t affected." : ""}`}
          presets={audiencePresets}
          min={filters.minAudience}
          max={filters.maxAudience}
          onChange={(minAudience, maxAudience) =>
            onFilters({ ...filters, minAudience, maxAudience })
          }
        />
      )}
    </FilterPanel>
  );
}
