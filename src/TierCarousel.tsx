import { useLayoutEffect, useRef } from "react";
import * as stylex from "@stylexjs/stylex";
import { HStack, VStack } from "@astryxdesign/core/Layout";
import { Heading, Text } from "@astryxdesign/core/Text";
import { IconButton } from "@astryxdesign/core/IconButton";
import { CheckCircle2, ChevronLeft, ChevronRight } from "lucide-react";
import { s } from "./styles";

export const tiers = ["Free", "Pro", "Team"] as const;
export type Tier = (typeof tiers)[number];
const titles = [
  "Start a connection.",
  "Grow your partnerships.",
  "Build together.",
];
const positions = [
  "translate(0%, 0%) scale(1)",
  "translate(8%, 0%) scale(.92)",
  "translate(-8%, 0%) scale(.92)",
];
const ease = "cubic-bezier(.22,.72,.18,1)";

export function TierCarousel({
  tier,
  onChange,
}: {
  tier: Tier;
  onChange: (tier: Tier) => void;
}) {
  const active = tiers.indexOf(tier);
  const previous = useRef(active);
  const cards = useRef<Array<HTMLElement | null>>([]);
  const move = (step: number) =>
    onChange(tiers[(active + step + tiers.length) % tiers.length]);

  useLayoutEffect(() => {
    const outgoing = previous.current;
    previous.current = active;
    const reducedMotion = matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const direction =
      (active - outgoing + tiers.length) % tiers.length === 1 ? 1 : -1;

    cards.current.forEach((card, index) => {
      if (!card) return;
      const current = getComputedStyle(card);
      const start = { transform: current.transform, zIndex: current.zIndex };
      card.getAnimations().forEach((animation) => animation.cancel());
      const slot = (index - active + tiers.length) % tiers.length;
      const end = {
        transform: positions[slot],
        zIndex: String(slot === 0 ? 3 : 1),
      };
      Object.assign(card.style, end);

      if (outgoing === active || reducedMotion || !card.animate) return;
      const frames =
        index === outgoing
          ? [
              { ...start, easing: "cubic-bezier(.3,0,.35,1)" },
              {
                transform: `translate(${-direction * 25}%, -13%) scale(.965)`,
                zIndex: "4",
                offset: 0.37,
                easing: ease,
              },
              {
                transform: `translate(${-direction * 18}%, -9%) scale(.94)`,
                zIndex: "1",
                offset: 0.55,
                easing: ease,
              },
              end,
            ]
          : [start, end];
      card.animate(frames, {
        duration: 560,
        easing: index === outgoing ? "linear" : ease,
      });
    });
  }, [active]);

  return (
    <section
      {...stylex.props(s.tierCarousel)}
      aria-label="Membership cards"
      onKeyDown={(event: React.KeyboardEvent) => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        move(event.key === "ArrowLeft" ? -1 : 1);
      }}
    >
      <VStack xstyle={s.tierStage}>
        {tiers.map((name, index) => (
          <VStack
            key={name}
            ref={(element) => {
              cards.current[index] = element;
            }}
            xstyle={s.tierCard}
            gap={5}
            padding={6}
            aria-hidden={index !== active}
          >
            <Text color="accent" weight="semibold">
              {name}
            </Text>
            <Heading level={2}>{titles[index]}</Heading>
            <Text color="secondary">Illustrative membership preview</Text>
            {[
              "Partner discovery",
              "Collaboration requests",
              "Messages and documents",
            ].map((item) => (
              <HStack gap={2} key={item} vAlign="center">
                <CheckCircle2 size={18} aria-hidden="true" />
                <Text>{item}</Text>
              </HStack>
            ))}
            <Text color="secondary" size="sm">
              Plan benefits and pricing are not yet specified.
            </Text>
          </VStack>
        ))}
      </VStack>
      <HStack gap={2} justify="center" vAlign="center">
        <IconButton
          label="Previous tier"
          icon={<ChevronLeft size={18} />}
          variant="ghost"
          onClick={() => move(-1)}
        />
        {tiers.map((name) => (
          <button
            key={name}
            type="button"
            aria-label={`Show ${name} tier`}
            aria-pressed={name === tier}
            {...stylex.props(s.tierDotButton)}
            onClick={() => onChange(name)}
          >
            <i
              aria-hidden="true"
              {...stylex.props(s.tierDot, name === tier && s.tierDotActive)}
            />
          </button>
        ))}
        <IconButton
          label="Next tier"
          icon={<ChevronRight size={18} />}
          variant="ghost"
          onClick={() => move(1)}
        />
      </HStack>
    </section>
  );
}
