import {
  fetchCenters,
  fetchDiagnosticTests,
  fetchDoctorsWithSchedules,
} from "./backendApi";
import {
  centers as fallbackCenters,
  doctors as fallbackDoctors,
  testCategories as fallbackTestCategories,
  type Center,
  type CenterType,
  type Day,
  type Doctor,
  type DoctorSession,
  type TestCategory,
} from "../data/clinicData";

const VALID_DAYS = new Set<Day>([
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
]);

function normalizeCenterType(type?: string | null): CenterType {
  if (type === "both") return "both";
  if (type === "collection") return "collection";
  if (type === "diagnostic") return "diagnostic";
  return "channeling";
}

export interface LiveClinicData {
  centers: Center[];
  doctors: Doctor[];
  testCategories: TestCategory[];
}

export async function loadLiveClinicData(): Promise<LiveClinicData> {
  const [centersRes, doctorsRes, testsRes] = await Promise.allSettled([
    fetchCenters(),
    fetchDoctorsWithSchedules(),
    fetchDiagnosticTests(),
  ]);

  // 1. Map Centers
  let mappedCenters: Center[] = fallbackCenters;
  if (centersRes.status === "fulfilled" && centersRes.value.length > 0) {
    mappedCenters = centersRes.value
      .filter((c) => c.is_active)
      .map((c) => ({
        id: c.id,
        name: c.name,
        type: normalizeCenterType(c.type),
        city: c.city,
        address: c.address,
        hours: c.open_hours,
        phone: c.phone,
        mapsUrl:
          c.maps_url ||
          `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${c.name} ${c.address} ${c.city}`)}`,
        whatsappNumber: c.whatsapp,
      }));
  }

  // 2. Map Doctors & Group Schedules by Center + Time Slot
  let mappedDoctors: Doctor[] = fallbackDoctors;
  if (doctorsRes.status === "fulfilled" && doctorsRes.value.length > 0) {
    mappedDoctors = doctorsRes.value
      .filter((d) => d.is_active)
      .map((d) => {
        const sessionMap = new Map<string, DoctorSession>();

        for (const s of d.doctor_schedules ?? []) {
          if (!s.is_active) continue;
          const dayKey = s.day_of_week.toLowerCase() as Day;
          if (!VALID_DAYS.has(dayKey)) continue;

          const timeSlot = `${s.start_time} – ${s.end_time}`;
          const groupKey = `${s.center_id}__${timeSlot}`;

          const existing = sessionMap.get(groupKey);
          if (existing) {
            if (!existing.days.includes(dayKey)) {
              existing.days.push(dayKey);
            }
          } else {
            sessionMap.set(groupKey, {
              centerId: s.center_id,
              days: [dayKey],
              time: timeSlot,
            });
          }
        }

        return {
          id: d.id,
          name: d.name,
          specialty: d.specialty,
          qualifications: d.qualifications || "",
          gender: d.gender === "female" ? "female" : "male",
          imageUrl: d.image_url,
          sessions: Array.from(sessionMap.values()),
        };
      });
  }

  // 3. Map Diagnostic Tests Grouped by Category
  let mappedCategories: TestCategory[] = fallbackTestCategories;
  if (testsRes.status === "fulfilled" && testsRes.value.length > 0) {
    const categoryMap = new Map<string, TestCategory>();

    for (const t of testsRes.value) {
      if (!t.is_active) continue;
      const catName = t.category || "Diagnostic Tests";
      const catId = catName.toLowerCase().replace(/[^a-z0-9]+/g, "-");
      const codeMatch = `${t.description || ""} ${t.preparation || ""}`.match(
        /(?:code\s*:?\s*|#)([A-Za-z0-9-]+)/i,
      );

      if (!categoryMap.has(catName)) {
        categoryMap.set(catName, {
          id: catId,
          name: catName,
          description: "Laboratory diagnostic testing service.",
          tests: [],
        });
      }

      categoryMap.get(catName)!.tests.push({
        id: t.id,
        name: t.name,
        code: codeMatch?.[1] || null,
        description: t.description,
        preparation: t.preparation,
        priceLkr: t.price_lkr,
        homeVisitAvailable: t.home_visit_available,
        note: t.preparation || "No special preparation needed",
      });
    }

    if (categoryMap.size > 0) {
      mappedCategories = Array.from(categoryMap.values());
    }
  }

  return {
    centers: mappedCenters,
    doctors: mappedDoctors,
    testCategories: mappedCategories,
  };
}
