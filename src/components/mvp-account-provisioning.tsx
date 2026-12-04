"use client";

import { useState } from "react";

const allRoles = [
  ["SCHOOL_SUPER_ADMIN", "School Super Admin"],
  ["SCHOOL_ADMIN", "School Administrator"],
  ["HEAD_OF_SECTION", "Head of Section"],
  ["PRINCIPAL", "Principal"],
  ["TEACHER", "Teacher"],
  ["FORM_TEACHER", "Form Teacher"],
  ["PARENT", "Parent/Guardian"],
  ["STUDENT", "Student"],
] as const;

export function MvpAccountProvisioning({
  endpoint,
  heading,
  allowedRoles,
}: {
  endpoint: string;
  heading: string;
  allowedRoles?: readonly string[];
}) {
  const [message, setMessage] = useState("");
  const visibleRoles = allowedRoles
    ? allRoles.filter(([value]) => allowedRoles.includes(value))
    : allRoles;

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("Provisioning…");
    const form = new FormData(event.currentTarget);
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      cache: "no-store",
      body: JSON.stringify({
        name: form.get("name"),
        email: form.get("email"),
        role: form.get("role"),
        reason: form.get("reason"),
      }),
    });
    if (!response.ok) {
      setMessage("Provisioning denied or failed. No credential was disclosed.");
      return;
    }
    setMessage(
      "Account and role provisioned. Credential handoff is available only in Wilson's protected MVP account file.",
    );
  }

  return (
    <section className="workspace-section" aria-label={heading}>
      <h2>{heading}</h2>
      <p className="workspace-note">
        Synthetic `.example.test` identities only. Credentials are never
        displayed in this interface.
      </p>
      <form onSubmit={submit} className="workspace-form">
        <label>
          Name
          <input name="name" required minLength={2} maxLength={120} />
        </label>
        <label>
          Email
          <input
            name="email"
            type="email"
            required
            pattern=".+@example\.test"
          />
        </label>
        <label>
          Role
          <select name="role" defaultValue={visibleRoles[0]?.[0] ?? "STUDENT"}>
            {visibleRoles.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Reason
          <input name="reason" required minLength={5} maxLength={500} />
        </label>
        <button type="submit">Provision account and role</button>
      </form>
      {message && <p role="status">{message}</p>}
    </section>
  );
}
