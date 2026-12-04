import { Button } from "@astryxdesign/core/Button";
import { HStack } from "@astryxdesign/core/HStack";
import { Handshake, MessageCircle } from "lucide-react";

/** Shared informal and formal actions for Discover cards and detail footers. */
export function DiscoveryActions({
  recipient,
  onContact,
  onCollaborate,
}: {
  recipient: string;
  onContact: () => void;
  onCollaborate: () => void;
}) {
  return (
    <HStack className="discovery-actions" gap={2} wrap="wrap" justify="end">
      <Button
        label="Contact"
        size="lg"
        aria-label={`Contact ${recipient}`}
        variant="secondary"
        style={{
          color: "var(--color-text-accent)",
          backgroundColor: "var(--color-background-surface)",
          boxShadow:
            "inset 0 0 0 0.0625rem color-mix(in srgb, var(--color-text-accent) 45%, var(--color-background-surface))",
        }}
        icon={<MessageCircle size={17} aria-hidden="true" />}
        onClick={(event) => {
          event.stopPropagation();
          onContact();
        }}
      />
      <Button
        label="Collaborate…"
        size="lg"
        aria-label={`Collaborate with ${recipient}…`}
        variant="primary"
        icon={<Handshake size={17} aria-hidden="true" />}
        onClick={(event) => {
          event.stopPropagation();
          onCollaborate();
        }}
      />
    </HStack>
  );
}
