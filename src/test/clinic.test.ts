import { describe, expect, it } from "vitest";

import { centers, doctors } from "@/data/clinicData";
import {
  channelingCenters,
  doctorsAtCenter,
  filterCenters,
  filterDoctors,
  formatSession,
} from "@/lib/clinic";
import { buildChannelingMessage, buildTestMessage, whatsappUrl } from "@/lib/whatsapp";

describe("center filters", () => {
  it("shows only blood collection points when that type is chosen", () => {
    const result = filterCenters(centers, { type: "collection" });
    expect(result.length).toBeGreaterThan(0);
    expect(result.every((c) => c.type === "collection")).toBe(true);
  });

  it("narrows by city", () => {
    expect(filterCenters(centers, { city: "Kandy" }).map((c) => c.id)).toEqual(["kandy"]);
  });
});

describe("doctor filters", () => {
  it("offers only the doctors who visit the selected center", () => {
    const ids = doctorsAtCenter(doctors, "kandy").map((d) => d.id);
    expect(ids).toContain("dr-fathima-rizwan");
    expect(ids).not.toContain("dr-shanika-fernando");
  });

  it("matches center and day on the same session", () => {
    // Dr. Nimal Perera is in Colombo on Monday but in Kandy only on Saturday.
    const kandyMonday = filterDoctors(doctors, { centerId: "kandy", day: "monday" });
    expect(kandyMonday.map((d) => d.id)).toEqual(["dr-kasun-jayawardena"]);
  });

  it("filters by specialty", () => {
    expect(filterDoctors(doctors, { specialty: "Cardiologist" }).map((d) => d.id)).toEqual([
      "dr-shanika-fernando",
    ]);
  });

  it("every session points at a channeling center", () => {
    const ids = channelingCenters(centers).map((c) => c.id);
    for (const doctor of doctors) {
      for (const session of doctor.sessions) expect(ids).toContain(session.centerId);
    }
  });

  it("writes visiting days and time as 'Monday & Thursday: 4:00 PM – 6:30 PM'", () => {
    expect(
      formatSession({ centerId: "colombo-main", days: ["monday", "thursday"], time: "4:00 PM – 6:30 PM" }),
    ).toBe("Monday & Thursday: 4:00 PM – 6:30 PM");
  });
});

describe("WhatsApp booking message", () => {
  it("carries the doctor, specialty, branch, date and patient for channeling", () => {
    const message = buildChannelingMessage({
      patientName: "Kamal Silva",
      centerName: "Main Lab & Channeling Center (Colombo)",
      doctorName: "Dr. Shanika Fernando",
      specialty: "Cardiologist",
      date: "Friday, 4 December 2026",
    });
    for (const part of [
      "Doctor Channeling Request",
      "Kamal Silva",
      "Main Lab & Channeling Center (Colombo)",
      "Dr. Shanika Fernando",
      "Cardiologist",
      "Friday, 4 December 2026",
    ]) {
      expect(message).toContain(part);
    }
  });

  it("carries the location, test, date and patient for a blood test", () => {
    const message = buildTestMessage({
      patientName: "Kamal Silva",
      location: "Home Visit",
      testName: "Lipid Profile",
      date: "Friday, 4 December 2026",
    });
    for (const part of ["Kamal Silva", "Home Visit", "Lipid Profile", "Friday, 4 December 2026"]) {
      expect(message).toContain(part);
    }
  });

  it("opens wa.me with the number and the encoded message", () => {
    expect(whatsappUrl("Hello & welcome\nLine 2", "+94 70 000 0000")).toBe(
      "https://wa.me/94700000000?text=Hello%20%26%20welcome%0ALine%202",
    );
  });
});
