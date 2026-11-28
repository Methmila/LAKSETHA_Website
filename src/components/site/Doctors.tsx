import { CalendarClock, GraduationCap, MapPin } from "lucide-react";

import { Button } from "@/components/ui/button";
import { DAYS, type Center, type Day, type Doctor } from "@/data/clinicData";
import { formatSession } from "@/lib/clinic";
import { WhatsAppIcon } from "./icons";
import { FilterSelect, Pill, SectionHeading } from "./SectionHeading";

function initials(name: string): string {
  return name
    .replace(/^Dr\.?\s*/i, "")
    .split(/\s+/)
    .map((part) => part.charAt(0))
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function Doctors({
  doctors,
  channelingCenters,
  specialties,
  centerId,
  specialty,
  day,
  onCenterChange,
  onSpecialtyChange,
  onDayChange,
  onBook,
  onClear,
}: {
  doctors: Doctor[];
  channelingCenters: Center[];
  specialties: string[];
  centerId: string | undefined;
  specialty: string | undefined;
  day: Day | undefined;
  onCenterChange: (centerId: string | undefined) => void;
  onSpecialtyChange: (specialty: string | undefined) => void;
  onDayChange: (day: Day | undefined) => void;
  onBook: (doctor: Doctor) => void;
  onClear: () => void;
}) {
  const centerLabel = (id: string) => {
    const center = channelingCenters.find((c) => c.id === id);
    return center ? `${center.name}, ${center.city}` : id;
  };

  return (
    <section id="doctors" className="bg-background py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading eyebrow="Doctor channeling" title="Visiting Doctors & Channeling Timetables">
          Find a specialist by center, specialty or day, then reserve your number on WhatsApp.
        </SectionHeading>

        <div className="mt-8 rounded-2xl border border-border bg-secondary p-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <FilterSelect
              id="doctor-center"
              label="Channeling Center"
              value={centerId ?? ""}
              onChange={(v) => onCenterChange(v || undefined)}
            >
              <option value="">All channeling centers</option>
              {channelingCenters.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} — {c.city}
                </option>
              ))}
            </FilterSelect>
            <FilterSelect
              id="doctor-specialty"
              label="Medical Specialty"
              value={specialty ?? ""}
              onChange={(v) => onSpecialtyChange(v || undefined)}
            >
              <option value="">All specialties</option>
              {specialties.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </FilterSelect>
          </div>
          <div className="mt-4 min-w-0">
            <p className="mb-1.5 text-sm font-medium text-foreground" id="doctor-day-label">
              Day of the Week
            </p>
            <div
              role="group"
              aria-labelledby="doctor-day-label"
              className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1"
            >
              <Pill active={!day} onClick={() => onDayChange(undefined)}>
                All Days
              </Pill>
              {DAYS.map((d) => (
                <Pill key={d.id} active={day === d.id} onClick={() => onDayChange(d.id)}>
                  {d.label}
                </Pill>
              ))}
            </div>
          </div>
        </div>

        <p className="mt-6 text-sm text-muted-foreground" aria-live="polite">
          {doctors.length === 1 ? "1 doctor found" : `${doctors.length} doctors found`}
        </p>

        {doctors.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-dashed border-border p-10 text-center">
            <p className="text-base font-medium text-foreground">
              No doctors are scheduled for this selection.
            </p>
            <Button variant="soft" className="mt-4" onClick={onClear}>
              Show all doctors
            </Button>
          </div>
        ) : (
          <ul className="mt-4 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {doctors.map((doctor) => (
              <li
                key={doctor.id}
                className="flex flex-col rounded-2xl border border-border bg-card p-6 shadow-card"
              >
                <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4">
                  <span
                    className="grid size-14 place-items-center rounded-2xl bg-brand-gradient font-display text-lg font-semibold text-primary-foreground"
                    aria-hidden="true"
                  >
                    {initials(doctor.name)}
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-lg font-semibold leading-snug text-foreground">
                      {doctor.name}
                    </h3>
                    <p className="mt-1 inline-block rounded-full bg-accent px-2.5 py-0.5 text-xs font-semibold text-accent-foreground">
                      {doctor.specialty}
                    </p>
                  </div>
                </div>

                <p className="mt-4 flex items-start gap-2 text-sm text-muted-foreground">
                  <GraduationCap className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                  <span className="min-w-0">{doctor.qualifications}</span>
                </p>

                <ul className="mt-4 grid gap-3 border-t border-border pt-4">
                  {doctor.sessions.map((session) => {
                    const highlighted =
                      (!!centerId || !!day) &&
                      (!centerId || session.centerId === centerId) &&
                      (!day || session.days.includes(day));
                    return (
                      <li
                        key={`${session.centerId}-${session.time}-${session.days.join("-")}`}
                        className={
                          "rounded-xl p-3 text-sm " +
                          (highlighted ? "bg-accent" : "bg-secondary")
                        }
                      >
                        <p className="flex items-start gap-2 font-medium text-foreground">
                          <MapPin className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                          <span className="min-w-0">{centerLabel(session.centerId)}</span>
                        </p>
                        <p className="mt-1.5 flex items-start gap-2 text-muted-foreground">
                          <CalendarClock
                            className="mt-0.5 size-4 shrink-0 text-primary"
                            aria-hidden="true"
                          />
                          <span className="min-w-0">{formatSession(session)}</span>
                        </p>
                      </li>
                    );
                  })}
                </ul>

                <div className="mt-auto pt-6">
                  <Button
                    variant="whatsapp"
                    className="h-11 w-full"
                    aria-label={`Book ${doctor.name} via WhatsApp`}
                    onClick={() => onBook(doctor)}
                  >
                    <WhatsAppIcon />
                    Book via WhatsApp
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
