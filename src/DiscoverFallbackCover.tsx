// Generated covers for Discover cards without promotional media. They are
// built from each item's own data (never from sample ids) and make no claims
// beyond it. Uploaded media always replaces them.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Stack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import { Dialog, DialogHeader } from "@astryxdesign/core/Dialog";
import {
  CalendarDays,
  Cloud,
  CodeXml,
  GraduationCap,
  HandCoins,
  Leaf,
  Maximize2,
  Megaphone,
  Mic,
  Minimize2,
  Package,
  Presentation,
  Shapes,
  Trophy,
  Utensils,
  type LucideIcon,
} from "lucide-react";
import type { Opportunity, Partner } from "./data";
import { opportunityCoverTheme } from "./opportunityDiscoveryLogic";
import { partnerCoverKind } from "./partnerDiscoveryLogic";

const partnerArtwork: Record<ReturnType<typeof partnerCoverKind>, LucideIcon> = {
  cloud: Cloud,
  code: CodeXml,
  food: Utensils,
  media: Megaphone,
  nature: Leaf,
  education: GraduationCap,
  neutral: Shapes,
};

const opportunityArtwork: Record<
  ReturnType<typeof opportunityCoverTheme>["art"],
  LucideIcon
> = {
  challenge: Trophy,
  talk: Mic,
  workshop: Presentation,
  product: Package,
  sponsorship: HandCoins,
  event: CalendarDays,
};

/** The circle pattern behind every default cover. */
function CoverPattern() {
  return (
  <svg
    className="pd-partner-cover__pattern"
    viewBox="0 0 500 281"
    preserveAspectRatio="xMidYMid slice"
    aria-hidden="true"
  >
    {[40, 75, 110, 145, 180, 215].map((radius) => (
      <circle
        key={radius}
        cx="480"
        cy="132"
        r={radius}
        fill="none"
        stroke="currentColor"
      />
    ))}
  </svg>
  );
}

/**
 * The Feed cover's artwork alone (palette, pattern, illustration), for
 * Compact cards. Colors come from `data-cover-kind` on an ancestor.
 */
export function CoverArtwork({ art: Illustration }: { art: LucideIcon }) {
  return (
    <>
      <CoverPattern />
      <Illustration
        className="pd-partner-cover__art"
        strokeWidth={1.25}
        aria-hidden="true"
      />
    </>
  );
}

/** Same palette and illustration as the partner's Feed cover. */
export const partnerCoverArt = (partner: Partner) => {
  const kind = partnerCoverKind(partner);
  return { palette: kind, art: partnerArtwork[kind] };
};

/** Same palette and illustration as the opportunity's Feed cover. */
export const opportunityCoverArt = (post: Opportunity) => {
  const theme = opportunityCoverTheme(post);
  return { palette: theme.palette, art: opportunityArtwork[theme.art] };
};

function FallbackCover({
  label,
  palette,
  art: Illustration,
  initials,
  name,
  eyebrow,
  detail,
}: {
  /** Whose cover this is, for accessible names ("Apex Cloud Solutions"). */
  label: string;
  /** Soft palette key shared with partner industry covers. */
  palette: string;
  art: LucideIcon;
  initials: string;
  name: string;
  /** Small line above the name (an opportunity's organizer). */
  eyebrow?: ReactNode;
  detail: ReactNode;
}) {
  const frame = useRef<HTMLElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  useEffect(() => {
    const sync = () =>
      setExpanded(document.fullscreenElement === frame.current);
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, []);
  const cover = (inDialog = false) => (
    <Stack
      ref={inDialog ? undefined : frame}
      as="section"
      className={`pd-partner-cover${inDialog ? " pd-partner-cover--expanded" : ""}`}
      data-cover-kind={palette}
      role="group"
      aria-label={`Default cover for ${label}`}
    >
      <CoverPattern />
      <Stack gap={2} className="pd-partner-cover__copy">
        {eyebrow ? (
          <Stack
            direction="horizontal"
            align="center"
            gap={2}
            className="pd-partner-cover__byline"
          >
            <Stack
              as="span"
              className="pd-partner-cover__logo"
              align="center"
              justify="center"
              aria-hidden="true"
            >
              {initials}
            </Stack>
            <Text as="p" color="inherit" className="pd-partner-cover__industry">
              {eyebrow}
            </Text>
          </Stack>
        ) : (
          <Stack
            as="span"
            className="pd-partner-cover__logo"
            align="center"
            justify="center"
            aria-hidden="true"
          >
            {initials}
          </Stack>
        )}
        <Text as="p" color="inherit" className="pd-partner-cover__name">
          {name}
        </Text>
        <Text as="p" color="inherit" className="pd-partner-cover__industry">
          {detail}
        </Text>
      </Stack>
      <Illustration
        className="pd-partner-cover__art"
        strokeWidth={1.25}
        aria-hidden="true"
      />
      <button
        type="button"
        className="pd-partner-cover__expand"
        aria-label={`${inDialog ? "Close expanded cover" : expanded ? "Exit full screen" : "Expand default cover"} for ${label}`}
        onClick={() => {
          if (inDialog) setDialogOpen(false);
          else if (document.fullscreenElement) void document.exitFullscreen();
          else if (frame.current?.requestFullscreen)
            void frame.current
              .requestFullscreen()
              .catch(() => setDialogOpen(true));
          else setDialogOpen(true);
        }}
      >
        {expanded ? (
          <Minimize2 size={17} aria-hidden="true" />
        ) : (
          <Maximize2 size={17} aria-hidden="true" />
        )}
      </button>
    </Stack>
  );
  return (
    <>
      {cover()}
      {dialogOpen && (
        <Dialog
          isOpen
          onOpenChange={setDialogOpen}
          width="80rem"
          maxHeight="95dvh"
          padding={3}
        >
          <DialogHeader
            title={`${label} cover`}
            onOpenChange={setDialogOpen}
          />
          <Stack className="pd pd-partners-v15" width="100%">
            {cover(true)}
          </Stack>
        </Dialog>
      )}
    </>
  );
}

/** Partner name, initials, industry and an industry illustration. */
export function PartnerFallbackCover({ partner }: { partner: Partner }) {
  const kind = partnerCoverKind(partner);
  return (
    <FallbackCover
      label={partner.name}
      palette={kind}
      art={partnerArtwork[kind]}
      initials={partner.initials}
      name={partner.name}
      detail={partner.industry}
    />
  );
}

/** Opportunity title, organizer, format and timing, with a format illustration. */
export function OpportunityFallbackCover({
  post,
  poster,
}: {
  post: Opportunity;
  poster: Partner;
}) {
  const theme = opportunityCoverTheme(post);
  return (
    <FallbackCover
      label={post.title}
      palette={theme.palette}
      art={opportunityArtwork[theme.art]}
      initials={poster.initials}
      eyebrow={poster.name}
      name={post.title}
      detail={[post.format, post.timing].filter(Boolean).join(" · ")}
    />
  );
}
