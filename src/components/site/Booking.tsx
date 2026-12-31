import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { format } from "date-fns";
import {
  FlaskConical,
  LoaderCircle,
  LocateFixed,
  MapPin,
  Stethoscope,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  HOME_VISIT_ID,
  type Center,
  type Doctor,
  type TestCategory,
} from "@/data/clinicData";
import { submitBookingAndGetWhatsAppUrl } from "@/lib/backendApi";
import {
  channelingCenters,
  doctorsAtCenter,
  formatSession,
} from "@/lib/clinic";
import { useLanguage } from "@/lib/i18n";
import {
  buildChannelingMessage,
  buildHomeVisitMessage,
  buildTestMessage,
  formatBookingDate,
} from "@/lib/whatsapp";
import { WhatsAppIcon } from "./icons";
import { SectionHeading } from "./SectionHeading";

export type BookingMode = "channeling" | "test";

export interface BookingState {
  mode: BookingMode;
  centerId: string;
  doctorId: string;
  location: string;
  nearestCenterId: string;
  homeAddress: string;
  patientPhone: string;
  locationUrl: string;
  latitude?: number;
  longitude?: number;
  testId: string;
  date: string;
  patientName: string;
}

export const EMPTY_BOOKING: BookingState = {
  mode: "channeling",
  centerId: "",
  doctorId: "",
  location: "",
  nearestCenterId: "",
  homeAddress: "",
  patientPhone: "",
  locationUrl: "",
  latitude: undefined,
  longitude: undefined,
  testId: "",
  date: "",
  patientName: "",
};

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const isUuid = (id?: string) => Boolean(id && UUID_REGEX.test(id));

const fieldClass =
  "h-12 w-full rounded-xl border border-white/70 bg-white/70 px-3 text-base text-foreground shadow-xs focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground aria-invalid:border-destructive";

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
      <label
        htmlFor={id}
        className="mb-1.5 block text-sm font-medium text-foreground"
      >
        {label}
      </label>
      {children}
      {error ? (
        <p
          id={`${id}-error`}
          className="mt-1.5 text-sm font-medium text-destructive"
        >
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
  const { t } = useLanguage();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [lastRefCode, setLastRefCode] = useState<string | null>(null);
  const [minDate, setMinDate] = useState<string>();
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState("");
  const [whatsappUnavailable, setWhatsappUnavailable] = useState("");
  useEffect(() => setMinDate(format(new Date(), "yyyy-MM-dd")), []);

  const set = (patch: Partial<BookingState>) => {
    onChange({ ...value, ...patch });
    setErrors({});
    setWhatsappUnavailable("");
  };

  const channeling = channelingCenters(centers);
  const availableDoctors = value.centerId
    ? doctorsAtCenter(doctors, value.centerId)
    : [];
  const center = channeling.find((c) => c.id === value.centerId);
  const doctor = availableDoctors.find((d) => d.id === value.doctorId);
  const doctorSessions =
    doctor?.sessions.filter((s) => s.centerId === value.centerId) ?? [];
  const allTests = testCategories.flatMap((c) => c.tests);
  const test = allTests.find((tItem) => tItem.id === value.testId);
  const locationCenter = centers.find((c) => c.id === value.location);
  const locationLabel = locationCenter
    ? `${locationCenter.name} (${locationCenter.city})`
    : "";
  const isHomeVisit = value.mode === "test" && value.location === HOME_VISIT_ID;
  const nearestCenter = centers.find((c) => c.id === value.nearestCenterId);
  const nearestCenterLabel = nearestCenter
    ? `${nearestCenter.name} (${nearestCenter.city})`
    : "";

  const shareCurrentLocation = () => {
    setLocationError("");
    if (!navigator.geolocation) {
      setLocationError(t("booking.locationUnavailable"));
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        set({
          latitude,
          longitude,
          locationUrl: `https://www.google.com/maps?q=${latitude},${longitude}`,
        });
        setLocating(false);
      },
      () => {
        setLocationError(t("booking.locationDenied"));
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 },
    );
  };

  const dateLabel = value.date ? formatBookingDate(value.date) : "";
  const name = value.patientName.trim();
  const blank = "—";

  // Outgoing WhatsApp message always remains in English
  const message = isHomeVisit
    ? buildHomeVisitMessage({
        patientName: name || blank,
        patientPhone: value.patientPhone.trim() || blank,
        nearestCenter: nearestCenterLabel || blank,
        testName: test?.name ?? blank,
        date: dateLabel || blank,
        homeAddress: value.homeAddress.trim(),
        locationUrl: value.locationUrl.trim(),
      })
    : value.mode === "channeling"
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
      if (!center)
        next["booking-center"] = "Please choose a channeling center.";
      if (!doctor) next["booking-doctor"] = "Please choose a doctor.";
    } else {
      if (!locationLabel && !isHomeVisit)
        next["booking-location"] = "Please choose a center.";
      if (isHomeVisit && !nearestCenter)
        next["booking-nearest-center"] = "Please choose the nearest center.";
      if (isHomeVisit && !value.homeAddress.trim())
        next["booking-home-address"] =
          "Please enter a home address or landmark.";
      if (isHomeVisit && !value.patientPhone.trim())
        next["booking-phone"] = "Please enter a phone number.";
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
    setWhatsappUnavailable("");

    try {
      const selectedCenter =
        value.mode === "channeling"
          ? center
          : isHomeVisit
            ? nearestCenter
            : locationCenter;

      const { referenceCode, whatsappUrl: liveWaUrl } =
        await submitBookingAndGetWhatsAppUrl({
          booking_type: value.mode,
          patient_name: name,
          center_id:
            selectedCenter && isUuid(selectedCenter.id)
              ? selectedCenter.id
              : null,
          center_name: selectedCenter
            ? `${selectedCenter.name} (${selectedCenter.city})`
            : undefined,
          center_whatsapp: selectedCenter?.whatsappNumber,
          is_home_visit: isHomeVisit,
          nearest_center_id:
            isHomeVisit && nearestCenter && isUuid(nearestCenter.id)
              ? nearestCenter.id
              : null,
          nearest_center_name: isHomeVisit ? nearestCenterLabel : null,
          home_address: isHomeVisit ? value.homeAddress.trim() : null,
          location_url: isHomeVisit ? value.locationUrl.trim() : null,
          latitude: isHomeVisit ? (value.latitude ?? null) : null,
          longitude: isHomeVisit ? (value.longitude ?? null) : null,
          patient_phone: isHomeVisit ? value.patientPhone.trim() : undefined,
          doctor_id: doctor && isUuid(doctor.id) ? doctor.id : null,
          doctor_name: doctor
            ? `${doctor.name} (${doctor.specialty})`
            : undefined,
          test_id: test && isUuid(test.id) ? test.id : null,
          test_name: test?.name,
          preferred_date: value.date,
        });

      setLastRefCode(referenceCode);
      if (liveWaUrl) {
        window.open(liveWaUrl, "_blank", "noopener,noreferrer");
      } else {
        setWhatsappUnavailable(
          "WhatsApp booking is not configured for this center. Please call the center or lab chain hotline instead.",
        );
      }
    } catch (error) {
      setWhatsappUnavailable(
        error instanceof Error
          ? error.message
          : "Unable to submit the booking right now.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const invalid = (id: string) =>
    errors[id]
      ? { "aria-invalid": true, "aria-describedby": `${id}-error` }
      : {};

  const tabs: { mode: BookingMode; label: string; icon: typeof Stethoscope }[] =
    [
      {
        mode: "channeling",
        label: t("booking.tabChanneling"),
        icon: Stethoscope,
      },
      { mode: "test", label: t("booking.tabTest"), icon: FlaskConical },
    ];

  return (
    <section id="booking" className="px-3 py-10 sm:px-6 sm:py-14 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          eyebrow={t("booking.eyebrow")}
          title={t("booking.title")}
        >
          {t("booking.subtitle")}
        </SectionHeading>

        <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
          <div className="glass-card p-5 sm:p-8">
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
                  <Icon
                    className="hidden size-4 shrink-0 sm:block"
                    aria-hidden="true"
                  />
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
                    label={t("booking.centerLabel")}
                    error={errors["booking-center"]}
                  >
                    <select
                      id="booking-center"
                      className={fieldClass}
                      value={value.centerId}
                      {...invalid("booking-center")}
                      onChange={(e) => {
                        const centerId = e.target.value;
                        const stillThere = doctorsAtCenter(
                          doctors,
                          centerId,
                        ).some((d) => d.id === value.doctorId);
                        set({
                          centerId,
                          doctorId: stillThere ? value.doctorId : "",
                        });
                      }}
                    >
                      <option value="">{t("booking.centerPlaceholder")}</option>
                      {channeling.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name} — {c.city}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field
                    id="booking-doctor"
                    label={t("booking.doctorLabel")}
                    error={errors["booking-doctor"]}
                    hint={
                      doctorSessions.length > 0
                        ? `Visits ${doctorSessions.map(formatSession).join(" · ")}`
                        : !value.centerId
                          ? t("booking.doctorHint")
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
                      <option value="">{t("booking.doctorPlaceholder")}</option>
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
                    label={t("booking.locationLabel")}
                    error={errors["booking-location"]}
                  >
                    <select
                      id="booking-location"
                      className={fieldClass}
                      value={value.location}
                      {...invalid("booking-location")}
                      onChange={(e) => set({ location: e.target.value })}
                    >
                      <option value="">
                        {t("booking.locationPlaceholder")}
                      </option>
                      <option value={HOME_VISIT_ID}>
                        {t("booking.homeVisitOption")}
                      </option>
                      {centers.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name} — {c.city}
                        </option>
                      ))}
                    </select>
                  </Field>
                  {isHomeVisit ? (
                    <div className="grid gap-4 sm:col-span-2 sm:grid-cols-2">
                      <Field
                        id="booking-nearest-center"
                        label={t("booking.nearestCenterLabel")}
                        error={errors["booking-nearest-center"]}
                      >
                        <select
                          id="booking-nearest-center"
                          className={fieldClass}
                          value={value.nearestCenterId}
                          {...invalid("booking-nearest-center")}
                          onChange={(e) =>
                            set({ nearestCenterId: e.target.value })
                          }
                        >
                          <option value="">
                            {t("booking.nearestCenterPlaceholder")}
                          </option>
                          {centers.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name} — {c.city}
                            </option>
                          ))}
                        </select>
                      </Field>

                      <div
                        role="note"
                        className="flex h-12 items-center rounded-xl border border-primary/15 bg-primary/8 px-3 text-sm font-semibold text-primary"
                      >
                        {t("booking.travelChargeNotice")}
                      </div>

                      <Field
                        id="booking-home-address"
                        label={t("booking.homeAddressLabel")}
                        error={errors["booking-home-address"]}
                      >
                        <input
                          id="booking-home-address"
                          type="text"
                          maxLength={240}
                          placeholder={t("booking.homeAddressPlaceholder")}
                          className={fieldClass}
                          value={value.homeAddress}
                          {...invalid("booking-home-address")}
                          onChange={(e) => set({ homeAddress: e.target.value })}
                        />
                      </Field>

                      <Field
                        id="booking-phone"
                        label={t("booking.phoneLabel")}
                        error={errors["booking-phone"]}
                      >
                        <input
                          id="booking-phone"
                          type="tel"
                          autoComplete="tel"
                          maxLength={30}
                          placeholder={t("booking.phonePlaceholder")}
                          className={fieldClass}
                          value={value.patientPhone}
                          {...invalid("booking-phone")}
                          onChange={(e) =>
                            set({ patientPhone: e.target.value })
                          }
                        />
                      </Field>

                      <div className="sm:col-span-2 grid gap-3 rounded-2xl border border-white/70 bg-white/55 p-4">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={shareCurrentLocation}
                            disabled={locating}
                            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-70"
                          >
                            {locating ? (
                              <LoaderCircle className="size-4 animate-spin" />
                            ) : (
                              <LocateFixed className="size-4" />
                            )}
                            {locating
                              ? t("booking.locationLoading")
                              : t("booking.shareLocation")}
                          </button>
                        </div>
                        {locationError ? (
                          <p className="text-sm font-medium text-destructive">
                            {locationError}
                          </p>
                        ) : null}

                        <label
                          htmlFor="booking-location-url"
                          className="text-sm font-medium text-foreground"
                        >
                          {t("booking.pasteLocationLabel")}
                        </label>
                        <input
                          id="booking-location-url"
                          type="url"
                          inputMode="url"
                          placeholder="https://maps.google.com/..."
                          className={fieldClass}
                          value={value.locationUrl}
                          onChange={(e) =>
                            set({
                              locationUrl: e.target.value.trim(),
                              latitude: undefined,
                              longitude: undefined,
                            })
                          }
                        />

                        {value.locationUrl ? (
                          <div className="flex flex-wrap items-center gap-2">
                            <a
                              href={value.locationUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-primary/20 bg-primary/8 px-3 text-xs font-semibold text-primary"
                            >
                              <MapPin className="size-3.5" />
                              {t("booking.previewLocation")}
                            </a>
                            <button
                              type="button"
                              onClick={() =>
                                set({
                                  locationUrl: "",
                                  latitude: undefined,
                                  longitude: undefined,
                                })
                              }
                              className="inline-flex min-h-9 items-center gap-1 rounded-full border border-border bg-white/70 px-3 text-xs font-semibold text-muted-foreground"
                            >
                              <X className="size-3.5" />
                              {t("booking.clearLocation")}
                            </button>
                          </div>
                        ) : null}
                      </div>
                    </div>
                  ) : null}
                  <Field
                    id="booking-test"
                    label={t("booking.testLabel")}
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
                      <option value="">{t("booking.testPlaceholder")}</option>
                      {testCategories.map((category) => (
                        <optgroup key={category.id} label={category.name}>
                          {category.tests.map((tItem) => (
                            <option key={tItem.id} value={tItem.id}>
                              {tItem.name}
                            </option>
                          ))}
                        </optgroup>
                      ))}
                    </select>
                  </Field>
                </>
              )}

              <Field
                id="booking-date"
                label={t("booking.dateLabel")}
                error={errors["booking-date"]}
              >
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
              <Field
                id="booking-name"
                label={t("booking.nameLabel")}
                error={errors["booking-name"]}
              >
                <input
                  id="booking-name"
                  type="text"
                  autoComplete="name"
                  maxLength={80}
                  placeholder={t("booking.namePlaceholder")}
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
                  {submitting
                    ? t("booking.submittingBtn")
                    : t("booking.submitBtn")}
                </Button>
                {lastRefCode && (
                  <p className="mt-3 rounded-xl bg-primary/10 p-2.5 text-center text-sm font-medium text-primary">
                    Request recorded! Reference ID:{" "}
                    <span className="font-mono font-bold">{lastRefCode}</span>
                  </p>
                )}
                {whatsappUnavailable && (
                  <div className="mt-3 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
                    <p>{whatsappUnavailable}</p>
                    {(center || locationCenter || nearestCenter) && (
                      <p className="mt-1">
                        Call:{" "}
                        <a
                          className="font-semibold underline"
                          href={`tel:${(center || locationCenter || nearestCenter)?.phone}`}
                        >
                          {(center || locationCenter || nearestCenter)?.phone}
                        </a>
                      </p>
                    )}
                  </div>
                )}
                <p className="mt-3 text-center text-sm text-muted-foreground">
                  {t("booking.nothingSent")}
                </p>
              </div>
            </form>
          </div>

          <aside aria-label="Message preview" className="glass-card p-5 sm:p-8">
            <h3 className="text-lg font-semibold text-foreground">
              {t("booking.previewTitle")}
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              {t("booking.previewSubtitle")}
            </p>
            <div className="mt-5 rounded-2xl rounded-tr-sm border border-white/75 bg-white/70 p-4 shadow-card">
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
