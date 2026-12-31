import { useState } from "react";
import { Calendar, GraduationCap, MapPin, RotateCcw } from "lucide-react";

import { DAYS, type Center, type Day, type Doctor } from "@/data/clinicData";
import { formatSession } from "@/lib/clinic";
import { useLanguage, type TranslationKey } from "@/lib/i18n";
import { useIsMobile } from "@/hooks/use-mobile";
import { WhatsAppIcon } from "./icons";
import { SectionHeading } from "./SectionHeading";

function MaleDoctorAvatar() {
  return (
    <div
      aria-label="Male Doctor"
      className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-teal-50 text-teal-700 border border-teal-200/80"
    >
      <svg
        viewBox="0 0 64 64"
        className="size-10"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="32" cy="22" r="11" fill="currentColor" opacity="0.9" />
        <path
          d="M22 18c1-5 5-8 10-8s9 3 10 8c-2-2-6-3-10-3s-8 1-10 3Z"
          fill="currentColor"
        />
        <path
          d="M14 54c0-9.941 8.059-17 18-17s18 7.059 18 17"
          fill="currentColor"
          opacity="0.85"
        />
        <path
          d="M26 38l6 8 6-8"
          stroke="#ffffff"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

function FemaleDoctorAvatar() {
  return (
    <div
      aria-label="Female Doctor"
      className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-teal-700 border border-teal-200/80"
    >
      <svg
        viewBox="0 0 64 64"
        className="size-10"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M19 29c0-9 5.5-17 13-17s13 8 13 17c0 4-1 7-2 9H21c-1-2-2-5-2-9Z"
          fill="currentColor"
          opacity="0.7"
        />
        <circle cx="32" cy="23" r="10" fill="currentColor" />
        <path
          d="M14 54c0-9.941 8.059-17 18-17s18 7.059 18 17"
          fill="currentColor"
          opacity="0.85"
        />
        <path
          d="M27 38.5c2.5 3 7.5 3 10 0"
          stroke="#ffffff"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

function DoctorAvatar({ doctor }: { doctor: Doctor }) {
  const [imgFailed, setImgFailed] = useState(false);

  if (doctor.imageUrl && !imgFailed) {
    return (
      <img
        src={doctor.imageUrl}
        alt={doctor.name}
        onError={() => setImgFailed(true)}
        className="size-14 shrink-0 rounded-2xl border border-border object-cover shadow-xs"
      />
    );
  }

  return doctor.gender === "female" ? (
    <FemaleDoctorAvatar />
  ) : (
    <MaleDoctorAvatar />
  );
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
  onClear,
  onBook,
}: {
  doctors: Doctor[];
  channelingCenters: Center[];
  specialties: string[];
  centerId: string | undefined;
  specialty: string | undefined;
  day: Day | undefined;
  onCenterChange: (center: string | undefined) => void;
  onSpecialtyChange: (specialty: string | undefined) => void;
  onDayChange: (day: Day | undefined) => void;
  onClear: () => void;
  onBook: (doctor: Doctor) => void;
}) {
  const { t } = useLanguage();
  const isMobile = useIsMobile();
  const [showAll, setShowAll] = useState(false);
  const hasFilters = Boolean(centerId || specialty || day);
  const renderedDoctors = !showAll
    ? doctors.slice(0, isMobile ? 2 : 4)
    : doctors;

  return (
    <section id="doctors" className="px-3 py-10 sm:px-6 sm:py-14 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          eyebrow={t("doctors.eyebrow")}
          title={t("doctors.title")}
        >
          {t("doctors.subtitle")}
        </SectionHeading>
        <div className="mt-4 flex md:hidden">
          <a
            href="#booking"
            className="rounded-xl border border-primary/20 bg-white/65 px-4 py-2 text-sm font-semibold text-primary"
          >
            Book / Inquiry
          </a>
        </div>

        {/* Filter Controls */}
        <div className="glass-card mt-8 p-4 sm:p-6">
          <div className="grid gap-3 sm:grid-cols-2">
            <select
              aria-label="Filter by channeling center"
              value={centerId ?? ""}
              onChange={(e) => onCenterChange(e.target.value || undefined)}
              className="h-11 w-full rounded-xl border border-white/70 bg-white/65 px-3.5 text-sm font-medium text-foreground shadow-2xs focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="">{t("doctors.allCenters")}</option>
              {channelingCenters.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} — {c.city}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by specialty"
              value={specialty ?? ""}
              onChange={(e) => onSpecialtyChange(e.target.value || undefined)}
              className="h-11 w-full rounded-xl border border-white/70 bg-white/65 px-3.5 text-sm font-medium text-foreground shadow-2xs focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="">{t("doctors.allSpecialties")}</option>
              {specialties.map((spec) => (
                <option key={spec} value={spec}>
                  {spec}
                </option>
              ))}
            </select>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="mb-2 block text-xs font-semibold text-muted-foreground">
                {t("doctors.dayLabel")}
              </span>
              <div className="flex max-w-full gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                <button
                  type="button"
                  onClick={() => onDayChange(undefined)}
                  className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    !day
                      ? "bg-primary text-primary-foreground shadow-2xs"
                      : "border border-border bg-background text-foreground hover:bg-secondary"
                  }`}
                >
                  {t("doctors.allDays")}
                </button>
                {DAYS.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => onDayChange(day === d.id ? undefined : d.id)}
                    className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                      day === d.id
                        ? "bg-primary text-primary-foreground shadow-2xs"
                        : "border border-border bg-background text-foreground hover:bg-secondary"
                    }`}
                  >
                    {t(`day.${d.id}` as TranslationKey)}
                  </button>
                ))}
              </div>
            </div>

            {hasFilters && (
              <button
                type="button"
                onClick={onClear}
                className="inline-flex cursor-pointer items-center gap-1.5 self-end rounded-xl border border-border bg-background px-3 py-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground"
              >
                <RotateCcw className="size-3.5" />
                {t("doctors.reset")}
              </button>
            )}
          </div>
        </div>

        {/* Result Count */}
        <p className="mt-6 text-sm font-medium text-muted-foreground">
          {doctors.length}{" "}
          {doctors.length === 1
            ? t("doctors.foundOne")
            : t("doctors.foundMany")}
        </p>

        {/* Doctor Cards Grid (Doctor details remain in English as entered) */}
        {doctors.length > 0 ? (
          <>
            <div className="mt-4 grid gap-6 md:grid-cols-2">
              {renderedDoctors.map((doctor) => {
                const relevantSessions = centerId
                  ? doctor.sessions.filter((s) => s.centerId === centerId)
                  : doctor.sessions;

                return (
                  <article
                    key={doctor.id}
                    className="glass-card flex flex-col justify-between p-6 transition-all hover:border-primary/30 hover:shadow-card"
                  >
                    <div>
                      <div className="flex items-center gap-4">
                        <DoctorAvatar doctor={doctor} />
                        <div className="min-w-0">
                          <h3 className="truncate text-lg font-bold text-foreground">
                            {doctor.name}
                          </h3>
                          <span className="mt-1 inline-block rounded-full bg-primary/10 px-3 py-0.5 text-xs font-semibold text-primary">
                            {doctor.specialty}
                          </span>
                        </div>
                      </div>

                      {doctor.qualifications && (
                        <div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
                          <GraduationCap className="size-4 shrink-0 text-primary" />
                          <span>{doctor.qualifications}</span>
                        </div>
                      )}

                      <hr className="my-4 border-border/70" />

                      <div className="space-y-2.5">
                        {relevantSessions.length > 0 ? (
                          relevantSessions.map((session, idx) => {
                            const center = channelingCenters.find(
                              (c) => c.id === session.centerId,
                            );
                            return (
                              <div
                                key={`${session.centerId}-${idx}`}
                                className="rounded-2xl border border-white/70 bg-white/55 p-3.5 text-sm"
                              >
                                <div className="flex items-start gap-2 font-semibold text-foreground">
                                  <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
                                  <span>
                                    {center
                                      ? `${center.name}, ${center.city}`
                                      : "Channeling Center"}
                                  </span>
                                </div>
                                <div className="mt-1.5 flex items-start gap-2 text-xs text-muted-foreground">
                                  <Calendar className="mt-0.5 size-3.5 shrink-0 text-primary" />
                                  <span>{formatSession(session)}</span>
                                </div>
                              </div>
                            );
                          })
                        ) : (
                          <div className="rounded-2xl bg-secondary/50 p-3 text-xs text-muted-foreground">
                            {t("doctors.tba")}
                          </div>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onBook(doctor)}
                      className="mt-5 flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-emerald-700"
                    >
                      <WhatsAppIcon className="size-4" />
                      {t("doctors.bookBtn")}
                    </button>
                  </article>
                );
              })}
            </div>
            {doctors.length > (isMobile ? 2 : 4) ? (
              <button
                type="button"
                onClick={() => setShowAll((value) => !value)}
                className="mt-5 w-full rounded-xl border border-primary/20 bg-white/65 px-4 py-3 text-sm font-semibold text-primary"
              >
                {showAll
                  ? t("compact.showLess")
                  : `${t("compact.viewAll")} (${doctors.length})`}
              </button>
            ) : null}
          </>
        ) : (
          <div className="glass-card mt-4 p-10 text-center">
            <p className="text-sm text-muted-foreground">
              {t("doctors.empty")}
            </p>
            <button
              type="button"
              onClick={onClear}
              className="mt-3 inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-primary/10 px-4 py-2 text-xs font-semibold text-primary hover:bg-primary/15"
            >
              {t("doctors.showAll")}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
