import { useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import logo from "./discoverkeys-logo.svg";
import "./signupPage.css";

type SignupDetails = {
  name: string;
  email: string;
  organization: string;
  role: string;
};

export function SignupPage({
  onBack,
  onSignup,
}: {
  onBack: () => void;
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
    <main className="signup-page">
      <div className="signup-art" aria-hidden="true" />
      <div className="signup-content">
        <a
          href="#Discover"
          className="signup-back"
          onClick={(event) => {
            event.preventDefault();
            onBack();
          }}
        >
          <ArrowLeft size={17} aria-hidden="true" /> Back to workspace
        </a>
        <section className="signup-form-panel" aria-labelledby="signup-heading">
          <img
            className="signup-logo"
            src={logo}
            alt="DiscoverKeys"
            width={724}
            height={106}
          />
          <header>
            <h1 id="signup-heading">Create your profile</h1>
            <p>
              Connect your student organization or company with potential
              partners.
            </p>
          </header>
          <form className="signup-form" onSubmit={submit}>
            <fieldset>
              <legend>I represent a</legend>
              <div className="signup-roles">
                {[
                  [
                    "Student organization",
                    "Student Organization Representative",
                  ],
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
              </div>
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
            <button type="submit">
              Create profile <ArrowRight size={18} aria-hidden="true" />
            </button>
            <p className="signup-helper">
              Your profile is saved to this browser’s workspace.
            </p>
          </form>
        </section>
      </div>
    </main>
  );
}
