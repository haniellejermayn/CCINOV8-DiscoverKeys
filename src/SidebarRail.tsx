import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import * as stylex from "@stylexjs/stylex";
import { IconButton } from "@astryxdesign/core/IconButton";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import {
  SIDEBAR_COMPACT_QUERY,
  effectiveSidebarCollapsed,
  readSidebarCollapsed,
  saveSidebarCollapsed,
} from "./sidebarLogic";
import "./sidebarRail.css";

// Compact overrides, merged after s.rail / s.railLink so StyleX resolves them
// (plain CSS cannot outrank StyleX's boosted selectors).
export const compactRail = stylex.create({
  rail: {
    width: "calc(3.25rem + 2 * var(--spacing-3))",
    paddingInline: "var(--spacing-3)",
  },
  link: {
    width: "3.25rem",
    justifyContent: "center",
    gap: 0,
    paddingInline: 0,
  },
});

/** Collapsed state for the authenticated sidebar, persisted per browser. */
export function useSidebarCollapse() {
  const [saved, setSaved] = useState(readSidebarCollapsed);
  const [narrow, setNarrow] = useState(
    () => window.matchMedia(SIDEBAR_COMPACT_QUERY).matches,
  );
  // A choice made on a narrow viewport lasts until the width changes again.
  const [narrowOverride, setNarrowOverride] = useState<boolean | null>(null);
  useEffect(() => {
    const query = window.matchMedia(SIDEBAR_COMPACT_QUERY);
    const change = () => {
      setNarrow(query.matches);
      setNarrowOverride(null);
    };
    query.addEventListener("change", change);
    return () => query.removeEventListener("change", change);
  }, []);
  const collapsed = effectiveSidebarCollapsed(saved, narrow, narrowOverride);
  const toggle = () => {
    if (narrow) {
      setNarrowOverride(!collapsed);
      return;
    }
    setSaved(!collapsed);
    saveSidebarCollapsed(!collapsed);
  };
  return { collapsed, toggle };
}

export function SidebarToggle({
  collapsed,
  onToggle,
  controls,
}: {
  collapsed: boolean;
  onToggle: () => void;
  controls: string;
}) {
  return (
    <IconButton
      label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
      icon={
        collapsed ? (
          <PanelLeftOpen size={18} aria-hidden="true" />
        ) : (
          <PanelLeftClose size={18} aria-hidden="true" />
        )
      }
      variant="ghost"
      size="sm"
      className="dk-rail-toggle"
      aria-expanded={!collapsed}
      aria-controls={controls}
      onClick={onToggle}
    />
  );
}

// Only one compact link may show its full button at a time.
let closeOpenFlyout: (() => void) | null = null;

type Placement = {
  top: number;
  left: number;
  width: number;
  height: number;
  iconInset: number;
};

/**
 * A sidebar destination. When the rail is collapsed, hovering or keyboard
 * focus floats a full-width copy of this button (icon + label) over the page
 * from the link's own position. The copy is portalled so the scrollable side
 * panel cannot clip it, and is aria-hidden: the link itself keeps focus and
 * its accessible name.
 */
export function RailLink({
  href,
  label,
  icon,
  current = false,
  collapsed,
  className,
  style,
  onClick,
}: {
  href: string;
  label: string;
  icon: ReactNode;
  current?: boolean;
  collapsed: boolean;
  className?: string;
  style?: CSSProperties;
  onClick: (event: MouseEvent<HTMLAnchorElement>) => void;
}) {
  const link = useRef<HTMLAnchorElement>(null);
  const flyout = useRef<HTMLAnchorElement>(null);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [placement, setPlacement] = useState<Placement | null>(null);
  const open = collapsed && (hovered || focused) && !dismissed;

  const close = useCallback(() => {
    setHovered(false);
    setFocused(false);
  }, []);

  const measure = useCallback(() => {
    const node = link.current;
    if (!node) return;
    const box = node.getBoundingClientRect();
    const glyph = node.querySelector("svg")?.getBoundingClientRect();
    setPlacement({
      top: box.top,
      left: box.left,
      width: box.width,
      height: box.height,
      iconInset: glyph ? glyph.left - box.left : 0,
    });
  }, []);

  useLayoutEffect(() => {
    if (!open) {
      setPlacement(null);
      return;
    }
    if (closeOpenFlyout && closeOpenFlyout !== close) closeOpenFlyout();
    closeOpenFlyout = close;
    measure();
    let frame = 0;
    const follow = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDismissed(true);
    };
    window.addEventListener("scroll", follow, true);
    window.addEventListener("resize", follow);
    document.addEventListener("keydown", escape);
    return () => {
      if (closeOpenFlyout === close) closeOpenFlyout = null;
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", follow, true);
      window.removeEventListener("resize", follow);
      document.removeEventListener("keydown", escape);
    };
  }, [open, close, measure]);

  // Expanding the rail or navigating away ends any temporary reveal.
  useEffect(() => {
    if (!collapsed) close();
  }, [collapsed, close]);

  const enter = (pointerType: string) => {
    if (pointerType === "touch") return;
    setDismissed(false);
    setHovered(true);
  };
  const leave = (next: EventTarget | null) => {
    const nodes = [link.current, flyout.current];
    if (next instanceof Node && nodes.some((node) => node?.contains(next)))
      return;
    setHovered(false);
  };
  const activate = (event: MouseEvent<HTMLAnchorElement>) => {
    setDismissed(true);
    onClick(event);
  };

  return (
    <>
      <a
        ref={link}
        href={href}
        aria-current={current ? "page" : undefined}
        className={["dk-rail-link", className].filter(Boolean).join(" ")}
        style={style}
        onClick={activate}
        onPointerEnter={(event) => enter(event.pointerType)}
        onPointerLeave={(event) => leave(event.relatedTarget)}
        onFocus={(event) => {
          if (!event.currentTarget.matches(":focus-visible")) return;
          setDismissed(false);
          setFocused(true);
        }}
        onBlur={() => setFocused(false)}
      >
        {icon}
        <span className="dk-rail-label">{label}</span>
      </a>
      {open &&
        placement &&
        createPortal(
          <a
            ref={flyout}
            href={href}
            tabIndex={-1}
            aria-hidden="true"
            className="dk-rail-flyout"
            data-current={current || undefined}
            style={
              {
                top: placement.top,
                left: placement.left,
                minWidth: placement.width,
                height: placement.height,
                "--dk-flyout-start": `${placement.width}px`,
                "--dk-flyout-inset": `${placement.iconInset}px`,
              } as CSSProperties
            }
            onClick={activate}
            onPointerEnter={() => setHovered(true)}
            onPointerLeave={(event) => leave(event.relatedTarget)}
          >
            {icon}
            <span className="dk-rail-flyout__label">{label}</span>
          </a>,
          // Stay inside the theme wrapper so its tokens still apply.
          link.current?.closest("[data-astryx-theme]") ?? document.body,
        )}
    </>
  );
}
