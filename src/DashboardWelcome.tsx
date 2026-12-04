import { HStack, VStack } from "@astryxdesign/core/Layout";
import { Heading, Text } from "@astryxdesign/core/Text";
import { Avatar } from "@astryxdesign/core/Avatar";
import {
  ArrowRight,
  Building2,
  ChartNoAxesCombined,
  UsersRound,
} from "lucide-react";
import type { DemoState } from "./data";
import { dashboardUpgrade } from "./dashboardMembership";

export function DashboardWelcome({
  data,
  roleLabel,
  isStudent = false,
}: {
  data: DemoState;
  roleLabel: string;
  /** Paid plans stay visible to students, labelled as company offerings (PRO-02). */
  isStudent?: boolean;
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
      <HStack gap={3} vAlign="stretch" className="dk-welcome__greeting">
        <Avatar
          className="dk-welcome__avatar"
          name={data.profile.name}
          size="lg"
          shape="circle"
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

      {promotedTier && (
        <a
          href="#Membership"
          className="dk-upgrade"
          data-tier={promotedTier}
          aria-labelledby="dashboard-upgrade-title"
        >
          <HStack
            className="dk-upgrade__visual"
            vAlign="center"
            justify="center"
            aria-hidden="true"
          >
            {promotedTier === "Pro" ? <ChartNoAxesCombined /> : <UsersRound />}
          </HStack>
          <VStack className="dk-upgrade__copy" gap={1}>
            <Heading
              level={2}
              color="inherit"
              id="dashboard-upgrade-title"
              className="dk-upgrade__title"
            >
              {promotedTier === "Pro"
                ? "Smarter partner matching & analytics"
                : "Shared inbox & team tools"}
            </Heading>
            <Text as="p" color="inherit" className="dk-upgrade__description">
              {promotedTier === "Pro"
                ? "Coming to Pro"
                : "Coming to Team"}
              {isStudent && (
                <span className="dk-upgrade__audience">
                  <Building2 size={12} aria-hidden="true" />
                  For companies
                </span>
              )}
            </Text>
          </VStack>
          <ArrowRight
            className="dk-upgrade__arrow"
            size={20}
            aria-hidden="true"
          />
        </a>
      )}
    </HStack>
  );
}
