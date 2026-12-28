/** UTC instant corresponding to 00:00 on the current India calendar month's first day. */
export function indiaMonthStart(now = new Date()) {
  const india = new Date(now.getTime() + 330 * 60 * 1000);
  return new Date(Date.UTC(india.getUTCFullYear(), india.getUTCMonth(), 1) - 330 * 60 * 1000);
}
