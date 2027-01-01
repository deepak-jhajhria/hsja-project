"use client";

import Image from "next/image";
import { useState } from "react";

const UPI = "91878501@ubin";
const BANK_QR = "/hsja-union-bank-qr.svg";

type DonorField = "name" | "email" | "phone" | "utr";
type DonorFieldConfig = {
  key: DonorField;
  label: string;
};

const donorFields: DonorFieldConfig[] = [
  { key: "name", label: "Donor name" },
  { key: "email", label: "Email" },
  { key: "phone", label: "Mobile number" },
  { key: "utr", label: "UPI UTR / transaction ID" },
];

export default function DonatePage() {
  const [amount, setAmount] = useState("1000");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [utr, setUtr] = useState("");
  const [pan, setPan] = useState("");
  const [address, setAddress] = useState("");
  const [purpose, setPurpose] = useState("GENERAL");
  const [anonymous, setAnonymous] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState("");
  const [busy, setBusy] = useState(false);

  const [copyMessage, setCopyMessage] = useState("");
  const value = Number(amount);
  const validAmount = Number.isFinite(value) && value >= 1 && value <= 1000000 && Math.abs(value * 100 - Math.round(value * 100)) < 0.000001;
  const upiIntent = `upi://pay?pa=${encodeURIComponent(UPI)}&pn=${encodeURIComponent("HSJA HINDWAN")}&am=${value.toFixed(2)}&cu=INR`;

  async function copyUpi() {
    try {
      await navigator.clipboard.writeText(UPI);
      setCopyMessage("UPI ID copied.");
    } catch {
      setCopyMessage("Please select and copy the UPI ID manually.");
    }
  }

  async function submit() {
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/donations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: value, name, email, phone, utr, pan, address, purpose, anonymous }),
      });
      const data = (await response.json()) as { message?: string; reference?: string };
      if (!response.ok) throw new Error(data.message || "Please check your details.");
      setDone(data.reference ?? "");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Submission failed.");
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <main className="mx-auto max-w-xl p-8 text-center">
        <h1 className="text-3xl font-bold">Thank you for supporting HSJA</h1>
        <p className="mt-4">Reference: {done}</p>
        <p className="mt-3 text-sm text-amber-700">Payment is pending manual bank verification. This is not a payment confirmation.</p>
      </main>
    );
  }

  const fieldValues: Record<DonorField, string> = { name, email, phone, utr };
  const fieldSetters: Record<DonorField, (nextValue: string) => void> = {
    name: setName,
    email: setEmail,
    phone: setPhone,
    utr: setUtr,
  };

  return (
    <main className="min-h-screen bg-[#f5f7f2] px-4 py-12 text-[#173d31]">
      <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-2">
        <section className="flex flex-col justify-center">
          <p className="font-semibold text-amber-700">HSJA · GIVE WITH PURPOSE · सेवा और सहयोग</p>
          <h1 className="mt-4 text-5xl font-black leading-tight">A small act of giving. A lasting impact. / छोटा सहयोग, बड़ा बदलाव।</h1>
          <p className="mt-5 text-lg text-slate-600">Support education, women empowerment and community initiatives through a direct UPI bank transfer.</p>
          <div className="mt-8 grid grid-cols-3 gap-3">
            {["Education", "Empowerment", "Community"].map((item) => (
              <div key={item} className="rounded-xl bg-white p-4 text-center font-semibold shadow-sm">{item}</div>
            ))}
          </div>
        </section>

        <section className="rounded-3xl bg-white p-6 shadow-xl sm:p-8">
          <h2 className="text-2xl font-bold">Make a donation / दान करें</h2>
          <p className="mt-1 text-sm text-slate-500">Choose an amount, pay using the official bank QR or UPI ID, then submit your successful payment reference.</p>
          <div className="mt-5 grid grid-cols-4 gap-2">
            {["500", "1000", "2100", "5100"].map((preset) => (
              <button type="button" key={preset} onClick={() => setAmount(preset)} className={"rounded-xl border p-3 font-bold " + (amount === preset ? "border-emerald-800 bg-emerald-50" : "")}>₹{preset}</button>
            ))}
          </div>
          <label className="mt-4 block text-sm font-semibold">
            Custom amount
            <input type="number" min="1" max="1000000" value={amount} onChange={(event) => setAmount(event.target.value)} className="mt-1 w-full rounded-xl border p-3" />
          </label>

          <div className="mt-5 rounded-2xl bg-[#f5f7f2] p-4 text-center">
            <p className="font-bold">Official Union Bank QR</p>
            <Image src={BANK_QR} alt="Official Union Bank merchant QR for HSJA HINDWAN" width={320} height={320} unoptimized className="mx-auto my-3 h-auto w-full max-w-[320px]" />
            <p className="font-semibold">HSJA HINDWAN</p>
            <p className="select-all break-all font-mono">{UPI}</p>
            <p className="mt-2 text-sm">For QR or direct UPI ID payment, enter ₹{validAmount ? value.toLocaleString("en-IN") : "—"} manually. Confirm the recipient name before paying.</p>
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              {validAmount ? (
                <a href={upiIntent} className="inline-flex w-full items-center justify-center rounded-full bg-emerald-900 px-5 py-3 font-bold text-white">Open UPI app · Pay ₹{value.toLocaleString("en-IN")}</a>
              ) : (
                <button type="button" disabled className="w-full rounded-full bg-emerald-900 px-5 py-3 font-bold text-white opacity-50">Enter a valid donation amount</button>
              )}
              <button type="button" onClick={() => void copyUpi()} className="rounded-full bg-emerald-900 px-5 py-3 font-bold text-white">Copy UPI ID</button>
              <a href={BANK_QR} download="HSJA-Union-Bank-QR.svg" className="rounded-full border border-emerald-900 px-5 py-3 font-bold">Download QR</a>
            </div>
            <p role="status" className="mt-2 text-sm">{copyMessage}</p>
            <p className="mt-2 text-xs text-slate-600">Open UPI app on your phone to initiate payment. If your app or bank rejects website-initiated payments, copy the UPI ID and pay directly in the app, or scan the official bank QR. Check your bank status before retrying a failed or pending payment.</p>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {donorFields.map(({ key, label }) => (
              <label key={key} className="text-sm font-semibold">
                {label}
                <input value={fieldValues[key]} onChange={(event) => fieldSetters[key](event.target.value)} className="mt-1 w-full rounded-xl border p-3" />
              </label>
            ))}
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <label className="text-sm font-semibold">PAN (optional)<input value={pan} onChange={(event) => setPan(event.target.value.toUpperCase())} maxLength={10} className="mt-1 w-full rounded-xl border p-3" /></label>
            <label className="text-sm font-semibold">Address (optional)<input value={address} onChange={(event) => setAddress(event.target.value)} maxLength={500} className="mt-1 w-full rounded-xl border p-3" /></label>
          </div>
          <label className="mt-3 block text-sm font-semibold">
            Purpose
            <select value={purpose} onChange={(event) => setPurpose(event.target.value)} className="mt-1 w-full rounded-xl border p-3">
              <option value="GENERAL">General</option>
              <option value="EDUCATION">Education</option>
              <option value="WOMEN_EMPOWERMENT">Women empowerment</option>
              <option value="COMMUNITY">Community</option>
            </select>
          </label>
          <label className="mt-3 flex gap-2 text-sm"><input type="checkbox" checked={anonymous} onChange={(event) => setAnonymous(event.target.checked)} /> Keep my name anonymous</label>
          {error && <p role="alert" className="mt-3 rounded bg-red-50 p-3 text-red-700">{error}</p>}
          <button type="button" disabled={busy || !validAmount} onClick={() => void submit()} className="mt-5 w-full rounded-full bg-amber-500 p-4 font-bold disabled:opacity-50">{busy ? "Submitting…" : "Submit UPI reference"}</button>
          <p className="mt-3 text-xs text-slate-500">A submitted UTR is not proof of payment. HSJA verifies the bank credit manually before issuing an acknowledgement. No tax exemption is represented.</p>
        </section>
      </div>
    </main>
  );
}
