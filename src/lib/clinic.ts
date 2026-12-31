import {
  DAYS,
  type Center,
  type CenterType,
  type Day,
  type Doctor,
  type DoctorSession,
} from "@/data/clinicData";

export function getCities(list: Center[]): string[] {
  return [...new Set(list.map((c) => c.city))].sort();
}

export function getSpecialties(list: Doctor[]): string[] {
  return [...new Set(list.map((d) => d.specialty))].sort();
}

export function channelingCenters(list: Center[]): Center[] {
  return list.filter((c) => c.type === "channeling" || c.type === "both");
}

export function diagnosticCenters(list: Center[]): Center[] {
  return list.filter((c) => c.type === "diagnostic" || c.type === "both");
}

export function filterCenters(
  list: Center[],
  filters: { type?: CenterType | undefined; city?: string | undefined },
): Center[] {
  return list.filter((c) => {
    const matchType =
      !filters.type ||
      c.type === filters.type ||
      (filters.type === "channeling" && c.type === "both") ||
      (filters.type === "diagnostic" && c.type === "both");
    const matchCity = !filters.city || c.city === filters.city;
    return matchType && matchCity;
  });
}

/** Doctors who hold at least one session at the given center. */
export function doctorsAtCenter(list: Doctor[], centerId: string): Doctor[] {
  return list.filter((d) => d.sessions.some((s) => s.centerId === centerId));
}

/**
 * A doctor matches when the specialty matches and a single session satisfies
 * both the center and the day filter (so "Kandy on Monday" never matches a
 * doctor who is in Kandy on Saturday and elsewhere on Monday).
 */
export function filterDoctors(
  list: Doctor[],
  filters: {
    centerId?: string | undefined;
    specialty?: string | undefined;
    day?: Day | undefined;
  },
): Doctor[] {
  return list.filter(
    (d) =>
      (!filters.specialty || d.specialty === filters.specialty) &&
      d.sessions.some(
        (s) =>
          (!filters.centerId || s.centerId === filters.centerId) &&
          (!filters.day || s.days.includes(filters.day)),
      ),
  );
}

/** ["monday", "thursday"] -> "Monday & Thursday" */
export function formatDays(days: Day[]): string {
  const labels = DAYS.filter((d) => days.includes(d.id)).map((d) => d.label);
  if (labels.length <= 1) return labels.join("");
  return `${labels.slice(0, -1).join(", ")} & ${labels[labels.length - 1] ?? ""}`;
}

/** "Monday & Thursday: 4:00 PM – 6:30 PM" */
export function formatSession(session: DoctorSession): string {
  return `${formatDays(session.days)}: ${session.time}`;
}