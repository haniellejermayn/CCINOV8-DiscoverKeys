import { useLayoutEffect, useRef } from "react";
import { Check, ChevronLeft, ChevronRight } from "lucide-react";
import { membershipPlans, tiers, type Tier } from "./membershipPlans";
import "./membership.css";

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
      className="membership-carousel"
      aria-label="Membership cards"
      onKeyDown={(event) => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        move(event.key === "ArrowLeft" ? -1 : 1);
      }}
    >
      <div className="membership-carousel__stage">
        {tiers.map((name, index) => {
          const plan = membershipPlans[name];
          return (
            <article
              key={name}
              ref={(element) => {
                cards.current[index] = element;
              }}
              className="membership-carousel__card"
              aria-hidden={index !== active}
            >
              <h2>{name}</h2>
              <p className="membership-carousel__price">{plan.price}</p>
              <p>{plan.audience}</p>
              <h3>{plan.includes}</h3>
              <ul role="list">
                {plan.features.map((feature) => (
                  <li key={feature}>
                    <Check size={17} aria-hidden="true" />
                    {feature}
                  </li>
                ))}
              </ul>
            </article>
          );
        })}
      </div>
      <div className="membership-carousel__controls">
        <button
          type="button"
          aria-label="Previous tier"
          onClick={() => move(-1)}
        >
          <ChevronLeft size={18} aria-hidden="true" />
        </button>
        {tiers.map((name) => (
          <button
            key={name}
            type="button"
            aria-label={`Show ${name} tier`}
            aria-pressed={name === tier}
            onClick={() => onChange(name)}
          >
            <span className="membership-carousel__dot" aria-hidden="true" />
          </button>
        ))}
        <button type="button" aria-label="Next tier" onClick={() => move(1)}>
          <ChevronRight size={18} aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
