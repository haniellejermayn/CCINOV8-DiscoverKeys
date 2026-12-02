import { useRef, useState } from "react";
import {
  ArrowUpRight,
  CalendarDays,
  ChevronRight,
  Plus,
  Search,
  UsersRound,
} from "lucide-react";
import { Button } from "@astryxdesign/core/Button";
import { HStack, VStack } from "@astryxdesign/core/Layout";
import { Selector } from "@astryxdesign/core/Selector";
import { Heading, Text } from "@astryxdesign/core/Text";
import { TextArea } from "@astryxdesign/core/TextArea";
import { TextInput } from "@astryxdesign/core/TextInput";
import { byId, partnershipFormats, type Opportunity } from "./data";
import { s } from "./styles";

export function OpportunityBoard({
  posts,
  ownId,
  selectedId,
  onSelect,
  onPost,
  onProfile,
  onRequest,
}: {
  posts: Opportunity[];
  ownId: string;
  selectedId: string | null;
  onSelect: (id: string) => void;
  onPost: () => void;
  onProfile: (id: string) => void;
  onRequest: (post: Opportunity) => void;
}) {
  const [query, setQuery] = useState("");
  const [publisher, setPublisher] = useState("All posts");
  const [format, setFormat] = useState("Any format");
  const detail = useRef<HTMLElement>(null);
  const search = query.trim().toLowerCase();
  const results = posts.filter((post) => {
    const partner = byId(post.partnerId);
    return (
      (publisher === "All posts" ||
        (publisher === "My posts" && ownId === partner.id) ||
        (publisher === "Student organizations" &&
          partner.type === "Student organization") ||
        (publisher === "Companies" && partner.type === "Company")) &&
      (format === "Any format" || post.format === format) &&
      [
        post.title,
        post.audience,
        post.description,
        partner.industry,
        partner.name,
      ].some((value) => value.toLowerCase().includes(search))
    );
  });
  const selected = results.find((post) => post.id === selectedId) ?? results[0];
  const host = selected && byId(selected.partnerId);

  return (
    <VStack gap={4}>
      <HStack
        gap={3}
        wrap="wrap"
        vAlign="center"
        className="workspace-panel pitch-toolbar"
      >
        <VStack className="pitch-toolbar__search">
          <TextInput
            label="Search opportunities"
            isLabelHidden
            type="search"
            value={query}
            onChange={setQuery}
            placeholder="Search initiatives, partners or campus…"
            startIcon={<Search size={19} />}
            hasClear
          />
        </VStack>
        <Selector
          label="Posted by"
          isLabelHidden
          value={publisher}
          onChange={setPublisher}
          options={[
            "All posts",
            "Student organizations",
            "Companies",
            "My posts",
          ]}
          variant="secondary"
        />
        <Selector
          label="Opportunity format"
          isLabelHidden
          value={format}
          onChange={setFormat}
          options={["Any format", ...partnershipFormats]}
          variant="secondary"
        />
        <Button
          label="Post opportunity"
          icon={<Plus size={17} />}
          variant="primary"
          onClick={onPost}
        />
      </HStack>
      <VStack xstyle={s.pitchSplit}>
        <VStack
          as="section"
          className="workspace-panel pitch-list-panel"
          aria-labelledby="pitch-opportunities"
        >
          <HStack
            as="header"
            className="pitch-panel-heading"
            vAlign="center"
            justify="between"
            gap={3}
          >
            <Heading level={2} id="pitch-opportunities">
              Open opportunities
            </Heading>
            <output aria-live="polite">
              <Text color="secondary" size="sm">
                {results.length} {results.length === 1 ? "post" : "posts"}
              </Text>
            </output>
          </HStack>
          {results.length ? (
            <VStack as="ul" className="pitch-records">
              {results.map((post) => {
                const partner = byId(post.partnerId);
                return (
                  <li key={post.id}>
                    <button
                      type="button"
                      className="pitch-record-button"
                      aria-pressed={selected?.id === post.id}
                      onClick={() => {
                        onSelect(post.id);
                        if (
                          window.matchMedia("(max-width: 65.99rem)").matches
                        ) {
                          detail.current?.focus();
                        }
                      }}
                    >
                      <Text as="span" weight="bold">
                        {post.title}
                      </Text>
                      <Text size="sm" color="secondary">
                        {partner.name} · {partner.type}
                      </Text>
                      <Text size="sm" color="accent">
                        {post.format} · {post.timing}
                      </Text>
                      <ChevronRight size={17} aria-hidden="true" />
                    </button>
                  </li>
                );
              })}
            </VStack>
          ) : (
            <VStack gap={2} padding={4}>
              <Heading level={3}>No opportunities match</Heading>
              <Text color="secondary">
                Try a broader search or reset the filters.
              </Text>
              <HStack>
                <Button
                  label="Clear opportunity filters"
                  onClick={() => {
                    setQuery("");
                    setPublisher("All posts");
                    setFormat("Any format");
                  }}
                />
              </HStack>
            </VStack>
          )}
        </VStack>
        {selected && host && (
          <VStack
            as="section"
            ref={detail}
            tabIndex={-1}
            className="workspace-panel pitch-opportunity-detail"
            aria-label="Opportunity details"
            gap={4}
          >
            <header>
              <Heading level={2}>{selected.title}</Heading>
              <Text color="secondary">
                {host.name} · {host.type}
              </Text>
            </header>
            <HStack
              wrap="wrap"
              gap={3}
              className="pitch-opportunity-detail__facts"
            >
              <HStack gap={2} vAlign="center">
                <CalendarDays size={17} aria-hidden="true" />
                <Text size="sm">{selected.timing}</Text>
              </HStack>
              <HStack gap={2} vAlign="center">
                <UsersRound size={17} aria-hidden="true" />
                <Text size="sm">{selected.audience}</Text>
              </HStack>
            </HStack>
            <VStack gap={2}>
              <Heading level={3}>Partnership brief</Heading>
              <Text color="secondary">{selected.description}</Text>
            </VStack>
            <HStack gap={2} wrap="wrap" as="footer">
              <Button
                label="View partner profile"
                icon={<ArrowUpRight size={16} aria-hidden="true" />}
                onClick={() => onProfile(host.id)}
              />
              {host.id === ownId ? (
                <Text color="secondary" size="sm">
                  Posted by your demo workspace
                </Text>
              ) : (
                <Button
                  label="Start a collaboration"
                  variant="primary"
                  onClick={() => onRequest(selected)}
                />
              )}
            </HStack>
          </VStack>
        )}
      </VStack>
    </VStack>
  );
}

export function OpportunityForm({
  onSave,
  onClose,
}: {
  onSave: (post: Omit<Opportunity, "id" | "partnerId">) => void;
  onClose: () => void;
}) {
  const [title, setTitle] = useState("");
  const [format, setFormat] = useState<string>("Workshops");
  const [timing, setTiming] = useState("");
  const [audience, setAudience] = useState("");
  const [description, setDescription] = useState("");
  const [attempted, setAttempted] = useState(false);

  return (
    <VStack
      as="form"
      className="workspace-dialog__body"
      gap={4}
      onSubmit={(event) => {
        event.preventDefault();
        setAttempted(true);
        if (
          [title, timing, audience, description].some((value) => !value.trim())
        )
          return;
        onSave({
          title: title.trim(),
          format,
          timing: timing.trim(),
          audience: audience.trim(),
          description: description.trim(),
        });
      }}
    >
      <TextInput
        label="Opportunity title"
        isRequired
        value={title}
        onChange={setTitle}
        placeholder="e.g. Student Design Sprint"
      />
      <Selector
        label="Partnership format"
        options={[...partnershipFormats]}
        value={format}
        onChange={setFormat}
      />
      <TextInput
        label="Timing"
        isRequired
        value={timing}
        onChange={setTiming}
        placeholder="e.g. March 2027"
      />
      <TextInput
        label="Audience or campus"
        isRequired
        value={audience}
        onChange={setAudience}
        placeholder="e.g. 60 students at AUD"
      />
      <TextArea
        label="Partnership brief"
        isRequired
        value={description}
        rows={3}
        onChange={setDescription}
        placeholder="What are you offering or looking for?"
      />
      {attempted && (
        <Text role="alert" color="secondary">
          Complete each field to publish this opportunity.
        </Text>
      )}
      <Text size="sm" color="secondary">
        Posts are visible to both demo personas in this browser.
      </Text>
      <HStack
        gap={2}
        wrap="wrap"
        justify="end"
        className="workspace-dialog__actions"
      >
        <Button label="Cancel" variant="ghost" onClick={onClose} />
        <Button type="submit" label="Publish demo post" variant="primary" />
      </HStack>
    </VStack>
  );
}
