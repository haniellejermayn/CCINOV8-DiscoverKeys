// Shared Discover card foundation. Partners and Opportunities supply their own
// content through these frames, so card styling, saving, media handling and
// the carousel are defined once.
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import {
  Bookmark,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Pause,
  Play,
  UsersRound,
  Volume2,
  VolumeX,
} from "lucide-react";
import type { MediaItem } from "./data";
import { coverToneFor } from "./discoverLogic";

/** Quiet content-type label used when partners and opportunities mix. */
export function KindTag({
  kind,
  iconOnly = false,
}: {
  kind: "partner" | "opportunity";
  iconOnly?: boolean;
}) {
  const Icon = kind === "partner" ? UsersRound : Briefcase;
  const text = kind === "partner" ? "Partner" : "Opportunity";
  return (
    <span className={`pd-kind pd-kind--${kind}`} title={iconOnly ? text : undefined}>
      <Icon size={13} aria-hidden="true" />
      {iconOnly ? <span className="pd-visually-hidden">{text}</span> : text}
    </span>
  );
}

export function SaveButton({
  name,
  noun,
  saved,
  onToggle,
  className = "",
  iconOnly = false,
}: {
  /** What is being saved, for the accessible label ("Save Apex Cloud"). */
  name: string;
  /** Nouns for the tooltip, e.g. ["partner", "partners"]. */
  noun: readonly [one: string, many: string];
  saved: boolean;
  onToggle: () => void;
  className?: string;
  iconOnly?: boolean;
}) {
  return (
    <button
      type="button"
      className={`pd-btn pd-save ${saved ? "is-saved" : ""} ${className}`}
      aria-pressed={saved}
      aria-label={`${saved ? "Unsave" : "Save"} ${name}`}
      title={saved ? `Remove from saved ${noun[1]}` : `Save ${noun[0]}`}
      onClick={(event) => {
        event.stopPropagation();
        onToggle();
      }}
    >
      <Bookmark
        size={17}
        fill={saved ? "currentColor" : "none"}
        aria-hidden="true"
      />
      {!iconOnly && <span aria-hidden="true">{saved ? "Saved" : "Save"}</span>}
    </button>
  );
}

export function MediaCarousel({
  label,
  media,
}: {
  /** Whose media this is, e.g. a partner name or opportunity title. */
  label: string;
  media: readonly MediaItem[];
}) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const frame = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const touchStart = useRef<number | null>(null);
  const current = Math.min(index, media.length - 1);
  const item = media[current];
  const many = media.length > 1;

  // Pause a video once it scrolls mostly out of view.
  useEffect(() => {
    const el = video.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) el.pause();
      },
      { threshold: 0.3 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [current]);

  const go = (step: number) => {
    video.current?.pause();
    setPlaying(false);
    setIndex((value) => (value + step + media.length) % media.length);
  };

  const togglePlay = () => {
    const el = video.current;
    if (!el) return;
    if (el.paused) {
      // Only one showcase video plays at a time.
      document
        .querySelectorAll<HTMLVideoElement>(".pd video")
        .forEach((other) => other !== el && other.pause());
      el.play().catch(() => setPlaying(false));
    } else el.pause();
  };

  if (!item) return null;

  return (
    <div
      ref={frame}
      className="pd-media"
      tabIndex={0}
      role="region"
      aria-roledescription="carousel"
      aria-label={`Media from ${label}, ${current + 1} of ${media.length}`}
      onKeyDown={(event) => {
        if (!many || event.target !== event.currentTarget) return;
        if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
          event.preventDefault();
          go(event.key === "ArrowRight" ? 1 : -1);
        }
      }}
      onTouchStart={(event) => {
        touchStart.current = event.changedTouches[0].clientX;
      }}
      onTouchEnd={(event) => {
        if (touchStart.current === null || !many) return;
        const distance = event.changedTouches[0].clientX - touchStart.current;
        touchStart.current = null;
        if (Math.abs(distance) > 45) go(distance < 0 ? 1 : -1);
      }}
    >
      {item.type === "video" ? (
        <video
          key={item.src}
          ref={video}
          src={item.src}
          poster={item.poster}
          muted={muted}
          playsInline
          loop
          preload="metadata"
          aria-label={item.alt ?? `Video from ${label}`}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onClick={togglePlay}
        />
      ) : (
        <img
          key={item.src}
          src={item.src}
          alt={item.alt ?? `${label} promotional media ${current + 1}`}
        />
      )}
      <div className="pd-media__controls">
        {many && (
          <>
            <button
              type="button"
              className="pd-media__arrow pd-media__arrow--prev"
              aria-label="Previous media"
              onClick={() => go(-1)}
            >
              <ChevronLeft size={20} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="pd-media__arrow pd-media__arrow--next"
              aria-label="Next media"
              onClick={() => go(1)}
            >
              <ChevronRight size={20} aria-hidden="true" />
            </button>
            <div className="pd-media__dots">
              {media.map((entry, dot) => (
                <button
                  key={entry.src.slice(-40) + dot}
                  type="button"
                  className={dot === current ? "is-current" : ""}
                  aria-label={`Show media ${dot + 1} of ${media.length}`}
                  aria-current={dot === current ? "true" : undefined}
                  onClick={() => {
                    video.current?.pause();
                    setIndex(dot);
                  }}
                />
              ))}
            </div>
          </>
        )}
        <button
          type="button"
          className="pd-media__round pd-media__expand"
          aria-label="View media full screen"
          onClick={() => {
            if (document.fullscreenElement) document.exitFullscreen();
            else frame.current?.requestFullscreen?.().catch(() => undefined);
          }}
        >
          <Maximize2 size={17} aria-hidden="true" />
        </button>
        {item.type === "video" && (
          <>
            <button
              type="button"
              className="pd-media__round pd-media__play"
              aria-label={playing ? "Pause video" : "Play video"}
              onClick={togglePlay}
            >
              {playing ? (
                <Pause size={17} aria-hidden="true" />
              ) : (
                <Play size={17} fill="currentColor" aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              className="pd-media__round pd-media__mute"
              aria-label={muted ? "Unmute video" : "Mute video"}
              onClick={() => setMuted(!muted)}
            >
              {muted ? (
                <VolumeX size={17} aria-hidden="true" />
              ) : (
                <Volume2 size={17} aria-hidden="true" />
              )}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

/**
 * Feed card frame: identity header, lead text, optional media, then a footer
 * with supporting details on the left and actions on the right.
 */
export function DiscoverFeedCard({
  titleId,
  initials,
  kindTag,
  title,
  subtitle,
  aside,
  lead,
  media,
  mediaLabel,
  mediaFit,
  fallbackMedia,
  details,
  actions,
}: {
  titleId: string;
  initials: string;
  /** Content-type label above the title (All view only). */
  kindTag?: ReactNode;
  title: ReactNode;
  subtitle: ReactNode;
  /** Top-right corner of the header (rating, ownership…). */
  aside?: ReactNode;
  lead: ReactNode;
  media: readonly MediaItem[];
  mediaLabel: string;
  mediaFit?: string;
  /** Optional generated cover; uploaded media always takes precedence. */
  fallbackMedia?: ReactNode;
  details?: ReactNode;
  actions: ReactNode;
}) {
  return (
    <article className="pd-feedcard" aria-labelledby={titleId}>
      <header className="pd-feedcard__head">
        <span className="pd-avatar" aria-hidden="true">
          {initials}
        </span>
        <div className="pd-feedcard__identity">
          {kindTag}
          <h3 id={titleId} className="pd-feedcard__name">
            {title}
          </h3>
          <p className="pd-industry">{subtitle}</p>
        </div>
        {aside}
      </header>
      <p className="pd-feedcard__desc">{lead}</p>
      {(media.length > 0 || fallbackMedia) && (
        <div
          className="pd-feedcard__media"
          style={
            mediaFit
              ? ({ "--pd-media-fit": mediaFit } as CSSProperties)
              : undefined
          }
        >
          {media.length > 0 ? (
            <MediaCarousel label={mediaLabel} media={media} />
          ) : (
            fallbackMedia
          )}
        </div>
      )}
      <footer className="pd-feedcard__foot">
        {details}
        <div className="pd-feedcard__actions">{actions}</div>
      </footer>
    </article>
  );
}

export type CompactVariant = "grid" | "wide" | "rail";

/**
 * Compact card frame: a cover (thumbnail, or a branded tone with the
 * initials), a full-card open button, an optional corner label, the save
 * control, and an identity row over the bottom of the cover.
 */
export function DiscoverCompactCard({
  toneKey,
  variant = "grid",
  thumbnail,
  initials,
  excerpt,
  kindTag,
  label,
  sponsored = false,
  openLabel,
  onOpen,
  save,
  name,
  sub,
  trailing,
  coverKind,
  artwork,
}: {
  /** Stable id for the fallback cover tone. */
  toneKey: string;
  variant?: CompactVariant;
  thumbnail?: string;
  initials: string;
  /** Short text shown on a cover without media, when the card has room. */
  excerpt?: string;
  /** Content-type label in the top-left corner (All view only). */
  kindTag?: ReactNode;
  /** Corner label, e.g. "Sponsored" or "Your post". */
  label?: string;
  sponsored?: boolean;
  openLabel: string;
  onOpen: () => void;
  save?: ReactNode;
  name: ReactNode;
  sub: ReactNode;
  trailing?: ReactNode;
  /** Industry palette hook for Partners rails only. */
  coverKind?: string;
  /** The Feed cover's artwork (CoverArtwork), shown when there is no thumbnail. */
  artwork?: ReactNode;
}) {
  const artCover = !thumbnail && artwork;
  return (
    <article
      data-cover-kind={coverKind}
      className={`pd-compact pd-compact--${variant}${sponsored ? " pd-compact--sponsored" : ""}${artCover ? " pd-compact--art" : ""}`}
    >
      {thumbnail ? (
        <img className="pd-compact__cover" src={thumbnail} alt="" />
      ) : artCover ? (
        <span
          className={`pd-compact__cover pd-compact__art${excerpt ? " pd-cover--excerpt" : ""}`}
          aria-hidden="true"
        >
          {artwork}
          {excerpt && <span className="pd-cover__excerpt">{excerpt}</span>}
        </span>
      ) : (
        <span
          className={`pd-compact__cover pd-cover pd-cover--tone-${coverToneFor(toneKey)}${excerpt ? " pd-cover--excerpt" : ""}`}
          aria-hidden="true"
        >
          <span className="pd-cover__mark">{initials}</span>
          {excerpt && <span className="pd-cover__excerpt">{excerpt}</span>}
        </span>
      )}
      <button
        type="button"
        className="pd-compact__open"
        aria-label={openLabel}
        onClick={onOpen}
      />
      {kindTag ? (
        <span className="pd-compact__corner" aria-hidden="true">
          {kindTag}
          {label && <span className="pd-sponsor-label">{label}</span>}
        </span>
      ) : (
        label && (
          <span className="pd-sponsor-label" aria-hidden="true">
            {label}
          </span>
        )
      )}
      {save}
      <div className="pd-compact__info" aria-hidden="true">
        <span className="pd-avatar pd-compact__avatar">{initials}</span>
        <span className="pd-compact__identity">
          <span className="pd-compact__name">{name}</span>
          <span className="pd-compact__industry">{sub}</span>
        </span>
        {trailing && <span className="pd-compact__trail">{trailing}</span>}
      </div>
    </article>
  );
}
