"use client";

import { FormEvent, useState } from "react";
import styles from "./RegisterForm.module.css";

type FormState = {
  fullName: string;
  email: string;
  school: string;
  role: string;
  teamStatus: string;
  dietaryNeeds: string;
  tshirtSize: string;
  whyJoining: string;
};

const initial: FormState = {
  fullName: "",
  email: "",
  school: "",
  role: "",
  teamStatus: "",
  dietaryNeeds: "",
  tshirtSize: "",
  whyJoining: "",
};

export function RegisterForm() {
  const [values, setValues] = useState<FormState>(initial);
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">(
    "idle",
  );
  const [error, setError] = useState<string | null>(null);

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setValues((prev) => ({ ...prev, [key]: value }));
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("submitting");
    setError(null);

    const payload = {
      fullName: values.fullName,
      email: values.email,
      school: values.school,
      role: values.role,
      teamStatus: values.teamStatus,
      ...(values.dietaryNeeds.trim()
        ? { dietaryNeeds: values.dietaryNeeds }
        : {}),
      ...(values.tshirtSize ? { tshirtSize: values.tshirtSize } : {}),
      ...(values.whyJoining.trim() ? { whyJoining: values.whyJoining } : {}),
    };

    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as {
        ok: boolean;
        error?: string;
      };

      if (!res.ok || !json.ok) {
        setStatus("error");
        setError(json.error || "Something went wrong. Try again.");
        return;
      }

      setStatus("success");
    } catch {
      setStatus("error");
      setError("Could not reach the server. Check your connection and try again.");
    }
  }

  if (status === "success") {
    return (
      <section
        className={styles.section}
        id="register"
        aria-labelledby="register-heading"
      >
        <div className={styles.inner}>
          <h2 id="register-heading" className={styles.title}>
            You’re in
          </h2>
          <p className={`${styles.message} ${styles.ok}`}>
            Thanks — we saved your registration. Watch your inbox closer to the
            event.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section
      className={styles.section}
      id="register"
      aria-labelledby="register-heading"
    >
      <div className={styles.inner}>
        <h2 id="register-heading" className={styles.title}>
          Register
        </h2>
        <p className={styles.lede}>
          A few basics so we can plan space, food, and teams.
        </p>

        <form className={styles.form} onSubmit={onSubmit} noValidate>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="fullName">
              Full name
            </label>
            <input
              className={styles.input}
              id="fullName"
              name="fullName"
              autoComplete="name"
              required
              value={values.fullName}
              onChange={(e) => update("fullName", e.target.value)}
            />
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="email">
              Email
            </label>
            <input
              className={styles.input}
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={values.email}
              onChange={(e) => update("email", e.target.value)}
            />
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="school">
              School / affiliation
            </label>
            <input
              className={styles.input}
              id="school"
              name="school"
              required
              placeholder="e.g. Pomona, Harvey Mudd"
              value={values.school}
              onChange={(e) => update("school", e.target.value)}
            />
          </div>

          <div className={styles.row}>
            <div className={styles.field}>
              <label className={styles.label} htmlFor="role">
                Role
              </label>
              <select
                className={styles.select}
                id="role"
                name="role"
                required
                value={values.role}
                onChange={(e) => update("role", e.target.value)}
              >
                <option value="" disabled>
                  Select
                </option>
                <option value="Undergrad">Undergrad</option>
                <option value="Grad">Grad</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className={styles.field}>
              <label className={styles.label} htmlFor="teamStatus">
                Team status
              </label>
              <select
                className={styles.select}
                id="teamStatus"
                name="teamStatus"
                required
                value={values.teamStatus}
                onChange={(e) => update("teamStatus", e.target.value)}
              >
                <option value="" disabled>
                  Select
                </option>
                <option value="Solo">Solo</option>
                <option value="Have a team">Have a team</option>
                <option value="Looking for teammates">
                  Looking for teammates
                </option>
              </select>
            </div>
          </div>

          <div className={styles.row}>
            <div className={styles.field}>
              <label className={styles.label} htmlFor="tshirtSize">
                T-shirt size{" "}
                <span className={styles.hint}>(optional)</span>
              </label>
              <select
                className={styles.select}
                id="tshirtSize"
                name="tshirtSize"
                value={values.tshirtSize}
                onChange={(e) => update("tshirtSize", e.target.value)}
              >
                <option value="">Prefer not to say</option>
                <option value="XS">XS</option>
                <option value="S">S</option>
                <option value="M">M</option>
                <option value="L">L</option>
                <option value="XL">XL</option>
                <option value="XXL">XXL</option>
                <option value="Prefer not to say">Prefer not to say</option>
              </select>
            </div>

            <div className={styles.field}>
              <label className={styles.label} htmlFor="dietaryNeeds">
                Dietary needs{" "}
                <span className={styles.hint}>(optional)</span>
              </label>
              <input
                className={styles.input}
                id="dietaryNeeds"
                name="dietaryNeeds"
                value={values.dietaryNeeds}
                onChange={(e) => update("dietaryNeeds", e.target.value)}
              />
            </div>
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="whyJoining">
              Why you’re joining{" "}
              <span className={styles.hint}>(optional)</span>
            </label>
            <textarea
              className={styles.textarea}
              id="whyJoining"
              name="whyJoining"
              rows={3}
              value={values.whyJoining}
              onChange={(e) => update("whyJoining", e.target.value)}
            />
          </div>

          {error ? (
            <p className={`${styles.message} ${styles.err}`} role="alert">
              {error}
            </p>
          ) : null}

          <button
            className={styles.submit}
            type="submit"
            disabled={status === "submitting"}
          >
            {status === "submitting" ? "Saving…" : "Submit registration"}
          </button>
        </form>
      </div>
    </section>
  );
}
