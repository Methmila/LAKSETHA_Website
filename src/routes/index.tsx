import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";

import { About } from "@/components/site/About";
import { Booking, EMPTY_BOOKING, type BookingState } from "@/components/site/Booking";
import { Centers } from "@/components/site/Centers";
import { Doctors } from "@/components/site/Doctors";
import { Footer, FloatingWhatsApp } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { Hero } from "@/components/site/Hero";
import { Tests } from "@/components/site/Tests";
import {
  DAYS,
  HOME_VISIT_ID,
  centers as fallbackCenters,
  doctors as fallbackDoctors,
  testCategories as fallbackTestCategories,
  type Center,
  type CenterType,
  type Day,
  type Doctor,
  type TestCategory,
} from "@/data/clinicData";
import {
  channelingCenters,
  filterCenters,
  filterDoctors,
  getCities,
  getSpecialties,
} from "@/lib/clinic";
import { loadLiveClinicData } from "@/lib/clinicAdapter";

interface HomeSearch {
  type?: CenterType;
  city?: string;
  center?: string;
  specialty?: string;
  day?: Day;
}

type HomeSearchPatch = { [K in keyof HomeSearch]?: HomeSearch[K] | undefined };

function cleanSearch(values: HomeSearchPatch): HomeSearch {
  const next: HomeSearch = {};
  if (values.type) next.type = values.type;
  if (values.city) next.city = values.city;
  if (values.center) next.center = values.center;
  if (values.specialty) next.specialty = values.specialty;
  if (values.day) next.day = values.day;
  return next;
}

const TITLE = "Laksetha Diagnostic Service | Lab Tests & Doctor Channeling in Sri Lanka";
const DESCRIPTION =
  "Accurate laboratory testing, home-visit blood collection and specialist doctor channeling. Find a center, see doctor timetables and book on WhatsApp.";

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): HomeSearch => {
    const text = (key: string) => {
      const value = search[key];
      return typeof value === "string" && value ? value : undefined;
    };
    const type = text("type");
    const day = text("day");
    return cleanSearch({
      type:
        type === "channeling" ||
        type === "collection" ||
        type === "both" ||
        type === "diagnostic"
          ? type
          : undefined,
      city: text("city"),
      center: text("center"),
      specialty: text("specialty"),
      day: DAYS.find((d) => d.id === day)?.id,
    });
  },
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function scrollToSection(id: string) {
  requestAnimationFrame(() => {
    document.getElementById(id)?.scrollIntoView({ block: "start" });
  });
}

function Index() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [booking, setBooking] = useState<BookingState>(EMPTY_BOOKING);

  const [centers, setCenters] = useState<Center[]>(fallbackCenters);
  const [doctors, setDoctors] = useState<Doctor[]>(fallbackDoctors);
  const [testCategories, setTestCategories] = useState<TestCategory[]>(fallbackTestCategories);

  useEffect(() => {
    let active = true;
    loadLiveClinicData().then((live) => {
      if (!active) return;
      setCenters(live.centers);
      setDoctors(live.doctors);
      setTestCategories(live.testCategories);
    });
    return () => {
      active = false;
    };
  }, []);

  const updateSearch = (patch: HomeSearchPatch) => {
    void navigate({
      to: ".",
      search: (prev) => cleanSearch({ ...prev, ...patch }),
      replace: true,
      resetScroll: false,
    });
  };

  const channeling = channelingCenters(centers);
  const centerId = channeling.some((c) => c.id === search.center) ? search.center : undefined;

  const visibleCenters = filterCenters(centers, { type: search.type, city: search.city });
  const visibleDoctors = filterDoctors(doctors, {
    centerId,
    specialty: search.specialty,
    day: search.day,
  });

  const bookDoctor = (doctor: Doctor) => {
    const session =
      doctor.sessions.find((s) => s.centerId === centerId) ?? doctor.sessions[0];
    setBooking((prev) => ({
      ...prev,
      mode: "channeling",
      centerId: session?.centerId ?? "",
      doctorId: doctor.id,
    }));
    scrollToSection("booking");
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <main>
        <Hero />
        <About />
        <Centers
          centers={visibleCenters}
          cities={getCities(centers)}
          type={search.type}
          city={search.city}
          onTypeChange={(type) => updateSearch({ type })}
          onCityChange={(city) => updateSearch({ city })}
          onClear={() => updateSearch({ type: undefined, city: undefined })}
          onViewDoctors={(id) => {
            updateSearch({ center: id, specialty: undefined, day: undefined });
            scrollToSection("doctors");
          }}
        />
        <Doctors
          doctors={visibleDoctors}
          channelingCenters={channeling}
          specialties={getSpecialties(doctors)}
          centerId={centerId}
          specialty={search.specialty}
          day={search.day}
          onCenterChange={(center) => updateSearch({ center })}
          onSpecialtyChange={(specialty) => updateSearch({ specialty })}
          onDayChange={(day) => updateSearch({ day })}
          onClear={() => updateSearch({ center: undefined, specialty: undefined, day: undefined })}
          onBook={bookDoctor}
        />
        <Tests
          categories={testCategories}
          onBookTest={(testId) => {
            setBooking((prev) => ({ ...prev, mode: "test", testId }));
            scrollToSection("booking");
          }}
          onHomeVisit={() => {
            setBooking((prev) => ({ ...prev, mode: "test", location: HOME_VISIT_ID }));
            scrollToSection("booking");
          }}
        />
        <Booking
          value={booking}
          onChange={setBooking}
          centers={centers}
          doctors={doctors}
          testCategories={testCategories}
        />
      </main>
      <Footer />
      <FloatingWhatsApp />
    </div>
  );
}