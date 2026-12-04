import { useEffect, useRef, useState } from "react";
import { Stack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import { Dialog, DialogHeader } from "@astryxdesign/core/Dialog";
import {
  Cloud,
  CodeXml,
  GraduationCap,
  Leaf,
  Maximize2,
  Megaphone,
  Minimize2,
  Shapes,
  Utensils,
} from "lucide-react";
import type { Partner } from "./data";
import { partnerCoverKind } from "./partnerDiscoveryLogic";

const artwork = {
  cloud: Cloud,
  code: CodeXml,
  food: Utensils,
  media: Megaphone,
  nature: Leaf,
  education: GraduationCap,
  neutral: Shapes,
};

/** A factual, data-driven cover, used only when no promotional media exists. */
export function PartnerFallbackCover({ partner }: { partner: Partner }) {
  const frame = useRef<HTMLElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const kind = partnerCoverKind(partner);
  const Illustration = artwork[kind];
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
      data-cover-kind={kind}
      role="group"
      aria-label={`Default cover for ${partner.name}`}
    >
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
      <Stack gap={2} className="pd-partner-cover__copy">
        <Stack
          as="span"
          className="pd-partner-cover__logo"
          align="center"
          justify="center"
          aria-hidden="true"
        >
          {partner.initials}
        </Stack>
        <Text as="p" color="inherit" className="pd-partner-cover__name">
          {partner.name}
        </Text>
        <Text as="p" color="inherit" className="pd-partner-cover__industry">
          {partner.industry}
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
        aria-label={`${inDialog ? "Close expanded cover" : expanded ? "Exit full screen" : "Expand default cover"} for ${partner.name}`}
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
            title={`${partner.name} cover`}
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
