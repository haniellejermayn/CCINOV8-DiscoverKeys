// Write a review: the form inside the shared workspace dialog. Saving stays
// local to this workspace (see the disclosure below the text area).
import { useId, useRef, useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import { HStack, VStack } from "@astryxdesign/core/Layout";
import { Text } from "@astryxdesign/core/Text";
import { TextArea } from "@astryxdesign/core/TextArea";
import {
  Building2,
  CheckCircle2,
  GraduationCap,
  Info,
  SquarePen,
  Star,
} from "lucide-react";
import { byId, type Collab, type Review } from "./data";
import { toneStyle } from "./CollaborationsWorkspace";
import { formatReviewDate } from "./reviewLogic";
import "./organizationPage.css";
import "./reviewsPage.css";

const ratingWords = ["", "Poor", "Fair", "Good", "Very good", "Excellent"];

/** Dialog title with its icon; stays inline so it can name the dialog. */
export function WriteReviewTitle() {
  return (
    <span className="rv-dialog-title">
      <SquarePen size={22} aria-hidden="true" />
      Write a review
    </span>
  );
}

export function WriteReviewForm({
  collaboration,
  onCancel,
  onSave,
}: {
  collaboration: Collab;
  onCancel: () => void;
  onSave: (feedback: Pick<Review, "rating" | "body">) => void;
}) {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [body, setBody] = useState("");
  const [touched, setTouched] = useState(false);
  const descriptionId = useId();
  const firstStar = useRef<HTMLInputElement>(null);
  const partner = byId(collaboration.partnerId);
  const PartnerIcon = partner?.type === "Company" ? Building2 : GraduationCap;
  const shown = hover || rating;
  const valid = rating > 0 && body.trim().length > 0;
  const completed = formatReviewDate(collaboration.completedAt);

  return (
    <form
      className="workspace-dialog__body"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        if (valid) onSave({ rating, body: body.trim() });
      }}
    >
      <VStack gap={4}>
        <div className="rv-dialog-collab" style={toneStyle("green")}>
          <span className="rv-dialog-collab__mark" aria-hidden="true">
            <PartnerIcon size={22} />
          </span>
          <span className="rv-dialog-collab__text">
            <strong>{collaboration.program || "Untitled collaboration"}</strong>
            <span>{partner?.name ?? "Unknown partner"}</span>
            {completed && <small>Completed {completed}</small>}
          </span>
          <span className="org-status">
            <CheckCircle2 size={14} aria-hidden="true" />
            Completed partnership
          </span>
        </div>

        <fieldset
          className="rv-dialog-stars"
          aria-describedby={descriptionId}
          onMouseLeave={() => setHover(0)}
        >
          <legend>
            Rating <span aria-hidden="true">*</span>
          </legend>
          <HStack gap={1} justify="center">
            {[1, 2, 3, 4, 5].map((value) => (
              <label
                className="rv-dialog-star"
                key={value}
                data-filled={value <= shown || undefined}
                onMouseEnter={() => setHover(value)}
              >
                <input
                  ref={value === 1 ? firstStar : undefined}
                  type="radio"
                  name="review-rating"
                  value={value}
                  aria-label={`${value} out of 5 stars, ${ratingWords[value]}`}
                  checked={value === rating}
                  onChange={() => setRating(value)}
                  required
                />
                <Star size={30} aria-hidden="true" />
              </label>
            ))}
          </HStack>
          <Text
            id={descriptionId}
            size="sm"
            color={shown ? undefined : "secondary"}
            className="rv-dialog-stars__word"
          >
            {shown ? `${shown} out of 5 · ${ratingWords[shown]}` : "Select a rating"}
          </Text>
        </fieldset>

        <TextArea
          label="Your experience"
          value={body}
          onChange={(value) => {
            setBody(value);
            setTouched(true);
          }}
          rows={5}
          placeholder="What worked well? What could improve for your next collaboration?"
          isRequired
          status={
            touched && !body.trim()
              ? {
                  type: "error",
                  message: "Describe your experience before saving.",
                }
              : undefined
          }
        />

        <p className="rv-dialog-note">
          <Info size={15} aria-hidden="true" />
          Your review is saved on this device in this workspace.
        </p>

        <HStack
          className="workspace-dialog__actions"
          justify="end"
          gap={2}
          wrap="wrap"
          vAlign="center"
        >
          {!valid && (
            <Text size="sm" color="secondary" className="rv-dialog-hint">
              {rating ? "Add your experience to save." : "Choose a rating and add your experience to save."}
            </Text>
          )}
          <Button label="Cancel" variant="ghost" onClick={onCancel} />
          <Button
            label="Save review"
            type="submit"
            variant="primary"
            isDisabled={!valid}
          />
        </HStack>
      </VStack>
    </form>
  );
}
