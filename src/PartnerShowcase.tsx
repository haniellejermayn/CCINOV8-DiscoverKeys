import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import {
  BadgeCheck,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Handshake,
  Maximize2,
  Pause,
  Play,
  Star,
  Volume2,
  VolumeX,
} from "lucide-react";
import type { Partner } from "./data";
import {
  coverTone,
  mediaFor,
  thumbnailFor,
  type PartnerMedia,
} from "./partnerDiscoveryLogic";

function Verified({ size = 16 }: { size?: number }) {
  return (
    <span className="pd-verified" title="Verified partner">
      <BadgeCheck size={size} role="img" aria-label="Verified partner" />
    </span>
  );
}

function Rating({ partner, compact }: { partner: Partner; compact?: boolean }) {
  if (!partner.reviews)
    return <span className="pd-rating pd-rating--none">No reviews yet</span>;
  return (
    <span
      className="pd-rating"
      aria-label={`${partner.rating} out of 5 from ${partner.reviews} ${partner.reviews === 1 ? "review" : "reviews"}`}
    >
      <Star size={15} className="pd-star" aria-hidden="true" />
      <strong>{partner.rating.toFixed(1)}</strong>
      {compact ? (
        <small aria-hidden="true">{partner.reviews} reviews</small>
      ) : (
        <span aria-hidden="true">({partner.reviews} reviews)</span>
      )}
    </span>
  );
}

export function SaveButton({
  partner,
  saved,
  onToggle,
  className = "",
  iconOnly = false,
}: {
  partner: Partner;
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
      aria-label={`${saved ? "Unsave" : "Save"} ${partner.name}`}
      title={saved ? "Remove from saved partners" : "Save partner"}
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

function MediaCarousel({ partner, media }: { partner: Partner; media: PartnerMedia[] }) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const frame = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const touchStart = useRef<number | null>(null);
  const item = media[Math.min(index, media.length - 1)];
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
  }, [index]);

  const go = (step: number) => {
    video.current?.pause();
    setPlaying(false);
    setIndex((current) => (current + step + media.length) % media.length);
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

  return (
    <div
      ref={frame}
      className="pd-media"
      tabIndex={0}
      role="region"
      aria-roledescription="carousel"
      aria-label={`Media from ${partner.name}, ${index + 1} of ${media.length}`}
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
          aria-label={item.alt ?? `Video from ${partner.name}`}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onClick={togglePlay}
        />
      ) : (
        <img
          key={item.src}
          src={item.src}
          alt={item.alt ?? `${partner.name} promotional media ${index + 1}`}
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
                  key={entry.src + dot}
                  type="button"
                  className={dot === index ? "is-current" : ""}
                  aria-label={`Show media ${dot + 1} of ${media.length}`}
                  aria-current={dot === index ? "true" : undefined}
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

export function FeedCard({
  partner,
  saved,
  onToggleSave,
  onOpen,
  onCollaborate,
  mediaFit,
}: {
  partner: Partner;
  saved: boolean;
  onToggleSave: () => void;
  onOpen: () => void;
  onCollaborate: () => void;
  mediaFit?: string;
}) {
  const titleId = useId();
  const media = mediaFor(partner);
  return (
    <article className="pd-feedcard" aria-labelledby={titleId}>
      <header className="pd-feedcard__head">
        <span className="pd-avatar" aria-hidden="true">
          {partner.initials}
        </span>
        <div className="pd-feedcard__identity">
          <h3 id={titleId} className="pd-feedcard__name">
            <button type="button" className="pd-namebtn" onClick={onOpen}>
              {partner.name}
            </button>
            {partner.verified && <Verified />}
          </h3>
          <p className="pd-industry">{partner.industry}</p>
        </div>
        <Rating partner={partner} />
      </header>
      <p className="pd-feedcard__desc">{partner.description}</p>
      {media.length > 0 && (
        <div
          className="pd-feedcard__media"
          style={mediaFit ? ({ "--pd-media-fit": mediaFit } as CSSProperties) : undefined}
        >
          <MediaCarousel partner={partner} media={media} />
        </div>
      )}
      <footer className="pd-feedcard__foot">
        {partner.formats.length > 0 && (
          <div className="pd-feedcard__interests">
            <p className="pd-taglabel">Partnership interests</p>
            <ul className="pd-tags" role="list">
              {partner.formats.map((format) => (
                <li key={format} className="pd-tag">
                  {format}
                </li>
              ))}
            </ul>
          </div>
        )}
        <div className="pd-feedcard__actions">
          <SaveButton partner={partner} saved={saved} onToggle={onToggleSave} />
          <button
            type="button"
            className="pd-btn pd-btn--primary pd-collab"
            onClick={onCollaborate}
          >
            <Handshake size={17} aria-hidden="true" />
            Collaborate
          </button>
        </div>
      </footer>
    </article>
  );
}

export function CompactCard({
  partner,
  saved,
  onToggleSave,
  onOpen,
  sponsored = false,
  variant = "grid",
}: {
  partner: Partner;
  saved: boolean;
  onToggleSave: () => void;
  onOpen: () => void;
  sponsored?: boolean;
  variant?: "grid" | "wide" | "rail";
}) {
  const thumbnail = thumbnailFor(partner);
  return (
    <article
      className={`pd-compact pd-compact--${variant}${sponsored ? " pd-compact--sponsored" : ""}`}
    >
      {thumbnail ? (
        <img className="pd-compact__cover" src={thumbnail} alt="" />
      ) : (
        <span
          className={`pd-compact__cover pd-cover pd-cover--tone-${coverTone(partner)}`}
          aria-hidden="true"
        >
          <span className="pd-cover__mark">{partner.initials}</span>
        </span>
      )}
      <button
        type="button"
        className="pd-compact__open"
        aria-label={[
          `View ${partner.name}`,
          sponsored && "sponsored",
          partner.industry,
          partner.verified && "verified",
          partner.reviews
            ? `rated ${partner.rating.toFixed(1)} from ${partner.reviews} reviews`
            : "no reviews yet",
        ]
          .filter(Boolean)
          .join(", ")}
        onClick={onOpen}
      />
      {sponsored && (
        <span className="pd-sponsor-label" aria-hidden="true">
          Sponsored
        </span>
      )}
      <SaveButton
        partner={partner}
        saved={saved}
        onToggle={onToggleSave}
        className="pd-compact__save"
        iconOnly={variant === "rail"}
      />
      <div className="pd-compact__info" aria-hidden="true">
        <span className="pd-avatar pd-compact__avatar">{partner.initials}</span>
        <span className="pd-compact__identity">
          <span className="pd-compact__name">
            {partner.name}
            {partner.verified && <Verified size={13} />}
          </span>
          <span className="pd-compact__industry">{partner.industry}</span>
        </span>
        <span className="pd-compact__rating">
          <Rating partner={partner} compact />
        </span>
      </div>
    </article>
  );
}
