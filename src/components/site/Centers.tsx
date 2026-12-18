import { Clock, MapPin, Navigation, Phone, Stethoscope } from "lucide-react";

import { Button } from "@/components/ui/button";
import { CENTER_TYPE_LABELS, type Center, type CenterType } from "@/data/clinicData";
import { centerInquiryMessage, whatsappUrl } from "@/lib/whatsapp";
import { WhatsAppIcon } from "./icons";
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
  return (
    <section id="centers" className="bg-secondary py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading eyebrow="Locations" title="Our Centers & Collection Points">
          Visit a channeling center to see a specialist, or drop in to a diagnostic lab or
          collection point for blood testing.
        </SectionHeading>

        <div className="mt-8 grid gap-4 rounded-2xl border border-border bg-background p-4 sm:grid-cols-[minmax(0,1fr)_14rem] sm:items-end">
          <div className="min-w-0">
            <p className="mb-1.5 text-sm font-medium text-foreground" id="center-type-label">
              Center type
            </p>
            <div
              role="group"
              aria-labelledby="center-type-label"
              className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1"
            >
              {TYPE_FILTERS.map((f) => (
                <Pill key={f.label} active={type === f.value} onClick={() => onTypeChange(f.value)}>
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
          <div className="mt-8 rounded-2xl border border-dashed border-border bg-background p-10 text-center">
            <p className="text-base font-medium text-foreground">No locations match these filters.</p>
            <Button variant="soft" className="mt-4" onClick={onClear}>
              Show all locations
            </Button>
          </div>
        ) : (
          <ul className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {centers.map((center) => (
              <li
                key={center.id}
                className="flex flex-col rounded-2xl border border-border bg-card p-6 shadow-card"
              >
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
                  <span className="text-sm font-medium text-muted-foreground">{center.city}</span>
                </div>
                <h3 className="mt-3 text-xl font-semibold text-foreground">{center.name}</h3>

                <dl className="mt-4 grid gap-3 text-sm">
                  <div className="flex gap-3">
                    <dt className="shrink-0">
                      <MapPin className="size-4.5 text-primary" aria-hidden="true" />
                      <span className="sr-only">Address</span>
                    </dt>
                    <dd className="min-w-0 text-foreground">{center.address}</dd>
                  </div>
                  <div className="flex gap-3">
                    <dt className="shrink-0">
                      <Clock className="size-4.5 text-primary" aria-hidden="true" />
                      <span className="sr-only">Opening hours</span>
                    </dt>
                    <dd className="min-w-0 text-foreground">{center.hours}</dd>
                  </div>
                  <div className="flex gap-3">
                    <dt className="shrink-0">
                      <Phone className="size-4.5 text-primary" aria-hidden="true" />
                      <span className="sr-only">Hotline</span>
                    </dt>
                    <dd className="min-w-0">
                      <a
                        href={`tel:${center.phone.replace(/[^\d+]/g, "")}`}
                        className="font-semibold text-foreground underline-offset-4 hover:underline"
                      >
                        {center.phone}
                      </a>
                    </dd>
                  </div>
                </dl>

                <div className="mt-6 grid gap-2 pt-1 sm:grid-cols-2 md:mt-auto md:pt-6">
                  <Button asChild variant="outline">
                    <a href={center.mapsUrl} target="_blank" rel="noopener noreferrer">
                      <Navigation className="shrink-0" />
                      <span className="md:hidden">View on Google Maps</span>
                      <span className="hidden md:inline">View on Maps</span>
                    </a>
                  </Button>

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
        )}
      </div>
    </section>
  );
}