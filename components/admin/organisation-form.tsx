"use client";

import { useState, type FormEvent } from "react";

const fieldLabels: Record<string, string> = {
  name: "Organisation name",
  registeredName: "Registered name",
  email: "Email address",
  phone: "Phone number",
  address: "Address",
  city: "City",
  state: "State",
  postalCode: "Postal code",
};

export function OrganisationForm({
  values,
  publicContactApproved = false,
}: {
  values: Record<string, string | null>;
  publicContactApproved?: boolean;
}) {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");

    try {
      const response = await fetch("/api/admin/organisation", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(event.currentTarget))),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Unable to save organisation settings.");
      setMessage("Settings saved.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Save failed. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={save} className="hsja-card hsja-form hsja-organisation-form">
      <p className="hsja-organisation-intro">
        Use only approved organisation information. These settings remain private unless you explicitly approve public contact publication.
      </p>

      <div className="grid min-w-0 grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2">
        {Object.entries(values).map(([key, value]) => (
          <label key={key} htmlFor={`organisation-${key}`} className="hsja-organisation-field">
            <span>{fieldLabels[key] ?? key.replace(/([A-Z])/g, " $1").replace(/^./, (letter) => letter.toUpperCase())}</span>
            <input
              id={`organisation-${key}`}
              name={key}
              type={key === "email" ? "email" : "text"}
              autoComplete={key === "email" ? "email" : "off"}
              defaultValue={value ?? ""}
              required={["name", "registeredName"].includes(key)}
            />
          </label>
        ))}
      </div>

      <label htmlFor="organisation-public-contact" className="hsja-organisation-field">
        <span>Public contact details</span>
        <select id="organisation-public-contact" name="publicContactApproved" defaultValue={String(publicContactApproved)}>
          <option value="false">Keep private</option>
          <option value="true">Publish approved details</option>
        </select>
        <span className="text-xs font-normal text-muted-foreground">
          Only approved contact details will be shown on the public Contact page.
        </span>
      </label>

      <div className="hsja-organisation-actions">
        <p role="status" aria-live="polite" className="min-h-5 text-sm text-muted-foreground">{message}</p>
        <button disabled={busy} className="hsja-button hsja-button-primary">
          {busy ? "Saving…" : "Save settings"}
        </button>
      </div>
    </form>
  );
}
