import { useState, type FormEvent, type ReactNode } from "react";
import { Button } from "@astryxdesign/core/Button";
import { HStack, VStack } from "@astryxdesign/core/Layout";
import { Selector } from "@astryxdesign/core/Selector";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { personas, type Persona } from "./data";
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
          </header>
          {children}
          <HStack
            className="signup-alternatives"
            gap={2}
            justify="between"
            wrap="wrap"
          >
            <Button label={alternate} variant="ghost" onClick={onAlternate} />
            <Button label="Try the demo" variant="secondary" onClick={onDemo} />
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
    setError(onSignup({ name, email, organization, role }));
  }

  return (
    <AccountPage
      {...navigation}
      title="Sign up"
      alternate="Log in"
      description="Set up a sample profile for your student organization or company."
    >
      <form className="signup-form" onSubmit={submit}>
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
          <input name="name" autoComplete="name" required />
        </label>
        <label>
          {company ? "Company name" : "Organization name"}
          <input name="organization" autoComplete="organization" required />
        </label>
        <label>
          {company ? "Work email" : "Email address"}
          <input type="email" name="email" autoComplete="email" required />
        </label>
        {error && (
          <p className="signup-error" role="alert">
            {error}
          </p>
        )}
        <Button
          label="Create profile"
          type="submit"
          variant="primary"
          endContent={<ArrowRight size={18} aria-hidden="true" />}
        />
        <p className="signup-helper">
          Use sample details. Your profile is saved in this browser.
        </p>
      </form>
    </AccountPage>
  );
}

export function LoginPage({
  active,
  onLogin,
  ...navigation
}: AccountNavigation & {
  active: Persona;
  onLogin: (persona: Persona) => void;
}) {
  const [workspace, setWorkspace] = useState<Persona>(active);
  const [error, setError] = useState(false);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const code = new FormData(event.currentTarget).get("code");
    if (typeof code !== "string" || code.trim().toUpperCase() !== "PITCH") {
      setError(true);
      return;
    }
    onLogin(workspace);
  }

  return (
    <AccountPage
      {...navigation}
      title="Log in"
      alternate="Sign up"
      description="Open a saved demo workspace using sample details."
    >
      <form className="signup-form" onSubmit={submit} autoComplete="off">
        <Selector
          label="Workspace"
          value={workspace}
          onChange={(value) =>
            setWorkspace(value === "company" ? "company" : "student")
          }
          options={[
            { value: "student", label: personas.student.organization },
            { value: "company", label: personas.company.organization },
          ]}
        />
        <label>
          Demo email
          <input
            type="email"
            name="email"
            defaultValue="demo@example.test"
            required
          />
        </label>
        <label>
          Demo code
          <input
            name="code"
            required
            aria-describedby="demo-code-hint"
            aria-invalid={error || undefined}
            onChange={() => setError(false)}
          />
        </label>
        <p className="signup-helper" id="demo-code-hint">
          Use <strong>PITCH</strong> to continue. This is a simulated login.
        </p>
        {error && (
          <p className="signup-error" role="alert">
            Enter PITCH as the demo code.
          </p>
        )}
        <Button
          label="Log in to workspace"
          type="submit"
          variant="primary"
          endContent={<ArrowRight size={18} aria-hidden="true" />}
        />
      </form>
    </AccountPage>
  );
}
