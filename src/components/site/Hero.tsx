import { Link } from "@tanstack/react-router";
import { ArrowRight, Building2, Clock, MapPin, Newspaper, ShieldCheck, Sparkles } from "lucide-react";

import labTechnologistImg from "@/assets/laksetha-lab-technologist.jpg";
import { useLanguage } from "@/lib/i18n";
import { WhatsAppIcon } from "./icons";

export function Hero() {
  const { t } = useLanguage();

  return (
    <section className="relative overflow-hidden border-b border-border/60 bg-gradient-to-b from-primary/5 via-background to-background py-14 sm:py-20 lg:py-22">
      {/* Mobile & Tablet Background Image with Readable Soft Tint */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 lg:hidden">
        <img
          src={labTechnologistImg}
          alt=""
          className="h-full w-full object-cover object-center opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/88 via-background/80 to-background/95" />
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-0 hidden h-96 w-96 rounded-full bg-primary/10 blur-3xl lg:block"
      />

      <div className="relative z-10 mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
        <div className="space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-background/85 px-3.5 py-1.5 text-xs font-semibold text-primary shadow-2xs backdrop-blur-xs">
            <Sparkles className="size-3.5 shrink-0" />
            {t("hero.badge")}
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-5xl sm:leading-[1.15]">
            {t("hero.titleStart")}{" "}
            <span className="text-primary">{t("hero.titleHighlight")}</span>{" "}
            {t("hero.titleEnd")}
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-foreground/80 lg:text-muted-foreground sm:text-lg">
            {t("hero.subtitle")}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <a
              href="#booking"
              className="inline-flex h-12 items-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-sm transition-all hover:opacity-95"
            >
              <WhatsAppIcon className="size-5 shrink-0" />
              {t("hero.ctaBook")}
            </a>
            <a
              href="#centers"
              className="inline-flex h-12 items-center gap-2 rounded-xl border border-border bg-card/95 px-5 text-sm font-semibold text-foreground shadow-xs backdrop-blur-xs transition-colors hover:bg-secondary"
            >
              <MapPin className="size-4 shrink-0 text-primary" />
              {t("hero.ctaBranch")}
            </a>
            <Link
              to="/news"
              className="inline-flex h-12 items-center gap-1.5 rounded-xl bg-background/70 px-3 text-sm font-semibold text-primary backdrop-blur-xs hover:underline lg:bg-transparent"
            >
              <Newspaper className="size-4 shrink-0" />
              {t("hero.ctaNews")}
              <ArrowRight className="size-4 shrink-0" />
            </Link>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-4 sm:max-w-lg">
            <div className="rounded-2xl border border-border bg-card/90 p-3.5 shadow-xs backdrop-blur-xs">
              <ShieldCheck className="size-5 text-primary" />
              <div className="mt-1.5 text-sm font-bold text-foreground">{t("hero.pill1Title")}</div>
              <div className="text-xs text-muted-foreground">{t("hero.pill1Sub")}</div>
            </div>
            <div className="rounded-2xl border border-border bg-card/90 p-3.5 shadow-xs backdrop-blur-xs">
              <Clock className="size-5 text-primary" />
              <div className="mt-1.5 text-sm font-bold text-foreground">{t("hero.pill2Title")}</div>
              <div className="text-xs text-muted-foreground">{t("hero.pill2Sub")}</div>
            </div>
            <div className="rounded-2xl border border-border bg-card/90 p-3.5 shadow-xs backdrop-blur-xs">
              <Building2 className="size-5 text-primary" />
              <div className="mt-1.5 text-sm font-bold text-foreground">{t("hero.pill3Title")}</div>
              <div className="text-xs text-muted-foreground">{t("hero.pill3Sub")}</div>
            </div>
          </div>
        </div>

        {/* Desktop Side Image (Hidden on Mobile since it becomes the background above) */}
        <div className="relative hidden lg:block">
          <div className="overflow-hidden rounded-3xl border border-border bg-card p-2 shadow-soft">
            <img
              src={labTechnologistImg}
              alt="Laksetha Diagnostic Service medical laboratory technologist"
              className="h-[420px] w-full rounded-2xl object-cover"
            />
          </div>

          <div className="absolute -bottom-5 -left-6 max-w-xs rounded-2xl border border-border bg-card/95 p-4 shadow-card backdrop-blur-md">
            <div className="flex items-center gap-3">
              <span className="flex size-3 shrink-0 rounded-full bg-emerald-500 ring-4 ring-emerald-500/20" />
              <div>
                <p className="text-xs font-bold text-foreground">{t("hero.deskTitle")}</p>
                <p className="text-xs text-muted-foreground">{t("hero.deskSub")}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}