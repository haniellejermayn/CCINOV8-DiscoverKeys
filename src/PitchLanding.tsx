import { ArrowRight, Building2, GraduationCap } from "lucide-react";
import { Button } from "@astryxdesign/core/Button";
import {
  HStack,
  Layout,
  LayoutContent,
  VStack,
} from "@astryxdesign/core/Layout";
import { Heading, Text } from "@astryxdesign/core/Text";
import { personas, type Persona } from "./data";
import logo from "./discoverkeys-logo.svg";
import hero from "./partnership-hero.webp";
import { s } from "./styles";

export function PersonaOptions({
  active,
  onSelect,
}: {
  active?: Persona;
  onSelect: (persona: Persona) => void;
}) {
  return (
    <VStack as="ul" className="pitch-personas" aria-label="Demo workspaces">
      {(["student", "company"] as const).map((persona) => {
        const { name, organization, label } = personas[persona];
        const Icon = persona === "student" ? GraduationCap : Building2;
        return (
          <HStack as="li" key={persona} gap={3} vAlign="center" wrap="wrap">
            <VStack
              className="pitch-icon"
              hAlign="center"
              vAlign="center"
              aria-hidden="true"
            >
              <Icon size={22} />
            </VStack>
            <VStack className="pitch-personas__name" gap={0.5}>
              <Text weight="bold">{label}</Text>
              <Text color="secondary" size="sm">
                {name} · {organization}
              </Text>
            </VStack>
            <Button
              label={
                active === persona ? `Continue as ${name}` : `Enter as ${name}`
              }
              variant={active === persona ? "secondary" : "primary"}
              size="sm"
              onClick={() => onSelect(persona)}
            />
          </HStack>
        );
      })}
    </VStack>
  );
}

export function PitchLanding({
  onStart,
  onLogin,
  onSignup,
}: {
  onStart: () => void;
  onLogin: () => void;
  onSignup: () => void;
}) {
  return (
    <Layout height="fill" padding={0}>
      <LayoutContent role="main" padding={0}>
        <VStack className="pitch-landing" gap={8}>
          <HStack
            as="header"
            className="pitch-landing__header"
            vAlign="center"
            justify="between"
            gap={2}
            wrap="wrap"
          >
            <img src={logo} alt="DiscoverKeys" width={724} height={106} />
            <HStack as="nav" aria-label="Account" gap={2}>
              <Button label="Log in" variant="ghost" onClick={onLogin} />
              <Button label="Sign up" variant="secondary" onClick={onSignup} />
            </HStack>
          </HStack>
          <VStack
            as="section"
            className="pitch-landing__hero"
            aria-labelledby="pitch-heading"
            xstyle={s.pitchHero}
          >
            <VStack className="pitch-landing__copy" gap={5}>
              <Heading
                level={1}
                id="pitch-heading"
                className="pitch-landing__heading"
              >
                Unlock partnerships. <strong>Discover possibilities.</strong>
              </Heading>
              <Text as="p" color="secondary">
                Student organizations find sponsors and industry mentors.
                Companies find campus communities to build with.
              </Text>
              <VStack gap={2} hAlign="start">
                <Button
                  label="Get Started"
                  size="lg"
                  variant="primary"
                  onClick={onStart}
                  endContent={<ArrowRight size={19} aria-hidden="true" />}
                />
                <Text size="sm" color="secondary">
                  Explore as a student organization or company. No account
                  needed.
                </Text>
              </VStack>
            </VStack>
            <VStack as="figure" className="pitch-landing__media">
              <img
                className="pitch-landing__photo"
                src={hero}
                alt="A group putting their hands together over a shared table"
                width={1469}
                height={980}
              />
            </VStack>
          </VStack>
        </VStack>
      </LayoutContent>
    </Layout>
  );
}
