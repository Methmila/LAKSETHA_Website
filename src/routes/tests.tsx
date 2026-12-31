import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowUpRight, Search, X } from "lucide-react";

import { Header } from "@/components/site/Header";
import { Footer, FloatingWhatsApp } from "@/components/site/Footer";
import { fetchDiagnosticTests } from "@/lib/backendApi";
import { testCategories as fallbackTestCategories } from "@/data/clinicData";
import { useLanguage } from "@/lib/i18n";
import type { DiagnosticTest } from "@/lib/supabase";

interface TestsSearch {
  q?: string;
  highlight?: string;
  category?: string;
  homeVisit?: string;
}

export const Route = createFileRoute("/tests")({
  validateSearch: (search: Record<string, unknown>): TestsSearch => ({
    q: typeof search.q === "string" ? search.q : undefined,
    highlight:
      typeof search.highlight === "string" ? search.highlight : undefined,
    category: typeof search.category === "string" ? search.category : "All",
    homeVisit: search.homeVisit === "1" ? "1" : undefined,
  }),
  head: () => ({
    meta: [
      { title: "All Lab Tests | Laksetha Diagnostic Service" },
      {
        name: "description",
        content:
          "Browse and search Laksetha Diagnostic Service laboratory tests.",
      },
    ],
  }),
  component: FullTestCatalog,
});

const extractCode = (test: DiagnosticTest) =>
  `${test.description || ""} ${test.preparation || ""}`.match(
    /(?:code\s*:?\s*|#)([A-Za-z0-9-]+)/i,
  )?.[1] || "";

const priceLabel = (test: DiagnosticTest) => {
  if (test.price_lkr == null) return "LKR pricing on request";
  if (Number(test.price_lkr) === 0) return "Free of Charge";
  return `LKR ${Number(test.price_lkr).toLocaleString("en-LK")}`;
};

function FullTestCatalog() {
  const search = Route.useSearch();
  const { t } = useLanguage();
  const fallbackTests: DiagnosticTest[] = fallbackTestCategories.flatMap(
    (category) =>
      category.tests.map((test) => ({
        id: test.id,
        name: test.name,
        category: category.name,
        description: test.description || null,
        preparation: test.preparation || test.note,
        price_lkr: test.priceLkr ?? null,
        home_visit_available: test.homeVisitAvailable ?? true,
        is_active: true,
      })),
  );
  const [tests, setTests] = useState<DiagnosticTest[]>(fallbackTests);
  const [query, setQuery] = useState(search.q || "");
  const [category, setCategory] = useState(search.category || "All");
  const [homeVisitOnly, setHomeVisitOnly] = useState(search.homeVisit === "1");
  const [visibleCount, setVisibleCount] = useState(18);
  const [activeHighlight, setActiveHighlight] = useState(
    search.highlight || "",
  );

  useEffect(() => {
    let active = true;
    fetchDiagnosticTests()
      .then((data) => {
        if (!active) return;
        const live = data.filter((test) => test.is_active);
        if (live.length > 0) {
          setTests(live);
          return;
        }
        setTests(
          fallbackTestCategories.flatMap((category) =>
            category.tests.map((test) => ({
              id: test.id,
              name: test.name,
              category: category.name,
              description: test.description || null,
              preparation: test.preparation || test.note,
              price_lkr: test.priceLkr ?? null,
              home_visit_available: test.homeVisitAvailable ?? true,
              is_active: true,
            })),
          ),
        );
      })
      .catch(() =>
        setTests(
          fallbackTestCategories.flatMap((category) =>
            category.tests.map((test) => ({
              id: test.id,
              name: test.name,
              category: category.name,
              description: test.description || null,
              preparation: test.preparation || test.note,
              price_lkr: test.priceLkr ?? null,
              home_visit_available: test.homeVisitAvailable ?? true,
              is_active: true,
            })),
          ),
        ),
      );
    return () => {
      active = false;
    };
  }, []);

  const categories = useMemo(
    () => [
      "All",
      ...Array.from(
        new Set(tests.map((test) => test.category).filter(Boolean)),
      ).sort(),
    ],
    [tests],
  );

  const filtered = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase();
    return [...tests]
      .filter((test) => category === "All" || test.category === category)
      .filter((test) => !homeVisitOnly || test.home_visit_available)
      .filter((test) => {
        if (!normalized) return true;
        return [
          test.name,
          test.category,
          test.description,
          test.preparation,
          extractCode(test),
        ]
          .filter(Boolean)
          .join(" ")
          .toLocaleLowerCase()
          .includes(normalized);
      })
      .sort((a, b) => {
        const codeA = extractCode(a);
        const codeB = extractCode(b);
        if (codeA && codeB)
          return codeA.localeCompare(codeB, undefined, { numeric: true });
        return a.name.localeCompare(b.name);
      });
  }, [tests, query, category, homeVisitOnly]);

  useEffect(() => {
    setVisibleCount(18);
  }, [query, category, homeVisitOnly]);

  useEffect(() => {
    if (!activeHighlight) return;
    const index = filtered.findIndex((test) => test.id === activeHighlight);
    if (index >= 0) setVisibleCount((count) => Math.max(count, index + 1));
    const frame = requestAnimationFrame(() => {
      document.getElementById(`test-${activeHighlight}`)?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    });
    const timer = window.setTimeout(() => setActiveHighlight(""), 6000);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
  }, [filtered, activeHighlight]);

  const categoryCount = (name: string) =>
    name === "All"
      ? tests.length
      : tests.filter((test) => test.category === name).length;

  return (
    <div className="min-h-screen text-foreground">
      <Header />
      <main className="lg:pl-28 lg:pr-[88px] xl:pr-24">
        <section className="px-3 py-8 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-6xl">
            <div className="glass-card p-5 sm:p-8">
              <Link
                to="/"
                className="inline-flex items-center gap-2 text-sm font-bold text-primary"
              >
                <ArrowLeft className="size-4" />
                {t("tests.backHome")}
              </Link>
              <h1 className="mt-5 text-3xl font-bold sm:text-4xl">
                {t("tests.fullCatalogTitle")}
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-muted-foreground sm:text-base">
                {t("tests.fullCatalogSubtitle")}
              </p>

              <div className="mt-6 flex items-center gap-2 rounded-2xl border border-white/70 bg-white/75 px-4 py-1 shadow-sm">
                <Search className="size-4 shrink-0 text-primary" />
                <input
                  value={query}
                  onChange={(event) => {
                    setQuery(event.target.value);
                    setActiveHighlight("");
                  }}
                  placeholder={t("tests.catalogSearch")}
                  className="h-12 min-w-0 flex-1 bg-transparent text-sm outline-none"
                />
                {query ? (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    className="grid size-8 place-items-center rounded-full bg-primary/10 text-primary"
                    aria-label={t("search.clear")}
                  >
                    <X className="size-4" />
                  </button>
                ) : null}
              </div>

              <div className="mt-4 flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                {categories.map((name) => (
                  <button
                    key={name}
                    type="button"
                    onClick={() => setCategory(name)}
                    className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold ${
                      category === name
                        ? "bg-primary text-primary-foreground"
                        : "border border-white/70 bg-white/65 text-foreground"
                    }`}
                  >
                    {name === "All" ? t("tests.categoryAll") : name} (
                    {categoryCount(name)})
                  </button>
                ))}
              </div>

              <label className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-foreground">
                <input
                  type="checkbox"
                  checked={homeVisitOnly}
                  onChange={(event) => setHomeVisitOnly(event.target.checked)}
                  className="size-4 accent-blue-600"
                />
                {t("tests.homeVisitAvailable")}
              </label>
            </div>

            <p className="mt-5 text-sm font-medium text-muted-foreground">
              {filtered.length} {t("tests.matching")}
            </p>

            {filtered.length ? (
              <>
                <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {filtered.slice(0, visibleCount).map((test) => {
                    const highlighted = test.id === activeHighlight;
                    return (
                      <article
                        id={`test-${test.id}`}
                        key={test.id}
                        className={`glass-card scroll-mt-28 p-5 transition-all ${
                          highlighted
                            ? "ring-2 ring-blue-500 shadow-xl bg-blue-50/80"
                            : ""
                        }`}
                      >
                        {highlighted ? (
                          <span className="mb-3 inline-flex rounded-full bg-blue-600 px-3 py-1 text-[11px] font-bold text-white">
                            {t("tests.selectedTest")}
                          </span>
                        ) : null}
                        <p className="text-[11px] font-bold uppercase tracking-wider text-primary">
                          {test.category}
                        </p>
                        <h2 className="mt-2 text-base font-bold text-foreground">
                          {test.name}
                        </h2>
                        {extractCode(test) ? (
                          <p className="mt-1 text-xs font-semibold text-muted-foreground">
                            Code: {extractCode(test)}
                          </p>
                        ) : null}
                        <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                          {test.preparation ||
                            test.description ||
                            t("tests.noPreparation")}
                        </p>
                        <div className="mt-4 flex flex-wrap items-center gap-2">
                          <span className="rounded-full bg-primary/8 px-2.5 py-1 text-[11px] font-bold text-primary">
                            {priceLabel(test)}
                          </span>
                          {test.home_visit_available ? (
                            <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
                              {t("tests.homeVisitAvailable")}
                            </span>
                          ) : null}
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            window.location.href = `/?test=${encodeURIComponent(test.id)}#booking`;
                          }}
                          className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-bold text-primary-foreground"
                        >
                          {t("tests.bookNow")}
                          <ArrowUpRight className="size-4" />
                        </button>
                      </article>
                    );
                  })}
                </div>
                {visibleCount < filtered.length ? (
                  <button
                    type="button"
                    onClick={() => setVisibleCount((count) => count + 18)}
                    className="mx-auto mt-6 block rounded-xl border border-primary/20 bg-white/70 px-5 py-3 text-sm font-bold text-primary"
                  >
                    {t("tests.loadMore")}
                  </button>
                ) : null}
              </>
            ) : (
              <div className="glass-card mt-5 p-10 text-center">
                <p className="text-sm font-medium text-muted-foreground">
                  {t("search.noResults")}
                </p>
              </div>
            )}
          </div>
        </section>
      </main>
      <Footer />
      <FloatingWhatsApp />
    </div>
  );
}
