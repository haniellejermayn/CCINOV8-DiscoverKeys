import {
  Building2,
  CalendarDays,
  GraduationCap,
  Handshake,
  Layers,
  UserRound,
  Users,
} from "lucide-react";
import {
  FilterChoiceList,
  FilterMenu,
  FilterMenuRow,
  FilterOptionList,
  FilterPanel,
  FilterRangeEditor,
  useFilterPages,
} from "./DiscoverFilterPanel";
import { toggleValue } from "./discoverLogic";
import {
  activeOpportunityRefinements,
  audiencePresets,
  audienceRangeLabel,
  emptyOpportunityRefinements,
  hasAudienceRange,
  postedByOptions,
  type OpportunityRefinements,
} from "./opportunityDiscoveryLogic";

type Page = "postedBy" | "formats" | "timings" | "audience";
const pageTitles: Record<Page, string> = {
  postedBy: "Posted by",
  formats: "Partnership formats",
  timings: "Event date",
  audience: "Audience size",
};
const postedByIcons = [Layers, GraduationCap, Building2, UserRound];

export function OpportunitiesFilterPanel({
  id,
  filters,
  onFilters,
  formats,
  timings,
  optionCount,
  onClose,
}: {
  id: string;
  filters: OpportunityRefinements;
  onFilters: (next: OpportunityRefinements) => void;
  formats: readonly string[];
  timings: readonly string[];
  optionCount: (kind: "formats" | "timings", value: string) => number;
  onClose: () => void;
}) {
  const { page, body, open, back } = useFilterPages<Page>();
  const total = activeOpportunityRefinements(filters);

  const clear =
    page === "postedBy"
      ? undefined
      : page === "main"
        ? {
            label: "Clear all",
            disabled: total === 0,
            onClear: () => onFilters({ ...emptyOpportunityRefinements }),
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
          <FilterMenuRow
            page="postedBy"
            icon={<Building2 size={19} aria-hidden="true" />}
            title="Posted by"
            count={filters.postedBy === emptyOpportunityRefinements.postedBy ? 0 : 1}
            detail={filters.postedBy}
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
          <FilterMenuRow
            page="timings"
            icon={<CalendarDays size={19} aria-hidden="true" />}
            title="Event date"
            count={filters.timings.length}
            detail={filters.timings.length ? "Selected dates" : "Any date"}
            onOpen={open}
          />
          <FilterMenuRow
            page="audience"
            icon={<Users size={19} aria-hidden="true" />}
            title="Audience size"
            count={hasAudienceRange(filters) ? 1 : 0}
            detail={audienceRangeLabel(filters)}
            onOpen={open}
          />
        </FilterMenu>
      )}
      {page === "postedBy" && (
        <FilterChoiceList
          name={`${id}-posted-by`}
          legend="Posted by"
          options={postedByOptions.map((value, index) => {
            const Icon = postedByIcons[index];
            return { value, icon: <Icon size={18} aria-hidden="true" /> };
          })}
          value={filters.postedBy}
          onChange={(postedBy) => onFilters({ ...filters, postedBy })}
        />
      )}
      {(page === "formats" || page === "timings") && (
        <FilterOptionList
          noun={page === "formats" ? "partnership formats" : "event dates"}
          options={page === "formats" ? formats : timings}
          selected={filters[page]}
          count={(value) => optionCount(page, value)}
          onToggle={(value) =>
            onFilters({ ...filters, [page]: toggleValue(filters[page], value) })
          }
        />
      )}
      {page === "audience" && (
        <FilterRangeEditor
          note="Expected audience size, read from the number each post gives in its audience. Posts without a number are hidden while this is set."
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
