import {
  Activity,
  ArrowUpRight,
  Droplets,
  FlaskConical,
  HeartPulse,
  TestTubeDiagonal,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import type { TestCategory } from "@/data/clinicData";
import { useIsMobile } from "@/hooks/use-mobile";
import { useLanguage } from "@/lib/i18n";
import { SectionHeading } from "./SectionHeading";

const CATEGORY_DESCRIPTIONS: Record<string, string> = {
  biochemistry:
    "Blood and body-fluid chemistry tests for organ and metabolic health.",
  haematology:
    "Blood cell studies for anaemia, clotting and immune conditions.",
  serology: "Antibody and antigen tests for infections and immune response.",
  microbiology:
    "Culture and identification tests for bacteria and infectious organisms.",
  "general pathology": "Routine body-fluid and tissue investigation services.",
  "tumor markers":
    "Blood markers that support cancer screening and monitoring.",
  "histology / cytology":
    "Microscopic examination of tissue and cellular samples.",
  "molecular diagnostics":
    "Genetic and molecular tests for targeted diagnosis.",
};

const extractCode = (test: TestCategory["tests"][number]) =>
  test.code || test.note.match(/(?:code\s*:?\s*)([A-Za-z0-9-]+)/i)?.[1] || "";

const sortedTests = (tests: TestCategory["tests"]) =>
  [...tests].sort((a, b) => {
    const codeA = extractCode(a);
    const codeB = extractCode(b);
    if (codeA && codeB)
      return codeA.localeCompare(codeB, undefined, { numeric: true });
    return a.name.localeCompare(b.name);
  });

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  haematology: Droplets,
  diabetes: TestTubeDiagonal,
  heart: HeartPulse,
  "liver-kidney": FlaskConical,
  thyroid: Activity,
};

export function Tests({
  categories,
  searchTerm,
  onBookTest,
}: {
  categories: TestCategory[];
  searchTerm: string;
  onBookTest: (testId: string) => void;
}) {
  const { t } = useLanguage();
  const isMobile = useIsMobile();
  const query = searchTerm.trim().toLocaleLowerCase();
  const visibleCategories = categories
    .map((category) => ({
      ...category,
      testCount: category.tests.length,
      tests: sortedTests(
        category.tests.filter((test) =>
          [
            category.name,
            test.name,
            test.description,
            test.preparation,
            test.code,
            test.note,
          ]
            .filter(Boolean)
            .join(" ")
            .toLocaleLowerCase()
            .includes(query),
        ),
      ),
    }))
    .filter((category) => category.tests.length > 0);
  const previewCategories = query
    ? visibleCategories
    : visibleCategories
        .filter((category) =>
          ["Biochemistry", "Haematology", "General Pathology"].includes(
            category.name,
          ),
        )
        .concat(
          visibleCategories.filter(
            (category) =>
              !["Biochemistry", "Haematology", "General Pathology"].includes(
                category.name,
              ),
          ),
        )
        .slice(0, isMobile ? 2 : 3);

  return (
    <section id="tests" className="px-3 py-10 sm:px-6 sm:py-14 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="glass-card p-5 sm:p-8 lg:p-10">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <SectionHeading
              eyebrow="Laboratory"
              title="Diagnostic Tests & Packages"
            >
              Browse routine and specialized laboratory tests with preparation
              notes and current LKR pricing.
            </SectionHeading>
            <a
              href="/tests"
              className="inline-flex shrink-0 items-center gap-2 text-sm font-bold text-primary hover:underline"
            >
              {t("tests.viewAll")}
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </a>
          </div>

          {visibleCategories.length > 0 ? (
            <ul className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {previewCategories.map((category, index) => {
                const Icon = CATEGORY_ICONS[category.id] ?? FlaskConical;
                const categoryKey = category.name.toLocaleLowerCase();
                const categoryDescription =
                  CATEGORY_DESCRIPTIONS[categoryKey] ||
                  "Professional laboratory diagnostic testing and report services.";
                const visibleTests = category.tests.slice(0, 2);
                return (
                  <li
                    key={category.id}
                    className="glass-card flex min-w-0 flex-col p-5 transition-transform hover:-translate-y-0.5"
                  >
                    <div className="flex items-start gap-3">
                      <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-primary/10 text-primary">
                        <Icon className="size-5" aria-hidden="true" />
                      </span>
                      <span>
                        <span className="block text-lg font-bold text-foreground">
                          {category.name}
                        </span>
                        <span className="mt-1 block text-sm leading-relaxed text-muted-foreground">
                          {categoryDescription}
                        </span>
                        <span className="mt-2 inline-flex rounded-full bg-primary/8 px-2.5 py-1 text-[11px] font-bold text-primary">
                          {category.testCount} {t("tests.available")}
                        </span>
                      </span>
                    </div>

                    <ul className="mt-5 divide-y divide-primary/10 border-t border-primary/10">
                      {visibleTests.map((test) => (
                        <li key={test.id} className="py-3.5">
                          <div className="flex items-start justify-between gap-3">
                            <span className="min-w-0">
                              <span className="block text-sm font-semibold text-foreground">
                                {test.name}
                              </span>
                              <span className="mt-1 block text-xs text-muted-foreground">
                                {test.preparation || test.note}
                              </span>
                              <span className="mt-2 inline-flex rounded-full bg-primary/5 px-2.5 py-1 text-[11px] font-semibold text-primary">
                                {test.priceLkr == null
                                  ? t("tests.pricing")
                                  : test.priceLkr === 0
                                    ? t("tests.free")
                                    : `LKR ${Number(test.priceLkr).toLocaleString("en-LK")}`}
                              </span>
                            </span>
                            <button
                              type="button"
                              onClick={() => onBookTest(test.id)}
                              aria-label={`${t("tests.bookNow")} ${test.name}`}
                              className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-primary px-3 py-2 text-xs font-bold text-primary-foreground transition-colors hover:bg-primary-deep"
                            >
                              {t("tests.bookNow")}
                              <ArrowUpRight
                                className="size-3.5"
                                aria-hidden="true"
                              />
                            </button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="mt-8 rounded-2xl border border-dashed border-primary/20 bg-white/45 p-8 text-center">
              <p className="text-sm font-medium text-muted-foreground">
                {t("tests.noResults")}
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
