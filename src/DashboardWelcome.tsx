import { HStack, VStack } from "@astryxdesign/core/Layout";
import { Heading, Text } from "@astryxdesign/core/Text";
import { Avatar } from "@astryxdesign/core/Avatar";
import { Button } from "@astryxdesign/core/Button";
import { ArrowRight, Plus, Sparkles } from "lucide-react";
import type { DemoState } from "./data";
import { dashboardUpgrade } from "./dashboardMembership";

export function DashboardWelcome({
  data,
  roleLabel,
  onDiscover,
}: {
  data: DemoState;
  roleLabel: string;
  onDiscover: () => void;
}) {
  const promotedTier = dashboardUpgrade(data.preferredTier);
  return (
    <HStack
      as="section"
      className="dk-welcome"
      data-upgrade={Boolean(promotedTier)}
      aria-labelledby="dashboard-welcome-title"
      gap={4}
      wrap="wrap"
    >
      <VStack className="dk-welcome__identity" gap={3}>
        <HStack gap={3} vAlign="stretch" className="dk-welcome__greeting">
          <Avatar
            className="dk-welcome__avatar"
            name={data.profile.name}
            size="lg"
            shape="rounded"
          />
          <VStack className="dk-welcome__words" gap={1}>
            <Heading
              level={1}
              id="dashboard-welcome-title"
              className="dk-welcome__title"
            >
              Welcome back, {data.profile.name}
            </Heading>
            <Text as="p" color="secondary" className="dk-welcome__account">
              {data.profile.organization} · {roleLabel}
            </Text>
          </VStack>
        </HStack>
        <Button
          className="dk-welcome__discover"
          label="Discover opportunities"
          variant="primary"
          endContent={<ArrowRight size={17} aria-hidden="true" />}
          onClick={onDiscover}
        />
      </VStack>
      {promotedTier && (
        <HStack
          as="aside"
          className="dk-upgrade"
          data-tier={promotedTier}
          aria-labelledby="dashboard-upgrade-title"
          gap={4}
          vAlign="center"
          wrap="wrap"
        >
          <VStack className="dk-upgrade__copy" gap={2}>
            <HStack gap={2} vAlign="center">
              {/* Matches Membership's marker; there is no exported shared tier icon yet. */}
              <HStack
                className="dk-upgrade__marker"
                gap={0}
                vAlign="center"
                justify="center"
                aria-hidden="true"
              >
                <Plus size={14} />
                {promotedTier === "Team" && <Plus size={14} />}
              </HStack>
              <Heading
                level={2}
                color="inherit"
                id="dashboard-upgrade-title"
                className="dk-upgrade__title"
              >
                Upgrade to {promotedTier}
              </Heading>
            </HStack>
            <Text as="p" color="inherit" className="dk-upgrade__description">
              {promotedTier === "Pro"
                ? "Planned: advanced partner matching and profile & inquiry analytics."
                : "Planned: a shared inbox, collaboration pipeline, and team access controls."}
            </Text>
          </VStack>
          <Button
            className="dk-upgrade__explore"
            label={`Explore ${promotedTier}`}
            href="#Membership"
            endContent={<ArrowRight size={16} aria-hidden="true" />}
          />
          <Sparkles
            className="dk-upgrade__sparkles"
            size={20}
            aria-hidden="true"
          />
        </HStack>
      )}
    </HStack>
  );
}
