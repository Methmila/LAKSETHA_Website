import { Activity, Droplets, FlaskConical, HeartPulse, Home, TestTubeDiagonal } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { TestCategory } from "@/data/clinicData";
import { SectionHeading } from "./SectionHeading";

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  haematology: Droplets,
  diabetes: TestTubeDiagonal,
  heart: HeartPulse,
  "liver-kidney": FlaskConical,
  thyroid: Activity,
};

export function Tests({
  categories,
  onBookTest,
  onHomeVisit,
}: {
  categories: TestCategory[];
  onBookTest: (testId: string) => void;
  onHomeVisit: () => void;
}) {
  return (
    <section id="tests" className="bg-secondary py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading eyebrow="Laboratory" title="Diagnostic Tests & Services">
          The tests our patients ask for most. Not sure which one you need? Send us your
          prescription on WhatsApp.
        </SectionHeading>

        <div className="mt-8 overflow-hidden rounded-3xl bg-brand-gradient p-6 text-primary-foreground shadow-soft sm:p-8">
          <div className="grid gap-5 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:items-center">
            <span className="grid size-14 place-items-center rounded-2xl bg-primary-foreground/15">
              <Home className="size-7" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h3 className="text-2xl font-semibold">Home-Visit Blood Sample Collection</h3>
              <p className="mt-1.5 max-w-2xl text-primary-foreground/85">
                Ideal for elderly patients, children and busy families. A trained phlebotomist
                comes to your home and your report is sent to you when it is ready.
              </p>
            </div>
            <Button
              size="lg"
              variant="secondary"
              className="h-12 bg-primary-foreground px-6 text-base text-primary-deep hover:bg-primary-foreground/90"
              onClick={onHomeVisit}
            >
              Request a Home Visit
            </Button>
          </div>
        </div>

        <ul className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => {
            const Icon = CATEGORY_ICONS[category.id] ?? FlaskConical;
            return (
              <li
                key={category.id}
                className="rounded-2xl border border-border bg-card p-6 shadow-card"
              >
                <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
                  <span className="grid size-11 place-items-center rounded-xl bg-accent text-accent-foreground">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <h3 className="text-lg font-semibold text-foreground">{category.name}</h3>
                </div>
                <p className="mt-3 text-sm text-muted-foreground">{category.description}</p>
                <ul className="mt-4 divide-y divide-border border-t border-border">
                  {category.tests.map((test) => (
                    <li key={test.id}>
                      <button
                        type="button"
                        onClick={() => onBookTest(test.id)}
                        aria-label={`Book ${test.name}`}
                        className="group grid w-full cursor-pointer grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3 text-left focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <span className="min-w-0">
                          <span className="block text-sm font-medium text-foreground">
                            {test.name}
                          </span>
                          <span className="block text-xs text-muted-foreground">{test.note}</span>
                        </span>
                        <span className="text-sm font-semibold text-primary underline-offset-4 group-hover:underline">
                          Book
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
