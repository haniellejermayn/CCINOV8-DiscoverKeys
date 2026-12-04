import type { KeyboardEvent, ReactNode } from "react";
import type { StyleXStyles } from "@stylexjs/stylex";
import { Button } from "@astryxdesign/core/Button";
import { HStack } from "@astryxdesign/core/Layout";
import { membershipStyles as m } from "./membershipStyles";

export type SwitchItem<K extends string> = {
  key: K;
  /** Visible text (also the accessible name unless `ariaLabel` is given). */
  label: string;
  icon?: ReactNode;
  /** Visible content when it differs from `label` (e.g. responsive label spans). */
  children?: ReactNode;
  /** Counters and other trailing content. */
  end?: ReactNode;
  ariaLabel?: string;
  title?: string;
  id?: string;
  controls?: string;
};

/**
 * The Membership "Overview / Compare plans" switch, extracted unchanged:
 * Astryx `Button size="sm"` items with the membership xstyles inside a
 * padded HStack, styled by `.dk-switch` (interactions.css, moved verbatim
 * from membership.css). `kind="tabs"` adds tab semantics; `kind="toggle"`
 * keeps the original aria-pressed group.
 */
export function SwitchTabs<K extends string>({
  items,
  value,
  onSelect,
  label,
  kind = "tabs",
  className = "",
  xstyle,
  buttonRef,
  onKeyDown,
}: {
  items: SwitchItem<K>[];
  value: K;
  onSelect: (key: K) => void;
  label: string;
  kind?: "tabs" | "toggle";
  className?: string;
  xstyle?: StyleXStyles;
  buttonRef?: (key: K, node: HTMLButtonElement | null) => void;
  onKeyDown?: (event: KeyboardEvent<HTMLButtonElement>, index: number) => void;
}) {
  return (
    <HStack
      className={`dk-switch ${className}`.trim()}
      role={kind === "tabs" ? "tablist" : "group"}
      aria-label={label}
      padding={1}
      gap={1}
      xstyle={xstyle}
    >
      {items.map((item, index) => {
        const on = item.key === value;
        const semantics =
          kind === "tabs"
            ? {
                role: "tab",
                "aria-selected": on,
                tabIndex: on ? 0 : -1,
                id: item.id,
                "aria-controls": item.controls,
              }
            : { "aria-pressed": on };
        return (
          <Button
            key={item.key}
            ref={buttonRef ? (node) => buttonRef(item.key, node) : undefined}
            label={item.ariaLabel ?? item.label}
            xstyle={on ? m.activeButton : m.button}
            icon={item.icon}
            endContent={item.end}
            size="sm"
            tooltip={item.title}
            {...semantics}
            onClick={() => onSelect(item.key)}
            onKeyDown={onKeyDown ? (event) => onKeyDown(event, index) : undefined}
          >
            {item.children ?? (item.ariaLabel ? item.label : undefined)}
          </Button>
        );
      })}
    </HStack>
  );
}
