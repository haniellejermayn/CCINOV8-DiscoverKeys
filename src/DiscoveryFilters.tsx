import * as stylex from "@stylexjs/stylex";
import { Button } from "@astryxdesign/core/Button";
import { CheckboxInput } from "@astryxdesign/core/CheckboxInput";
import { HStack, VStack } from "@astryxdesign/core/Layout";
import { Switch } from "@astryxdesign/core/Switch";
import { Heading, Text } from "@astryxdesign/core/Text";
import { Check, Plus, ShieldCheck, SlidersHorizontal } from "lucide-react";
import { s } from "./styles";

const reachBands = [
  { label: "Under 500", minimum: 0, maximum: 500 },
  { label: "500–1,999", minimum: 500, maximum: 2000 },
  { label: "2,000–4,999", minimum: 2000, maximum: 5000 },
  { label: "5,000+", minimum: 5000, maximum: Infinity },
] as const;
type ReachBand = (typeof reachBands)[number]["label"];

const formatOptions = [
  "Hackathon Title",
  "Workshops",
  "In-Kind Products",
  "Cash Grants",
  "Tier Sponsorships",
  "Product Sampling",
  "Keynote Speaker",
];

export type DiscoveryFilterValues = {
  industries: string[];
  formats: string[];
  reach: ReachBand[];
  verified: boolean;
};

export const emptyFilters: DiscoveryFilterValues = {
  industries: [],
  formats: [],
  reach: [],
  verified: false,
};

export function matchesReach(
  value: number | undefined,
  selection: ReachBand[],
) {
  return (
    !selection.length ||
    (value !== undefined &&
      reachBands.some(
        ({ label, minimum, maximum }) =>
          selection.includes(label) && value >= minimum && value < maximum,
      ))
  );
}

function toggle<Value>(values: Value[], value: Value, pressed: boolean) {
  return pressed ? [...values, value] : values.filter((item) => item !== value);
}

export function DiscoveryFilters({
  values,
  onChange,
  industryCounts,
  total,
  onDone,
}: {
  values: DiscoveryFilterValues;
  onChange: (values: DiscoveryFilterValues) => void;
  industryCounts: Map<string, number>;
  total: number;
  onDone?: () => void;
}) {
  const { industries, formats, reach, verified } = values;
  const hasSelection = Boolean(
    industries.length || formats.length || reach.length || verified,
  );

  return (
    <VStack xstyle={s.filterPanel}>
      <HStack gap={2} vAlign="center" justify="between">
        <HStack gap={2} vAlign="center">
          <VStack xstyle={s.filterMark} aria-hidden="true">
            <SlidersHorizontal size={19} />
          </VStack>
          <Heading level={2} className={stylex.props(s.filterTitle).className}>
            Refine discovery
          </Heading>
        </HStack>
        <Button
          label="Reset"
          variant="ghost"
          size="sm"
          isDisabled={!hasSelection}
          onClick={() => onChange(emptyFilters)}
        />
      </HStack>

      <VStack xstyle={s.filterVerified}>
        <Switch
          label="Verified only"
          description="Show partners with verification listed"
          labelIcon={<ShieldCheck size={17} aria-hidden="true" />}
          labelPosition="start"
          labelSpacing="spread"
          width="100%"
          value={verified}
          onChange={(checked) => onChange({ ...values, verified: checked })}
        />
      </VStack>

      <VStack as="fieldset" xstyle={s.filterGroup}>
        <legend {...stylex.props(s.filterLegend)}>Industry / focus</legend>
        {Array.from(industryCounts, ([name, count]) => {
          const selected = industries.includes(name);
          return (
            <HStack
              key={name}
              gap={1}
              vAlign="center"
              xstyle={[s.filterOption, selected && s.filterOptionSelected]}
            >
              <CheckboxInput
                label={name}
                value={selected}
                width="100%"
                onChange={(checked) =>
                  onChange({
                    ...values,
                    industries: toggle(industries, name, checked),
                  })
                }
              />
              <Text size="sm" className={stylex.props(s.filterCount).className}>
                {count}
              </Text>
            </HStack>
          );
        })}
      </VStack>

      <VStack as="fieldset" xstyle={s.filterGroup}>
        <legend {...stylex.props(s.filterLegend)}>Partnership formats</legend>
        <HStack gap={2} wrap="wrap">
          {formatOptions.map((label) => (
            <button
              key={label}
              type="button"
              aria-pressed={formats.includes(label)}
              {...stylex.props(
                s.filterChoice,
                formats.includes(label) && s.filterChoiceSelected,
              )}
              onClick={() =>
                onChange({
                  ...values,
                  formats: toggle(formats, label, !formats.includes(label)),
                })
              }
            >
              {formats.includes(label) ? (
                <Check size={14} aria-hidden="true" />
              ) : (
                <Plus size={14} aria-hidden="true" />
              )}
              {label}
            </button>
          ))}
        </HStack>
      </VStack>

      <VStack as="fieldset" xstyle={s.filterGroup}>
        <legend {...stylex.props(s.filterLegend)}>
          Student reach / campus scale
        </legend>
        <VStack xstyle={s.filterReach}>
          {reachBands.map(({ label }) => (
            <button
              key={label}
              type="button"
              aria-pressed={reach.includes(label)}
              {...stylex.props(
                s.filterChoice,
                s.filterReachChoice,
                reach.includes(label) && s.filterChoiceSelected,
              )}
              onClick={() =>
                onChange({
                  ...values,
                  reach: toggle(reach, label, !reach.includes(label)),
                })
              }
            >
              {reach.includes(label) ? (
                <Check size={14} aria-hidden="true" />
              ) : (
                <Plus size={14} aria-hidden="true" />
              )}
              {label}
            </button>
          ))}
        </VStack>
        <Text size="sm" color="secondary">
          Estimated audience sizes for student organizations.
        </Text>
      </VStack>

      {onDone && (
        <Button
          label={
            total
              ? `Show ${total} ${total === 1 ? "partner" : "partners"}`
              : "View results"
          }
          variant="primary"
          onClick={onDone}
        />
      )}
    </VStack>
  );
}
