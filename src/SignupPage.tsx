import { useId, useState, type FormEvent, type ReactNode } from "react";
import { Button } from "@astryxdesign/core/Button";
import { IconButton } from "@astryxdesign/core/IconButton";
import { HStack, VStack } from "@astryxdesign/core/Layout";
import { ArrowLeft, ArrowRight, Eye, EyeOff } from "lucide-react";
import logo from "./discoverkeys-logo.svg";
import "./signupPage.css";

type SignupDetails = {
  name: string;
  email: string;
  organization: string;
  role: string;
};

type AccountNavigation = {
  onBack: () => void;
  onAlternate: () => void;
  onDemo: () => void;
};

const rememberedEmailKey = "discoverkeys-preview-email";

function isExampleEmail(email: string) {
  return /^[^@\s]+@[^@\s]+\.test$/i.test(email);
}

function getRememberedEmail() {
  try {
    const email = localStorage.getItem(rememberedEmailKey) ?? "";
    return isExampleEmail(email) ? email : "";
  } catch {
    return "";
  }
}

function PasswordField({
  label = "Password",
  name = "password",
  toggle = false,
  minLength,
}: {
  label?: string;
  name?: string;
  toggle?: boolean;
  minLength?: number;
}) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  return (
    <VStack className="signup-password">
      <label htmlFor={id}>{label}</label>
      <HStack className="signup-password__control" vAlign="center">
        <input
          name={name}
          id={id}
          type={visible ? "text" : "password"}
          minLength={minLength}
          required
          autoComplete="off"
          spellCheck={false}
        />
        {toggle && (
          <IconButton
            type="button"
            label={visible ? "Hide password" : "Show password"}
            icon={visible ? <EyeOff size={18} /> : <Eye size={18} />}
            variant="ghost"
            onClick={() => setVisible(!visible)}
          />
        )}
      </HStack>
    </VStack>
  );
}

function AccountPage({
  title,
  description,
  alternate,
  onBack,
  onAlternate,
  onDemo,
  children,
}: AccountNavigation & {
  title: string;
  description: string;
  alternate: string;
  children: ReactNode;
}) {
  return (
    <main className="signup-page">
      <VStack className="signup-art" aria-hidden="true" />
      <section className="signup-content" aria-labelledby="signup-heading">
        <HStack
          as="nav"
          aria-label="Preview navigation"
          justify="between"
          gap={2}
          vAlign="center"
        >
          <a
            href="/"
            className="signup-back"
            onClick={(event) => {
              event.preventDefault();
              onBack();
            }}
          >
            <ArrowLeft size={17} aria-hidden="true" /> Back to introduction
          </a>
          <Button
            label="Try the demo"
            variant="ghost"
            size="sm"
            onClick={onDemo}
          />
        </HStack>
        <section className="signup-form-panel">
          <img
            className="signup-logo"
            src={logo}
            alt="DiscoverKeys"
            width={724}
            height={106}
          />
          <header>
            <h1 id="signup-heading">{title}</h1>
            <p>{description}</p>
            <p className="signup-prototype">
              Prototype · Use a .test email and a made-up password.
            </p>
          </header>
          {children}
          <HStack className="signup-alternatives" gap={2} wrap="wrap">
            <Button label={alternate} variant="ghost" onClick={onAlternate} />
          </HStack>
        </section>
      </section>
    </main>
  );
}

export function SignupPage({
  onSignup,
  ...navigation
}: AccountNavigation & {
  onSignup: (details: SignupDetails) => string;
}) {
  const [role, setRole] = useState("Student Organization Representative");
  const [error, setError] = useState("");
  const company = role === "Company Representative";

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const name = String(fields.get("name") ?? "").trim();
    const email = String(fields.get("email") ?? "").trim();
    const organization = String(fields.get("organization") ?? "").trim();
    if (!name || !organization || !email) {
      setError("Enter your name, organization, and email address.");
      return;
    }
    if (!isExampleEmail(email)) {
      setError("Use an example email ending in .test.");
      return;
    }
    if (fields.get("password") !== fields.get("confirmPassword")) {
      setError("Passwords don’t match.");
      return;
    }
    setError(onSignup({ name, email, organization, role }));
  }

  return (
    <AccountPage
      {...navigation}
      title="Sign up"
      alternate="Log in"
      description="Create an account for your student organization or company."
    >
      <form className="signup-form" onSubmit={submit} autoComplete="off">
        <fieldset>
          <legend>I represent a</legend>
          <HStack className="signup-roles" gap={2} wrap="wrap">
            {[
              ["Student organization", "Student Organization Representative"],
              ["Company", "Company Representative"],
            ].map(([label, value]) => (
              <label key={value}>
                <input
                  type="radio"
                  name="role"
                  value={value}
                  checked={role === value}
                  onChange={() => setRole(value)}
                />
                {label}
              </label>
            ))}
          </HStack>
        </fieldset>
        <label>
          Full name
          <input name="name" required />
        </label>
        <label>
          {company ? "Company name" : "Organization name"}
          <input name="organization" required />
        </label>
        <label>
          {company ? "Work email" : "Email address"}
          <input
            type="email"
            name="email"
            placeholder="name@example.test"
            required
          />
        </label>
        <section className="signup-credentials" aria-label="Set password">
          <PasswordField minLength={8} toggle />
          <PasswordField name="confirmPassword" label="Confirm password" />
        </section>
        {error && (
          <p className="signup-error" role="alert">
            {error}
          </p>
        )}
        <Button
          label="Create account"
          type="submit"
          variant="primary"
          endContent={<ArrowRight size={18} aria-hidden="true" />}
        />
      </form>
    </AccountPage>
  );
}

export function LoginPage({
  onLogin,
  ...navigation
}: AccountNavigation & {
  onLogin: (email: string) => void;
}) {
  const [email, setEmail] = useState(getRememberedEmail);
  const [remember, setRemember] = useState(Boolean(email));
  const [reset, setReset] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const address = email.trim().toLowerCase();
    if (!isExampleEmail(address)) {
      setError("Use an example email ending in .test.");
      return;
    }
    if (reset) {
      setNotice(
        "Password reset is unavailable in this preview. No email was sent.",
      );
      return;
    }
    try {
      if (remember) localStorage.setItem(rememberedEmailKey, address);
      else localStorage.removeItem(rememberedEmailKey);
    } catch {
      // Login can still open the preview if the browser blocks storage.
    }
    onLogin(address);
  }

  function changeMode() {
    setReset(!reset);
    setError("");
    setNotice("");
  }

  return (
    <AccountPage
      {...navigation}
      title={reset ? "Reset your password" : "Log in"}
      alternate="Sign up"
      description={
        reset
          ? "Enter the email address for your account."
          : "Access your partnerships and conversations."
      }
    >
      <form className="signup-form" onSubmit={submit} autoComplete="off">
        <label>
          Email address
          <input
            type="email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              setError("");
              setNotice("");
            }}
            placeholder="name@example.test"
            required
          />
        </label>
        {!reset && (
          <>
            <PasswordField toggle />
            <HStack gap={2} justify="between" vAlign="center" wrap="wrap">
              <label className="signup-remember">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(event) => setRemember(event.target.checked)}
                />
                Remember me
              </label>
              <Button
                label="Forgot password?"
                size="sm"
                variant="ghost"
                onClick={changeMode}
              />
            </HStack>
          </>
        )}
        {error && (
          <p className="signup-error" role="alert">
            {error}
          </p>
        )}
        {notice && (
          <p className="signup-helper" role="status">
            {notice}
          </p>
        )}
        <Button
          label={reset ? "Reset password" : "Log in"}
          type="submit"
          variant="primary"
          endContent={<ArrowRight size={18} aria-hidden="true" />}
        />
        {reset && (
          <Button label="Back to log in" variant="ghost" onClick={changeMode} />
        )}
      </form>
    </AccountPage>
  );
}
