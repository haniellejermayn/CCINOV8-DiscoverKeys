import { useId, useState, type FormEvent, type ReactNode } from "react";
import { Button } from "@astryxdesign/core/Button";
import { IconButton } from "@astryxdesign/core/IconButton";
import { HStack, VStack } from "@astryxdesign/core/Layout";
import { Text } from "@astryxdesign/core/Text";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  Eye,
  EyeOff,
  GraduationCap,
  Info,
} from "lucide-react";
import { registrationName, type SignupIdentity } from "./authLogic";
import { authStyles } from "./authStyles";
import logo from "./discoverkeys-logo.svg";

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

function AuthField({
  label,
  name,
  optional = false,
  placeholder,
  autoComplete,
}: {
  label: string;
  name: string;
  optional?: boolean;
  placeholder: string;
  autoComplete: string;
}) {
  const id = useId();
  const [value, setValue] = useState("");
  return (
    <VStack className="signup-field" gap={0}>
      <label htmlFor={id}>
        {label}
        {optional && (
          <>
            {" "}
            <Text
              type="inherit"
              color="secondary"
              size="4xs"
              weight="normal"
              className="signup-optional"
            >
              (optional)
            </Text>
          </>
        )}
      </label>
      <input
        id={id}
        name={name}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        required={!optional}
      />
    </VStack>
  );
}

function PasswordField({
  label = "Password",
  name = "password",
  minLength,
  isLogin = false,
}: {
  label?: string;
  name?: string;
  minLength?: number;
  isLogin?: boolean;
}) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  const [value, setValue] = useState("");
  const toggleLabel =
    name === "confirmPassword" ? "confirm password" : "password";
  return (
    <VStack className="signup-field signup-password" gap={0}>
      <label htmlFor={id}>{label}</label>
      <HStack className="signup-password__control" gap={0} vAlign="center">
        <input
          name={name}
          id={id}
          type={visible ? "text" : "password"}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          minLength={minLength}
          required
          placeholder={
            isLogin
              ? "Enter your password"
              : name === "confirmPassword"
                ? "Confirm password"
                : "Enter password"
          }
          autoComplete={isLogin ? "current-password" : "new-password"}
          spellCheck={false}
        />
        <IconButton
          style={{ position: "absolute", color: "var(--color-text-secondary)" }}
          type="button"
          label={`${visible ? "Hide" : "Show"} ${toggleLabel}`}
          aria-controls={id}
          aria-pressed={visible}
          icon={visible ? <EyeOff /> : <Eye />}
          variant="ghost"
          onClick={() => setVisible(!visible)}
        />
      </HStack>
    </VStack>
  );
}

/** One persistent illustration for both forms; it has no focusable targets. */
function AuthBackdrop() {
  return (
    <VStack className="signup-backdrop" aria-hidden="true" gap={0}>
      <svg className="signup-network" viewBox="0 0 1180 690" fill="none">
        <g className="signup-orbits" stroke="currentColor">
          <rect x="180" y="95" width="820" height="500" rx="250" />
          <rect
            x="206"
            y="121"
            width="768"
            height="448"
            rx="224"
            opacity=".65"
          />
          <rect
            x="242"
            y="157"
            width="696"
            height="376"
            rx="188"
            strokeDasharray="4 7"
            opacity=".45"
          />
        </g>
        <g stroke="currentColor" strokeWidth="1.7">
          <path
            className="signup-flow"
            d="M176 332 C300 214 390 220 590 332 S875 444 1002 332"
          />
          <path
            className="signup-flow signup-flow--reverse"
            opacity=".7"
            d="M168 388 C324 490 425 486 590 332 S845 178 1008 284"
          />
          <path
            opacity=".4"
            d="M176 290 C304 320 416 136 590 332 S830 552 1002 398"
          />
        </g>
        <g fill="currentColor">
          {[
            [270, 248, 5.6],
            [336, 456, 4.2],
            [862, 220, 5.2],
            [944, 392, 4.6],
          ].map(([cx, cy, r]) => (
            <circle key={cx} className="signup-node" cx={cx} cy={cy} r={r} />
          ))}
        </g>
      </svg>
      {(["student", "company"] as const).map((identity) => {
        const Icon = identity === "student" ? GraduationCap : Building2;
        return (
          <VStack
            key={identity}
            className={`signup-emblem signup-emblem--${identity}`}
            gap={0}
          >
            <VStack
              className="signup-emblem__core"
              gap={0}
              style={{ display: "grid" }}
            >
              <Icon />
            </VStack>
            <svg
              className="signup-mini-nodes"
              viewBox="0 0 50 12"
              fill="currentColor"
            >
              <circle cx="7" cy="6" r="4" opacity=".34" />
              <circle cx="25" cy="6" r="5" opacity=".52" />
              <circle cx="42" cy="6" r="3" opacity=".28" />
            </svg>
          </VStack>
        );
      })}
    </VStack>
  );
}

function AccountPage({
  onBack,
  onAlternate,
  onDemo,
  isSignup,
  children,
}: AccountNavigation & {
  isSignup: boolean;
  children: ReactNode;
}) {
  return (
    <main className="signup-page">
      <style>{authStyles}</style>
      <section className="signup-stage" aria-label="Authentication">
        <AuthBackdrop />
        <HStack
          as="nav"
          className="signup-navigation"
          aria-label="Preview navigation"
          justify="between"
          gap={2}
          vAlign="center"
        >
          <a
            href="#Welcome"
            className="signup-back"
            onClick={(event) => {
              event.preventDefault();
              onBack();
            }}
          >
            <ArrowLeft aria-hidden="true" /> Back to introduction
          </a>
          <Button
            className="signup-demo"
            style={{
              color: "var(--color-text-accent)",
              background:
                "color-mix(in srgb, var(--color-background-surface) 52%, transparent)",
              border:
                ".0625rem solid color-mix(in srgb, var(--color-background-surface) 60%, transparent)",
              borderRadius: "var(--radius-full)",
            }}
            label="Try the demo"
            variant="ghost"
            size="sm"
            endContent={<ArrowRight aria-hidden="true" />}
            onClick={onDemo}
          />
        </HStack>
        <section className="signup-form-panel" aria-labelledby="signup-heading">
          <img
            className="signup-logo"
            src={logo}
            alt="DiscoverKeys"
            width={724}
            height={106}
          />
          {children}
          <p className="signup-alternatives">
            {isSignup ? "Already have an account? " : "Don't have an account? "}
            <a
              href={isSignup ? "#Log%20in" : "#Sign%20up"}
              onClick={(event) => {
                event.preventDefault();
                onAlternate();
              }}
            >
              {isSignup ? "Log in" : "Sign up"}
            </a>
          </p>
          <p className="signup-prototype">
            <Info aria-hidden="true" /> Prototype · Use a .test email and a
            made-up password.
          </p>
        </section>
      </section>
    </main>
  );
}

function SignupForm({
  initialIdentity = "student",
  onSignup,
}: {
  initialIdentity?: SignupIdentity;
  onSignup: (details: SignupDetails) => string;
}) {
  const [identity, setIdentity] = useState(initialIdentity);
  const [error, setError] = useState("");
  const company = identity === "company";
  const role = company
    ? "Company Representative"
    : "Student Organization Representative";

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const first = String(fields.get("firstName") ?? "").trim();
    const surname = String(fields.get("surname") ?? "").trim();
    const name = registrationName(
      first,
      surname,
      String(fields.get("middleName") ?? ""),
    );
    const email = String(fields.get("email") ?? "").trim();
    const organization = String(fields.get("organization") ?? "").trim();
    if (!first || !surname || !organization || !email) {
      setError(
        "Enter your first name, surname, organization, and email address.",
      );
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
    <>
      <header className="signup-heading">
        <h1 id="signup-heading">Create your account</h1>
        <p>Start connecting with your next partner.</p>
      </header>
      <form className="signup-form" onSubmit={submit}>
        <fieldset>
          <legend>I represent a</legend>
          <HStack className="signup-roles" gap={0} style={{ display: "grid" }}>
            {(["student", "company"] as const).map((value) => {
              const Icon = value === "student" ? GraduationCap : Building2;
              return (
                <label key={value}>
                  <input
                    type="radio"
                    name="role"
                    value={value}
                    checked={identity === value}
                    onChange={() => setIdentity(value)}
                  />
                  <Icon aria-hidden="true" />
                  <Text type="inherit">
                    {value === "student" ? "Student organization" : "Company"}
                  </Text>
                  <Check className="signup-role-check" aria-hidden="true" />
                </label>
              );
            })}
          </HStack>
        </fieldset>
        <HStack className="signup-names" gap={0} style={{ display: "grid" }}>
          <AuthField
            label="First name"
            name="firstName"
            placeholder="Juan"
            autoComplete="given-name"
          />
          <AuthField
            label="Surname"
            name="surname"
            placeholder="Dela Cruz"
            autoComplete="family-name"
          />
          <AuthField
            label="Middle name"
            name="middleName"
            placeholder="Santos"
            autoComplete="additional-name"
            optional
          />
        </HStack>
        <AuthField
          label={company ? "Company name" : "Organization name"}
          name="organization"
          placeholder={
            company ? "Enter company name" : "Enter organization name"
          }
          autoComplete="organization"
        />
        <EmailField />
        <HStack
          className="signup-credentials"
          gap={0}
          style={{ display: "grid" }}
        >
          <PasswordField minLength={8} />
          <PasswordField name="confirmPassword" label="Confirm password" />
        </HStack>
        {error && (
          <p className="signup-error" role="alert">
            {error}
          </p>
        )}
        <Button
          className="signup-submit"
          label="Create account"
          type="submit"
          variant="primary"
          endContent={<ArrowRight aria-hidden="true" />}
        />
      </form>
    </>
  );
}

function EmailField({
  value,
  onChange,
}: {
  value?: string;
  onChange?: (value: string) => void;
}) {
  const id = useId();
  const [internalValue, setInternalValue] = useState("");
  return (
    <VStack className="signup-field" gap={0}>
      <label htmlFor={id}>Email address</label>
      <input
        id={id}
        type="email"
        name="email"
        value={value ?? internalValue}
        onChange={(event) => (onChange ?? setInternalValue)(event.target.value)}
        placeholder="name@example.test"
        autoComplete="email"
        required
      />
    </VStack>
  );
}

function LoginForm({ onLogin }: { onLogin: (email: string) => void }) {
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
      /* Preview login still works when storage is blocked. */
    }
    onLogin(address);
  }
  function changeMode() {
    setReset(!reset);
    setError("");
    setNotice("");
  }
  return (
    <>
      <header className="signup-heading">
        <h1 id="signup-heading">
          {reset ? "Reset your password" : "Welcome back"}
        </h1>
        <p>
          {reset
            ? "Enter the email address for your account."
            : "Log in to continue to DiscoverKeys."}
        </p>
      </header>
      <form className="signup-form" onSubmit={submit}>
        <EmailField
          value={email}
          onChange={(value) => {
            setEmail(value);
            setError("");
            setNotice("");
          }}
        />
        {!reset && (
          <>
            <PasswordField isLogin />
            <HStack
              className="signup-options"
              gap={2}
              justify="between"
              vAlign="center"
              wrap="wrap"
            >
              <label className="signup-remember">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(event) => setRemember(event.target.checked)}
                />
                Remember me
              </label>
              <Button
                className="signup-text-button"
                style={{ color: "var(--color-text-accent)" }}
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
          className="signup-submit"
          label={reset ? "Reset password" : "Log in"}
          type="submit"
          variant="primary"
          endContent={<ArrowRight aria-hidden="true" />}
        />
        {reset && (
          <Button
            className="signup-text-button"
            label="Back to log in"
            variant="ghost"
            onClick={changeMode}
          />
        )}
      </form>
    </>
  );
}

export function AuthenticationPage({
  mode,
  initialIdentity,
  onLogin,
  onSignup,
  ...navigation
}: AccountNavigation & {
  mode: "Log in" | "Sign up";
  initialIdentity?: SignupIdentity;
  onLogin: (email: string) => void;
  onSignup: (details: SignupDetails) => string;
}) {
  return (
    <AccountPage {...navigation} isSignup={mode === "Sign up"}>
      {mode === "Sign up" ? (
        <SignupForm
          key={initialIdentity ?? "default"}
          initialIdentity={initialIdentity}
          onSignup={onSignup}
        />
      ) : (
        <LoginForm onLogin={onLogin} />
      )}
    </AccountPage>
  );
}
