import { createHmac, timingSafeEqual } from "node:crypto";

export const sandboxAmount = "100.00";
export const sandboxPurposes = ["FEE_TEST", "DONATION_TEST"] as const;
export const sandboxEvents = ["payment.succeeded", "payment.failed"] as const;
export function providerId(value: unknown): value is string {
  return typeof value === "string" && /^\d{5,30}$/.test(value);
}
export function accountId(value: unknown): string | null {
  if (providerId(value)) return value;
  return typeof value === "number" && Number.isSafeInteger(value) && providerId(String(value)) ? String(value) : null;
}
export function amountMatches(value: unknown) {
  return (typeof value === "string" && /^100(?:\.0{1,2})?$/.test(value)) || value === 100;
}
export function asObject(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : null;
}
export function sessionSnapshot(value: unknown, expectedId: string, reference: string) {
  const s = asObject(value);
  if (!s || s.payments_session_id !== expectedId || s.reference_number !== reference || s.currency !== "INR" || !amountMatches(s.amount)) return null;
  const status = typeof s.status === "string" && ["created", "pending", "failed", "expired", "cancelled", "canceled", "succeeded"].includes(s.status) ? s.status : "unreported";
  const candidates = Array.isArray(s.payments) ? s.payments.map(asObject).filter(p => p?.status === "succeeded") : [];
  const id = candidates.length === 1 ? candidates[0]?.payment_id : null;
  return { status, paymentId: status === "succeeded" && providerId(id) ? id : null };
}
export function verifiedPayment(value: unknown, sessionId: string, paymentId: string, reference: string) {
  const p = asObject(value);
  return !!p && p.payment_id === paymentId && p.payments_session_id === sessionId && p.reference_number === reference && p.currency === "INR" && p.status === "succeeded" && amountMatches(p.amount) && amountMatches(p.amount_captured) && [0, "0", "0.0", "0.00"].includes(p.amount_refunded as string | number);
}
export function validWebhookSignature(raw: Uint8Array, header: string, key: string, now = Date.now()) {
  if (!key || header.length > 256 || raw.length > 131072) return false;
  const parts = header.split(",").map(x => x.trim());
  const t = parts.filter(x => /^t=\d{13}$/.test(x));
  const v = parts.filter(x => /^v=[a-f0-9]{64}$/i.test(x));
  if (parts.length !== 2 || t.length !== 1 || v.length !== 1) return false;
  const timestamp = t[0].slice(2);
  if (Math.abs(now - Number(timestamp)) > 600000) return false;
  const expected = createHmac("sha256", key).update(timestamp + ".").update(raw).digest();
  return timingSafeEqual(expected, Buffer.from(v[0].slice(2), "hex"));
}
export function parseSandboxEvent(value: unknown, account: string) {
  const e = asObject(value);
  if (!e || e.live_mode !== false || accountId(e.account_id) !== account || !providerId(e.event_id_str)) return null;
  if (e.event_type !== "payment.succeeded" && e.event_type !== "payment.failed") return null;
  const p = asObject(asObject(e.event_object)?.payment);
  if (!p || !providerId(p.payments_session_id) || !providerId(p.payment_id) || p.currency !== "INR" || !amountMatches(p.amount)) return null;
  return { eventId: e.event_id_str, type: e.event_type, sessionId: p.payments_session_id, paymentId: p.payment_id };
}
