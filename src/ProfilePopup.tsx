import { useId, useLayoutEffect, useRef, type ReactNode } from "react";
import {
  Bookmark,
  Handshake,
  MessageCircle,
  ShieldCheck,
  X,
} from "lucide-react";
import type { Partner } from "./data";
import { PortfolioEvidence } from "./PortfolioEvidence";
import { VStack } from "@astryxdesign/core/Layout";
import "./profilePopup.css";

export function ProfilePopup({
  title,
  subtitle,
  initials,
  badge,
  actions,
  footer,
  children,
  onClose,
  closeLabel = "Close profile popup",
}: {
  title: string;
  subtitle: string;
  initials: string;
  badge?: ReactNode;
  actions?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  onClose: () => void;
  closeLabel?: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const backdropPointerDown = useRef(false);

  useLayoutEffect(() => {
    const popup = dialog.current;
    if (!popup) return;
    popup.showModal();
    return () => popup.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      className="profile-popup workspace-popup"
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onPointerDown={(event) => {
        backdropPointerDown.current = event.target === event.currentTarget;
      }}
      onClick={(event) => {
        if (backdropPointerDown.current && event.target === event.currentTarget)
          onClose();
      }}
    >
      <VStack className="profile-popup__frame">
        <VStack className="profile-popup__scroll">
          <div className="profile-popup__cover">
            <button
              type="button"
              className="profile-popup__close"
              aria-label={closeLabel}
              onClick={onClose}
            >
              <X size={20} aria-hidden="true" />
            </button>
          </div>
          <div className="profile-popup__body">
            <div className="profile-popup__toolbar">
              <span className="profile-popup__avatar" aria-hidden="true">
                {initials}
              </span>
              {actions && (
                <div className="profile-popup__actions">{actions}</div>
              )}
            </div>
            <header className="profile-popup__identity">
              <div>
                <h2 id={titleId}>{title}</h2>
                {badge}
              </div>
              <p>{subtitle}</p>
            </header>
            {children}
          </div>
        </VStack>
        {footer && <footer className="profile-popup__footer">{footer}</footer>}
      </VStack>
    </dialog>
  );
}

export function PartnerProfilePopup({
  partner,
  saved,
  onClose,
  onMessage,
  onSave,
  onCollaborate,
}: {
  partner: Partner;
  saved: boolean;
  onClose: () => void;
  onMessage: () => void;
  onSave: () => void;
  onCollaborate: () => void;
}) {
  return (
    <ProfilePopup
      title={partner.name}
      subtitle={partner.industry}
      initials={partner.initials}
      closeLabel="Close partner profile"
      onClose={onClose}
      badge={
        partner.verified && (
          <span className="profile-popup__verified">
            <ShieldCheck size={15} aria-hidden="true" /> Verification listed
          </span>
        )
      }
      actions={
        <>
          <button type="button" onClick={onMessage}>
            <MessageCircle size={16} aria-hidden="true" /> Message
          </button>
          <button type="button" aria-pressed={saved} onClick={onSave}>
            <Bookmark
              size={16}
              fill={saved ? "currentColor" : "none"}
              aria-hidden="true"
            />{" "}
            {saved ? "Saved" : "Save partner"}
          </button>
        </>
      }
      footer={
        <button
          type="button"
          className="profile-popup__primary"
          onClick={onCollaborate}
        >
          <Handshake size={18} aria-hidden="true" /> Start a collaboration
        </button>
      }
    >
      <dl className="profile-popup__facts">
        <div>
          <dt>Partner type</dt>
          <dd>{partner.type}</dd>
        </div>
        <div>
          <dt>Rating</dt>
          <dd>
            {partner.reviews
              ? `${partner.rating} / 5 · ${partner.reviews} reviews`
              : `${partner.rating} / 5 · Sample score`}
          </dd>
        </div>
        {partner.demoStudentReach !== undefined && (
          <div>
            <dt>Estimated student reach</dt>
            <dd>{partner.demoStudentReach.toLocaleString("en-US")}</dd>
          </div>
        )}
      </dl>
      <VStack className="profile-popup__details">
        <section>
          <h3>About</h3>
          <p>{partner.description}</p>
        </section>
        <section>
          <h3>Partnership portfolio</h3>
          <PortfolioEvidence partnerId={partner.id} headingLevel={4} />
        </section>
        <section>
          <h3>Partnership interests</h3>
          <ul className="profile-popup__opportunities" role="list">
            {partner.formats.map((format) => (
              <li key={format}>{format}</li>
            ))}
          </ul>
        </section>
      </VStack>
    </ProfilePopup>
  );
}
