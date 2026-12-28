/** Pure date helpers shared by the public form and server-side validation. */
export function ageOnDate(dateOfBirth, referenceDate) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateOfBirth) || !/^\d{4}-\d{2}-\d{2}$/.test(referenceDate)) return null;
  const dob = new Date(`${dateOfBirth}T00:00:00.000Z`);
  const reference = new Date(`${referenceDate}T00:00:00.000Z`);
  if (!Number.isFinite(dob.getTime()) || !Number.isFinite(reference.getTime()) || dob.toISOString().slice(0, 10) !== dateOfBirth || reference.toISOString().slice(0, 10) !== referenceDate || dob > reference) return null;
  let age = reference.getUTCFullYear() - dob.getUTCFullYear();
  const beforeBirthday = reference.getUTCMonth() < dob.getUTCMonth() || (reference.getUTCMonth() === dob.getUTCMonth() && reference.getUTCDate() < dob.getUTCDate());
  if (beforeBirthday) age -= 1;
  return age;
}

export function isAgeEligible(dateOfBirth, referenceDate, minimumAge, maximumAge) {
  const age = ageOnDate(dateOfBirth, referenceDate);
  return age !== null && Number.isInteger(minimumAge) && Number.isInteger(maximumAge) && minimumAge >= 0 && maximumAge >= minimumAge && age >= minimumAge && age <= maximumAge;
}

/** Earliest and latest DOB values that satisfy an inclusive age range on the reference date. */
export function eligibleDobRange(referenceDate, minimumAge, maximumAge) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(referenceDate) || !Number.isInteger(minimumAge) || !Number.isInteger(maximumAge) || minimumAge < 0 || maximumAge < minimumAge) return null;
  const reference = new Date(`${referenceDate}T00:00:00.000Z`);
  if (!Number.isFinite(reference.getTime()) || reference.toISOString().slice(0, 10) !== referenceDate) return null;
  const shiftYears = (years) => {
    const result = new Date(reference);
    const month = result.getUTCMonth();
    result.setUTCFullYear(result.getUTCFullYear() - years);
    if (result.getUTCMonth() !== month) result.setUTCDate(0);
    return result;
  };
  const max = shiftYears(minimumAge).toISOString().slice(0, 10);
  const dayBefore = shiftYears(maximumAge + 1);
  dayBefore.setUTCDate(dayBefore.getUTCDate() + 1);
  return { min: dayBefore.toISOString().slice(0, 10), max };
}
