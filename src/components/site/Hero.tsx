import {
  ArrowDownRight,
  ArrowUpRight,
  Clock3,
  FlaskConical,
  Search,
  ShieldCheck,
  Truck,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

import { useLanguage } from "@/lib/i18n";
import type { TestCategory } from "@/data/clinicData";
import { generalInquiryMessage, whatsappUrl } from "@/lib/whatsapp";
import { useSiteSettings } from "@/lib/siteSettings";
import { WhatsAppIcon } from "./icons";

export function Hero({
  searchValue,
  onSearchChange,
  categories,
  onSearchSubmit,
  onTestSelect,
}: {
  searchValue: string;
  onSearchChange: (value: string) => void;
  categories: TestCategory[];
  onSearchSubmit: (query: string) => void;
  onTestSelect: (testId: string) => void;
}) {
  const { t } = useLanguage();
  const settings = useSiteSettings();
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);
  const [photoFailed, setPhotoFailed] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  const suggestions = useMemo(() => {
    const query = searchValue.trim().toLocaleLowerCase();
    if (!query) return [];
    return categories
      .flatMap((category) =>
        category.tests
          .filter((test) =>
            [
              test.name,
              category.name,
              test.description,
              test.preparation,
              test.code,
              test.note,
            ]
              .filter(Boolean)
              .join(" ")
              .toLocaleLowerCase()
              .includes(query),
          )
          .map((test) => ({ test, category })),
      )
      .slice(0, 8);
  }, [categories, searchValue]);

  useEffect(() => {
    const handleOutside = (event: PointerEvent) => {
      if (!searchRef.current?.contains(event.target as Node)) {
        setSuggestionsOpen(false);
      }
    };
    document.addEventListener("pointerdown", handleOutside);
    return () => document.removeEventListener("pointerdown", handleOutside);
  }, []);

  const submitSearch = () => {
    setSuggestionsOpen(false);
    onSearchSubmit(searchValue.trim());
  };

  const priceLabel = (test: TestCategory["tests"][number]) => {
    if (test.priceLkr == null) return t("tests.pricing");
    if (test.priceLkr === 0) return t("tests.free");
    return `LKR ${Number(test.priceLkr).toLocaleString("en-LK")}`;
  };

  return (
    <section
      id="home"
      className="relative overflow-hidden px-3 pb-10 pt-5 sm:px-6 sm:pb-14 sm:pt-8 lg:px-8 lg:pt-10"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-20 size-96 rounded-full bg-sky-tint/80 blur-3xl"
      />
      <div className="relative mx-auto grid max-w-6xl items-stretch gap-4 md:grid-cols-2 lg:grid-cols-12">
        <div className="hero-blue-gradient relative isolate rounded-3xl border border-white/30 p-6 text-white shadow-soft sm:p-8 md:col-span-2 lg:col-span-6 lg:p-9">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-20 -right-12 size-72 rounded-full border border-white/15 bg-white/10 blur-2xl"
          />
          <div className="relative">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white/95 backdrop-blur-md">
              <ShieldCheck className="size-4" aria-hidden="true" />
              {t("hero.badge")}
            </div>

            <h1 className="mt-6 max-w-3xl text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl sm:leading-[1.08]">
              {t("hero.titleStart")}{" "}
              <span className="text-sky-100">{t("hero.titleHighlight")}</span>{" "}
              {t("hero.titleEnd")}
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/85 sm:text-base">
              {t("hero.subtitle")}
            </p>

            <div className="mt-7 grid gap-2 sm:grid-cols-3">
              <TrustBadge
                icon={ShieldCheck}
                title={t("hero.pill1Title")}
                sub={t("hero.pill1Sub")}
              />
              <TrustBadge
                icon={Clock3}
                title={t("hero.pill2Title")}
                sub={t("hero.pill2Sub")}
              />
              <TrustBadge
                icon={Truck}
                title={t("hero.pill3Title")}
                sub={t("hero.pill3Sub")}
              />
            </div>

            <div className="mt-7 grid items-end gap-3 sm:grid-cols-[minmax(0,1fr)_8.5rem]">
              <div ref={searchRef} className="relative min-w-0">
                <label
                  htmlFor="hero-test-search"
                  className="mb-2 block text-xs font-semibold text-white/85"
                >
                  {t("nav.labTests")}
                </label>
                <div className="flex h-12 items-center gap-2 rounded-2xl border border-white/30 bg-white/95 px-3 text-slate-600 shadow-sm focus-within:ring-2 focus-within:ring-white">
                  <Search
                    className="size-4 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                  <input
                    id="hero-test-search"
                    type="search"
                    value={searchValue}
                    onChange={(event) => {
                      onSearchChange(event.target.value);
                      setSuggestionsOpen(true);
                    }}
                    onFocus={() => setSuggestionsOpen(true)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") submitSearch();
                      if (event.key === "Escape") setSuggestionsOpen(false);
                    }}
                    placeholder={t("hero.searchPlaceholder")}
                    className="min-w-0 flex-1 bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-500"
                  />
                  {searchValue ? (
                    <>
                      <button
                        type="button"
                        aria-label={t("search.clear")}
                        onClick={() => {
                          onSearchChange("");
                          setSuggestionsOpen(false);
                        }}
                        className="grid size-7 shrink-0 place-items-center rounded-full text-slate-500 hover:bg-slate-100"
                      >
                        <X className="size-4" />
                      </button>
                      <button
                        type="button"
                        aria-label={t("search.submit")}
                        onClick={submitSearch}
                        className="grid size-7 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground"
                      >
                        <ArrowUpRight className="size-4" />
                      </button>
                    </>
                  ) : null}
                </div>

                {suggestionsOpen && searchValue.trim() ? (
                  <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-[70] max-h-72 overflow-y-auto rounded-2xl border border-white/80 bg-white/95 p-2 shadow-2xl backdrop-blur-xl">
                    {suggestions.length ? (
                      suggestions.map(({ test, category }) => (
                        <button
                          key={test.id}
                          type="button"
                          onClick={() => {
                            setSuggestionsOpen(false);
                            onTestSelect(test.id);
                          }}
                          className="flex w-full items-start justify-between gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-primary/8"
                        >
                          <span className="min-w-0">
                            <span className="block truncate text-sm font-semibold text-slate-900">
                              {test.name}
                            </span>
                            <span className="mt-0.5 block text-xs text-slate-500">
                              {category.name}
                            </span>
                          </span>
                          <span className="shrink-0 rounded-full bg-primary/10 px-2 py-1 text-[10px] font-bold text-primary">
                            {priceLabel(test)}
                          </span>
                        </button>
                      ))
                    ) : (
                      <p className="px-3 py-4 text-center text-sm font-medium text-slate-500">
                        {t("search.noResults")}
                      </p>
                    )}
                  </div>
                ) : null}
              </div>

              <div className="flex h-12 shrink-0 items-center justify-center gap-2 rounded-2xl border border-white/20 bg-white/10 px-3 text-center backdrop-blur-md">
                <span className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                  +99.8%
                </span>
                <span className="max-w-16 text-[10px] font-medium leading-tight text-white/85">
                  {t("hero.testAccuracy")}
                </span>
              </div>
            </div>
          </div>
        </div>

        <figure className="relative min-h-72 overflow-hidden rounded-3xl border border-white/60 bg-sky-100 shadow-soft md:min-h-80 lg:col-span-3 lg:min-h-full">
          {!photoFailed ? (
            <img
              src="/images/lab-photo.jpg"
              alt=""
              className="absolute inset-0 h-full w-full object-cover"
              onError={() => setPhotoFailed(true)}
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-sky-100 via-blue-100 to-blue-300">
              <div className="text-center text-primary">
                <span className="mx-auto grid size-16 place-items-center rounded-3xl border border-white/70 bg-white/65 shadow-lg backdrop-blur-xl">
                  <FlaskConical className="size-8" aria-hidden="true" />
                </span>
                <span className="mt-3 block text-xs font-bold uppercase tracking-widest">
                  {t("hero.photoFallback")}
                </span>
              </div>
            </div>
          )}
          <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 via-slate-950/35 to-transparent px-5 pb-5 pt-12 text-white">
            <span className="block text-sm font-bold">Laksetha Laboratory</span>
            <span className="mt-0.5 block text-xs text-blue-100">
              {t("hero.modernFacility")}
            </span>
          </figcaption>
        </figure>

        <aside className="relative flex min-h-72 flex-col justify-between overflow-hidden rounded-3xl border border-white/10 bg-slate-950/95 p-6 text-white shadow-soft backdrop-blur-xl sm:p-8 lg:col-span-3 lg:min-h-full">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-14 size-64 rounded-full bg-blue-500/25 blur-3xl"
          />
          <div className="relative">
            <div className="flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-blue-100">
                <span className="size-2 rounded-full bg-sky-300" />
                Laksetha Lab Desk
              </span>
              <ArrowUpRight
                className="size-5 text-blue-200"
                aria-hidden="true"
              />
            </div>
            <h2 className="mt-8 text-2xl font-bold leading-tight sm:text-3xl">
              {t("hero.bookingTitle")}
            </h2>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-slate-300">
              {t("hero.bookingCopy")}
            </p>

            <div className="mt-7 space-y-3">
              <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-3.5">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-blue-500/20 text-blue-200">
                  <Clock3 className="size-5" aria-hidden="true" />
                </span>
                <span className="text-sm font-medium text-slate-100">
                  {t("hero.pill2Sub")}
                </span>
              </div>
              <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-3.5">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-blue-500/20 text-blue-200">
                  <Truck className="size-5" aria-hidden="true" />
                </span>
                <span className="text-sm font-medium text-slate-100">
                  {t("hero.pill3Sub")}
                </span>
              </div>
            </div>
          </div>

          <a
            href={whatsappUrl(
              generalInquiryMessage(),
              settings.whatsapp_number,
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="relative mt-8 inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-950/25 transition-colors hover:bg-emerald-700"
          >
            <WhatsAppIcon className="size-5" />
            {t("hero.bookingButton")}
            <ArrowDownRight className="size-4" aria-hidden="true" />
          </a>
        </aside>
      </div>
    </section>
  );
}

function TrustBadge({
  icon: Icon,
  title,
  sub,
}: {
  icon: LucideIcon;
  title: string;
  sub: string;
}) {
  return (
    <div className="flex h-16 items-center gap-2.5 rounded-2xl border border-white/20 bg-white/10 p-3 backdrop-blur-md">
      <Icon className="size-5 shrink-0 text-sky-100" aria-hidden="true" />
      <span className="min-w-0">
        <span className="block text-xs font-bold leading-tight text-white">
          {title}
        </span>
        <span className="mt-0.5 block text-[11px] leading-tight text-white/75">
          {sub}
        </span>
      </span>
    </div>
  );
}
