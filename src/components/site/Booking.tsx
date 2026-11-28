import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { format } from "date-fns";
import { FlaskConical, Stethoscope } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  HOME_VISIT_ID,
  HOME_VISIT_LABEL,
  type Center,
  type Doctor,
  type TestCategory,
} from "@/data/clinicData";
import { submitBookingAndGetWhatsAppUrl } from "@/lib/backendApi";
import { channelingCenters, doctorsAtCenter, formatSession } from "@/lib/clinic";
import {
  buildChannelingMessage,
  buildTestMessage,
  formatBookingDate,
  whatsappUrl,
} from "@/lib/whatsapp";
import { WhatsAppIcon } from "./icons";
import { SectionHeading } from "./SectionHeading";

export type BookingMode = "channeling" | "test";

export interface BookingState {
  mode: BookingMode;
  centerId: string;
  doctorId: string;
  location: string;
  testId: string;
  date: string;
  patientName: string;
}

export const EMPTY_BOOKING: BookingState = {
  mode: "channeling",
  centerId: "",
  doctorId: "",
  location: "",
  testId: "",
  date: "",
  patientName: "",
};

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const isUuid = (id?: string) => Boolean(id && UUID_REGEX.test(id));

const fieldClass =
  "h-12 w-full rounded-lg border border-input bg-background px-3 text-base text-foreground shadow-xs focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground aria-invalid:border-destructive";

function Field({
  id,
  label,
  error,
  hint,
  children,
}: {
  id: string;
  label: string;
  error: string | undefined;
  hint?: string | undefined;
  children: ReactNode;
}) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-foreground">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-sm font-medium text-destructive">
          {error}
        </p>
      ) : hint ? (
        <p className="mt-1.5 text-sm text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
}

export function Booking({
  value,
  onChange,
  centers,
  doctors,
  testCategories,
}: {
  value: BookingState;
  onChange: (next: BookingState) => void;
  centers: Center[];
  doctors: Doctor[];
  testCategories: TestCategory[];
}) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [lastRefCode, setLastRefCode] = useState<string | null>(null);
  const [minDate, setMinDate] = useState<string>();
  useEffect(() => setMinDate(format(new Date(), "yyyy-MM-dd")), []);

  const set = (patch: Partial<BookingState>) => {
    onChange({ ...value, ...patch });
    setErrors({});
  };

  const channeling = channelingCenters(centers);
  const availableDoctors = value.centerId ? doctorsAtCenter(doctors, value.centerId) : [];
  const center = channeling.find((c) => c.id === value.centerId);
  const doctor = availableDoctors.find((d) => d.id === value.doctorId);
  const doctorSessions = doctor?.sessions.filter((s) => s.centerId === value.centerId) ?? [];
  const allTests = testCategories.flatMap((c) => c.tests);
  const test = allTests.find((t) => t.id === value.testId);
  const locationCenter = centers.find((c) => c.id === value.location);
  const locationLabel =
    value.location === HOME_VISIT_ID
      ? "Home Visit"
      : locationCenter
        ? `${locationCenter.name} (${locationCenter.city})`
        : "";

  const dateLabel = value.date ? formatBookingDate(value.date) : "";
  const name = value.patientName.trim();
  const blank = "—";

  const message =
    value.mode === "channeling"
      ? buildChannelingMessage({
          patientName: name || blank,
          centerName: center ? `${center.name} (${center.city})` : blank,
          doctorName: doctor?.name ?? blank,
          specialty: doctor?.specialty ?? blank,
          date: dateLabel || blank,
        })
      : buildTestMessage({
          patientName: name || blank,
          location: locationLabel || blank,
          testName: test?.name ?? blank,
          date: dateLabel || blank,
        });

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const next: Record<string, string> = {};
    if (value.mode === "channeling") {
      if (!center) next["booking-center"] = "Please choose a channeling center.";
      if (!doctor) next["booking-doctor"] = "Please choose a doctor.";
    } else {
      if (!locationLabel) next["booking-location"] = "Please choose a center or home visit.";
      if (!test) next["booking-test"] = "Please choose a test.";
    }
    if (!value.date) next["booking-date"] = "Please choose a preferred date.";
    else if (minDate && value.date < minDate)
      next["booking-date"] = "Please choose today or a later date.";
    if (!name) next["booking-name"] = "Please enter the patient's name.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setSubmitting(true);
    setLastRefCode(null);

    try {
      const isHomeVisit = value.mode === "test" && value.location === HOME_VISIT_ID;
      const selectedCenter = value.mode === "channeling" ? center : locationCenter;

      const { referenceCode, whatsappUrl: liveWaUrl } = await submitBookingAndGetWhatsAppUrl({
        booking_type: value.mode,
        patient_name: name,
        center_id: selectedCenter && isUuid(selectedCenter.id) ? selectedCenter.id : null,
        center_name: selectedCenter ? `${selectedCenter.name} (${selectedCenter.city})` : undefined,
        center_whatsapp: selectedCenter?.whatsappNumber,
        is_home_visit: isHomeVisit,
        doctor_id: doctor && isUuid(doctor.id) ? doctor.id : null,
        doctor_name: doctor ? `${doctor.name} (${doctor.specialty})` : undefined,
        test_id: test && isUuid(test.id) ? test.id : null,
        test_name: test?.name,
        preferred_date: value.date,
      });

      setLastRefCode(referenceCode);
      window.open(liveWaUrl, "_blank", "noopener,noreferrer");
    } catch {
      // Fallback to direct WhatsApp link so patients are never blocked if offline
      window.open(whatsappUrl(message), "_blank", "noopener,noreferrer");
    } finally {
      setSubmitting(false);
    }
  };

  const invalid = (id: string) =>
    errors[id] ? { "aria-invalid": true, "aria-describedby": `${id}-error` } : {};

  const tabs: { mode: BookingMode; label: string; icon: typeof Stethoscope }[] = [
    { mode: "channeling", label: "Doctor Channeling", icon: Stethoscope },
    { mode: "test", label: "Diagnostic / Blood Test", icon: FlaskConical },
  ];

  return (
    <section id="booking" className="bg-background py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading eyebrow="Book in a minute" title="WhatsApp Inquiry & Booking">
          Fill in a few details and we will open WhatsApp with your request ready to send. Our
          team replies to confirm your time.
        </SectionHeading>

        <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
          <div className="rounded-3xl border border-border bg-card p-5 shadow-soft sm:p-8">
            <div
              role="tablist"
              aria-label="Booking type"
              className="grid grid-cols-2 gap-1 rounded-xl bg-secondary p-1"
            >
              {tabs.map(({ mode, label, icon: Icon }) => (
                <button
                  key={mode}
                  type="button"
                  role="tab"
                  id={`booking-tab-${mode}`}
                  aria-selected={value.mode === mode}
                  aria-controls="booking-panel"
                  onClick={() => set({ mode })}
                  className={
                    "flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-lg px-2 py-2 text-center text-sm font-semibold transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring " +
                    (value.mode === mode
                      ? "bg-background text-primary shadow-xs"
                      : "text-muted-foreground hover:text-foreground")
                  }
                >
                  <Icon className="hidden size-4 shrink-0 sm:block" aria-hidden="true" />
                  {label}
                </button>
              ))}
            </div>

            <form
              id="booking-panel"
              role="tabpanel"
              aria-labelledby={`booking-tab-${value.mode}`}
              onSubmit={handleSubmit}
              noValidate
              className="mt-6 grid gap-5 sm:grid-cols-2"
            >
              {value.mode === "channeling" ? (
                <>
                  <Field
                    id="booking-center"
                    label="Preferred Channeling Center"
                    error={errors["booking-center"]}
                  >
                    <select
                      id="booking-center"
                      className={fieldClass}
                      value={value.centerId}
                      {...invalid("booking-center")}
                      onChange={(e) => {
                        const centerId = e.target.value;
                        const stillThere = doctorsAtCenter(doctors, centerId).some(
                          (d) => d.id === value.doctorId,
                        );
                        set({ centerId, doctorId: stillThere ? value.doctorId : "" });
                      }}
                    >
                      <option value="">Select a center</option>
                      {channeling.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name} — {c.city}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field
                    id="booking-doctor"
                    label="Doctor"
                    error={errors["booking-doctor"]}
                    hint={
                      doctorSessions.length > 0
                        ? `Visits ${doctorSessions.map(formatSession).join(" · ")}`
                        : !value.centerId
                          ? "Choose a center first to see its doctors."
                          : undefined
                    }
                  >
                    <select
                      id="booking-doctor"
                      className={fieldClass}
                      value={value.doctorId}
                      disabled={!value.centerId}
                      {...invalid("booking-doctor")}
                      onChange={(e) => set({ doctorId: e.target.value })}
                    >
                      <option value="">Select a doctor</option>
                      {availableDoctors.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name} — {d.specialty}
                        </option>
                      ))}
                    </select>
                  </Field>
                </>
              ) : (
                <>
                  <Field
                    id="booking-location"
                    label="Preferred Center / Home Visit"
                    error={errors["booking-location"]}
                  >
                    <select
                      id="booking-location"
                      className={fieldClass}
                      value={value.location}
                      {...invalid("booking-location")}
                      onChange={(e) => set({ location: e.target.value })}
                    >
                      <option value="">Select a center or home visit</option>
                      <option value={HOME_VISIT_ID}>{HOME_VISIT_LABEL}</option>
                      {centers.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name} — {c.city}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field
                    id="booking-test"
                    label="Required Test"
                    error={errors["booking-test"]}
                    hint={test ? test.note : undefined}
                  >
                    <select
                      id="booking-test"
                      className={fieldClass}
                      value={value.testId}
                      {...invalid("booking-test")}
                      onChange={(e) => set({ testId: e.target.value })}
                    >
                      <option value="">Select a test</option>
                      {testCategories.map((category) => (
                        <optgroup key={category.id} label={category.name}>
                          {category.tests.map((t) => (
                            <option key={t.id} value={t.id}>
                              {t.name}
                            </option>
                          ))}
                        </optgroup>
                      ))}
                    </select>
                  </Field>
                </>
              )}

              <Field id="booking-date" label="Preferred Date" error={errors["booking-date"]}>
                <input
                  id="booking-date"
                  type="date"
                  className={fieldClass}
                  value={value.date}
                  min={minDate}
                  {...invalid("booking-date")}
                  onChange={(e) => set({ date: e.target.value })}
                />
              </Field>
              <Field id="booking-name" label="Patient Name" error={errors["booking-name"]}>
                <input
                  id="booking-name"
                  type="text"
                  autoComplete="name"
                  maxLength={80}
                  placeholder="Full name of the patient"
                  className={fieldClass}
                  value={value.patientName}
                  {...invalid("booking-name")}
                  onChange={(e) => set({ patientName: e.target.value })}
                />
              </Field>

              <div className="sm:col-span-2">
                <Button
                  type="submit"
                  variant="whatsapp"
                  disabled={submitting}
                  className="h-13 w-full text-base"
                >
                  <WhatsAppIcon className="size-5!" />
                  {submitting ? "Saving & Opening WhatsApp..." : "Send Request via WhatsApp"}
                </Button>
                {lastRefCode && (
                  <p className="mt-3 rounded-lg bg-emerald-50 p-2.5 text-center text-sm font-medium text-emerald-800">
                    Request recorded! Your Reference ID is{" "}
                    <span className="font-mono font-bold">{lastRefCode}</span>.
                  </p>
                )}
                <p className="mt-3 text-center text-sm text-muted-foreground">
                  Nothing is sent until you press send in WhatsApp.
                </p>
              </div>
            </form>
          </div>

          <aside
            aria-label="Message preview"
            className="rounded-3xl border border-border bg-secondary p-5 sm:p-8"
          >
            <h3 className="text-lg font-semibold text-foreground">Your message preview</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              This is exactly what will be typed into WhatsApp for you.
            </p>
            <div className="mt-5 rounded-2xl rounded-tr-sm border border-border bg-background p-4 shadow-card">
              <p
                data-testid="message-preview"
                className="whitespace-pre-wrap break-words text-sm leading-relaxed text-foreground"
              >
                {message}
              </p>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}