import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ImagePlus, Trash2 } from "lucide-react";
import { Button } from "@astryxdesign/core/Button";
import { HStack, VStack } from "@astryxdesign/core/Layout";
import { Selector } from "@astryxdesign/core/Selector";
import { Text } from "@astryxdesign/core/Text";
import { TextArea } from "@astryxdesign/core/TextArea";
import { TextInput } from "@astryxdesign/core/TextInput";
import { partnershipFormats, type MediaItem, type Opportunity } from "./data";
import "./opportunityForm.css";

export type OpportunityDraft = Omit<Opportunity, "id" | "partnerId" | "postedAt">;

/** Posts live in this browser's storage, so images are resized before saving. */
export const MEDIA_LIMIT = 5;
const MAX_SOURCE_BYTES = 15 * 1024 * 1024;
const MAX_EDGE = 1280;
const ACCEPTED = ["image/jpeg", "image/png", "image/webp", "image/gif"];

function readImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("unreadable"));
    };
    image.src = url;
  });
}

/** Downscale to MAX_EDGE and re-encode as JPEG so posts stay small. */
async function compressImage(file: File): Promise<string> {
  const image = await readImage(file);
  const scale = Math.min(1, MAX_EDGE / Math.max(image.naturalWidth, image.naturalHeight));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("no canvas");
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.8);
}

export function OpportunityForm({
  initial,
  onSave,
  onClose,
}: {
  /** Present when editing an existing post. */
  initial?: Opportunity;
  onSave: (post: OpportunityDraft) => void;
  onClose: () => void;
}) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [format, setFormat] = useState<string>(initial?.format ?? "Workshops");
  const [timing, setTiming] = useState(initial?.timing ?? "");
  const [audience, setAudience] = useState(initial?.audience ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [media, setMedia] = useState<MediaItem[]>(initial?.media ?? []);
  const [mediaError, setMediaError] = useState("");
  const [busy, setBusy] = useState(false);
  const [attempted, setAttempted] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const formats = partnershipFormats.includes(format as never)
    ? [...partnershipFormats]
    : [format, ...partnershipFormats];

  async function addFiles(files: FileList | null) {
    if (!files?.length) return;
    const room = MEDIA_LIMIT - media.length;
    const chosen = [...files];
    const problems: string[] = [];
    if (chosen.length > room)
      problems.push(`Only ${MEDIA_LIMIT} images can be attached to a post.`);
    const usable = chosen.slice(0, Math.max(0, room)).filter((file) => {
      if (!ACCEPTED.includes(file.type)) {
        problems.push(`${file.name} isn’t a JPEG, PNG, WebP or GIF image.`);
        return false;
      }
      if (file.size > MAX_SOURCE_BYTES) {
        problems.push(`${file.name} is larger than 15 MB.`);
        return false;
      }
      return true;
    });
    setBusy(true);
    const added: MediaItem[] = [];
    for (const file of usable) {
      try {
        added.push({ type: "image", src: await compressImage(file) });
      } catch {
        problems.push(`${file.name} couldn’t be read.`);
      }
    }
    setBusy(false);
    setMedia((current) => [...current, ...added].slice(0, MEDIA_LIMIT));
    setMediaError(problems.join(" "));
  }

  const move = (from: number, to: number) =>
    setMedia((current) => {
      const next = [...current];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return next;
    });

  return (
    <VStack
      as="form"
      className="workspace-dialog__body"
      gap={4}
      onSubmit={(event) => {
        event.preventDefault();
        setAttempted(true);
        if (busy) return;
        if ([title, timing, audience, description].some((value) => !value.trim()))
          return;
        onSave({
          title: title.trim(),
          format,
          timing: timing.trim(),
          audience: audience.trim(),
          description: description.trim(),
          media: media.length ? media : undefined,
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
        options={formats}
        value={format}
        onChange={setFormat}
      />
      <TextInput
        label="Timing"
        isRequired
        value={timing}
        onChange={setTiming}
        placeholder="e.g. March 2027"
        description="Month and year (e.g. March 2027) let people sort and filter by event date."
      />
      <TextInput
        label="Audience or campus"
        isRequired
        value={audience}
        onChange={setAudience}
        placeholder="e.g. 60 students at AUD"
        description="Start with a number to appear in audience-size filters."
      />
      <TextArea
        label="Partnership brief"
        isRequired
        value={description}
        rows={3}
        onChange={setDescription}
        placeholder="What are you offering or looking for?"
      />
      <section className="opp-media" aria-labelledby="opp-media-title">
        <header className="opp-media__head">
          <h3 id="opp-media-title">
            Media <span>(optional)</span>
          </h3>
          <p>
            Posters or event photos. The first image is the cover. Up to {MEDIA_LIMIT}{" "}
            images; they’re resized to save in this browser.
          </p>
        </header>
        {media.length > 0 && (
          <ol className="opp-media__list">
            {media.map((item, index) => (
              <li key={item.src.slice(-48) + index} className="opp-media__item">
                <img src={item.poster ?? item.src} alt={`Attached image ${index + 1}`} />
                {index === 0 && <span className="opp-media__cover">Cover</span>}
                <span className="opp-media__tools">
                  <button
                    type="button"
                    aria-label={`Move image ${index + 1} earlier`}
                    title="Move earlier"
                    disabled={index === 0}
                    onClick={() => move(index, index - 1)}
                  >
                    <ArrowLeft size={15} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Remove image ${index + 1}`}
                    title="Remove"
                    onClick={() =>
                      setMedia((current) => current.filter((_, at) => at !== index))
                    }
                  >
                    <Trash2 size={15} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Move image ${index + 1} later`}
                    title="Move later"
                    disabled={index === media.length - 1}
                    onClick={() => move(index, index + 1)}
                  >
                    <ArrowRight size={15} aria-hidden="true" />
                  </button>
                </span>
                {index > 0 && (
                  <button
                    type="button"
                    className="opp-media__make-cover"
                    onClick={() => move(index, 0)}
                  >
                    Make cover
                  </button>
                )}
              </li>
            ))}
          </ol>
        )}
        <input
          ref={fileInput}
          type="file"
          accept={ACCEPTED.join(",")}
          multiple
          hidden
          onChange={(event) => {
            void addFiles(event.target.files);
            event.target.value = "";
          }}
        />
        <HStack gap={2} vAlign="center" wrap="wrap">
          <Button
            label={busy ? "Adding images…" : "Add images"}
            icon={<ImagePlus size={17} aria-hidden="true" />}
            isDisabled={busy || media.length >= MEDIA_LIMIT}
            onClick={() => fileInput.current?.click()}
          />
          <Text size="sm" color="secondary">
            {media.length}/{MEDIA_LIMIT} attached
          </Text>
        </HStack>
        {mediaError && (
          <Text role="alert" size="sm" color="secondary">
            {mediaError}
          </Text>
        )}
      </section>
      {attempted && (
        <Text role="alert" color="secondary">
          Complete each required field to publish this opportunity.
        </Text>
      )}
      <Text size="sm" color="secondary">
        Posts are visible to both demo personas in this browser.
      </Text>
      <HStack gap={2} wrap="wrap" justify="end" className="workspace-dialog__actions">
        <Button label="Cancel" variant="ghost" onClick={onClose} />
        <Button
          type="submit"
          label={initial ? "Save changes" : "Publish demo post"}
          variant="primary"
          isDisabled={busy}
        />
      </HStack>
    </VStack>
  );
}
