import { Clock, MapPin, Navigation, Phone, Stethoscope } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  CENTER_TYPE_LABELS,
  type Center,
  type CenterType,
} from "@/data/clinicData";
import {
  centerInquiryMessage,
  normalizeSriLankanPhone,
  whatsappUrl,
} from "@/lib/whatsapp";
import { WhatsAppIcon } from "./icons";
import { useIsMobile } from "@/hooks/use-mobile";
import { useSiteSettings } from "@/lib/siteSettings";
import { FilterSelect, Pill, SectionHeading } from "./SectionHeading";

const TYPE_FILTERS: { value: CenterType | undefined; label: string }[] = [
  { value: undefined, label: "All" },
  { value: "channeling", label: "Channeling Centers" },
  { value: "diagnostic", label: "Diagnostic Lab" },
  { value: "collection", label: "Blood Collection Points" },
];

export function Centers({
  centers,
  cities,
  type,
  city,
  onTypeChange,
  onCityChange,
  onViewDoctors,
  onClear,
}: {
  centers: Center[];
  cities: string[];
  type: CenterType | undefined;
  city: string | undefined;
  onTypeChange: (type: CenterType | undefined) => void;
  onCityChange: (city: string | undefined) => void;
  onViewDoctors: (centerId: string) => void;
  onClear: () => void;
}) {
  const isMobile = useIsMobile();
  const settings = useSiteSettings();
  const [showAll, setShowAll] = useState(false);
  const renderedCenters = !showAll
    ? centers.slice(0, isMobile ? 2 : 3)
    : centers;
  return (
    <section id="centers" className="px-3 py-10 sm:px-6 sm:py-14 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          eyebrow="Locations"
          title="Our Centers & Collection Points"
        >
          Visit a channeling center to see a specialist, or drop in to a
          diagnostic lab or collection point for blood testing.
        </SectionHeading>
        <div className="mt-4 flex md:hidden">
          <a
            href="#booking"
            className="rounded-xl border border-primary/20 bg-white/65 px-4 py-2 text-sm font-semibold text-primary"
          >
            Book / Inquiry
          </a>
        </div>

        <div className="glass-card mt-8 grid gap-4 p-4 sm:grid-cols-[minmax(0,1fr)_14rem] sm:items-end">
          <div className="min-w-0">
            <p
              className="mb-1.5 text-sm font-medium text-foreground"
              id="center-type-label"
            >
              Center type
            </p>
            <div
              role="group"
              aria-labelledby="center-type-label"
              className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 no-scrollbar"
            >
              {TYPE_FILTERS.map((f) => (
                <Pill
                  key={f.label}
                  active={type === f.value}
                  onClick={() => onTypeChange(f.value)}
                >
                  {f.label}
                </Pill>
              ))}
            </div>
          </div>
          <FilterSelect
            id="center-city"
            label="City"
            value={city ?? ""}
            onChange={(v) => onCityChange(v || undefined)}
          >
            <option value="">All cities</option>
            {cities.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </FilterSelect>
        </div>

        {centers.length === 0 ? (
          <div className="glass-card mt-8 border-dashed p-10 text-center">
            <p className="text-base font-medium text-foreground">
              No locations match these filters.
            </p>
            <Button variant="soft" className="mt-4" onClick={onClear}>
              Show all locations
            </Button>
          </div>
        ) : (
          <>
            <ul className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {renderedCenters.map((center) => (
                <li key={center.id} className="glass-card flex flex-col p-6">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={
                        "rounded-full px-2.5 py-1 text-xs font-semibold " +
                        (center.type === "channeling" || center.type === "both"
                          ? "bg-primary text-primary-foreground"
                          : center.type === "diagnostic"
                            ? "bg-primary/15 text-primary"
                            : "bg-accent text-accent-foreground")
                      }
                    >
                      {CENTER_TYPE_LABELS[center.type]}
                    </span>
                    <span className="text-sm font-medium text-muted-foreground">
                      {center.city}
                    </span>
                  </div>
                  <h3 className="mt-3 text-xl font-semibold text-foreground">
                    {center.name}
                  </h3>

                  <dl className="mt-4 grid gap-3 text-sm">
                    <div className="flex gap-3">
                      <dt className="shrink-0">
                        <MapPin
                          className="size-4.5 text-primary"
                          aria-hidden="true"
                        />
                        <span className="sr-only">Address</span>
                      </dt>
                      <dd className="min-w-0 text-foreground">
                        {center.address}
                      </dd>
                    </div>
                    <div className="flex gap-3">
                      <dt className="shrink-0">
                        <Clock
                          className="size-4.5 text-primary"
                          aria-hidden="true"
                        />
                        <span className="sr-only">Opening hours</span>
                      </dt>
                      <dd className="min-w-0 text-foreground">
                        {center.hours}
                      </dd>
                    </div>
                    {normalizeSriLankanPhone(center.phone) &&
                    normalizeSriLankanPhone(center.phone) !==
                      normalizeSriLankanPhone(settings.emergency_hotline) ? (
                      <div className="flex gap-3">
                        <dt className="shrink-0">
                          <Phone
                            className="size-4.5 text-primary"
                            aria-hidden="true"
                          />
                          <span className="sr-only">Center</span>
                        </dt>
                        <dd className="min-w-0">
                          <span className="mr-1 text-xs font-semibold text-muted-foreground">
                            Center:
                          </span>
                          <a
                            href={`tel:${normalizeSriLankanPhone(center.phone)}`}
                            className="font-semibold text-foreground underline-offset-4 hover:underline"
                          >
                            {center.phone}
                          </a>
                        </dd>
                      </div>
                    ) : null}
                    <div className="flex gap-3">
                      <dt className="shrink-0">
                        <Phone
                          className="size-4.5 text-primary"
                          aria-hidden="true"
                        />
                        <span className="sr-only">Hotline</span>
                      </dt>
                      <dd className="min-w-0">
                        <span className="mr-1 text-xs font-semibold text-muted-foreground">
                          Hotline:
                        </span>
                        <a
                          href={`tel:${normalizeSriLankanPhone(settings.emergency_hotline)}`}
                          className="font-semibold text-foreground underline-offset-4 hover:underline"
                        >
                          {settings.emergency_hotline}
                        </a>
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-6 grid gap-2 pt-1 sm:grid-cols-2 md:mt-auto md:pt-6">
                    <Button asChild variant="outline">
                      <a
                        href={center.mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Navigation className="shrink-0" />
                        <span className="md:hidden">View on Google Maps</span>
                        <span className="hidden md:inline">View on Maps</span>
                      </a>
                    </Button>

                    {normalizeSriLankanPhone(center.whatsappNumber) ? (
                      <Button asChild variant="whatsapp">
                        <a
                          href={whatsappUrl(
                            centerInquiryMessage(center.name, center.city),
                            center.whatsappNumber,
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <WhatsAppIcon className="shrink-0" />
                          <span className="md:hidden">Chat on WhatsApp</span>
                          <span className="hidden md:inline">Contact Us</span>
                        </a>
                      </Button>
                    ) : (
                      <Button variant="outline" disabled>
                        <WhatsAppIcon className="shrink-0" />
                        WhatsApp unavailable
                      </Button>
                    )}

                    {center.type === "channeling" || center.type === "both" ? (
                      <Button
                        variant="soft"
                        className="sm:col-span-2"
                        onClick={() => onViewDoctors(center.id)}
                      >
                        <Stethoscope className="shrink-0" />
                        View Visiting Doctors
                      </Button>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
            {centers.length > (isMobile ? 2 : 3) ? (
              <button
                type="button"
                onClick={() => setShowAll((value) => !value)}
                className="mt-5 w-full rounded-xl border border-primary/20 bg-white/65 px-4 py-3 text-sm font-semibold text-primary"
              >
                {showAll ? "Show Less" : `View All (${centers.length})`}
              </button>
            ) : null}
          </>
        )}
      </div>
    </section>
  );
}
