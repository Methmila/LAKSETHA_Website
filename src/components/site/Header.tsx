import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Activity, Globe, Menu, Newspaper, PhoneCall, X } from "lucide-react";

import { LANGUAGES, useLanguage } from "@/lib/i18n";
import { useSiteSettings } from "@/lib/siteSettings";
import { WhatsAppIcon } from "./icons";

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { lang, setLang, t } = useLanguage();
  const settings = useSiteSettings();

  const navLinks = [
    { label: t("nav.about"), href: "/#about" },
    { label: t("nav.centers"), href: "/#centers" },
    { label: t("nav.doctors"), href: "/#doctors" },
    { label: t("nav.tests"), href: "/#tests" },
  ];

  const renderLangButtons = (compact = false) => (
    <div
      role="group"
      aria-label="Select language"
      className="inline-flex items-center rounded-xl border border-border bg-secondary/70 p-0.5"
    >
      {!compact && <Globe className="ml-2 mr-1 size-3.5 text-muted-foreground" aria-hidden="true" />}
      {LANGUAGES.map((item) => (
        <button
          key={item.code}
          type="button"
          onClick={() => setLang(item.code)}
          className={`cursor-pointer rounded-lg px-2 py-1 text-xs font-semibold transition-colors ${
            lang === item.code
              ? "bg-primary text-primary-foreground shadow-2xs"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          {item.label}
        </button>
      ))}
    </div>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-18 max-w-6xl items-center justify-between gap-2 px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5 shrink-0">
          <img
            src="/logo.png"
            alt="Laksetha Diagnostic Service Logo"
            className="size-10 rounded-xl object-contain"
            onError={(e) => {
              e.currentTarget.style.display = "none";
              e.currentTarget.nextElementSibling?.classList.remove("hidden");
            }}
          />
          <div className="hidden size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-xs">
            <Activity className="size-5" aria-hidden="true" />
          </div>
          <div className="leading-tight">
            <span className="block text-base font-bold tracking-tight text-foreground sm:text-lg">
              Laksetha
            </span>
            <span className="block text-[11px] font-medium tracking-wider text-primary uppercase">
              {t("brand.tagline")}
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-5 lg:flex">
          {navLinks.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
            >
              {item.label}
            </a>
          ))}
          <Link
            to="/news"
            className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3.5 py-1.5 text-sm font-semibold text-primary transition-colors hover:bg-primary/15"
          >
            <Newspaper className="size-4" aria-hidden="true" />
            {t("nav.news")}
          </Link>
        </nav>

        {/* Desktop Language Switcher + Round Call Me & Book Me Buttons */}
        <div className="hidden items-center gap-2.5 md:flex">
          {renderLangButtons()}

          <a
            href={`tel:${settings.emergency_hotline.replace(/\s+/g, "")}`}
            title={`Call ${settings.emergency_hotline}`}
            className="flex size-13 shrink-0 flex-col items-center justify-center gap-0.5 rounded-full border border-primary/30 bg-primary/10 text-primary shadow-2xs transition-all hover:scale-105 hover:bg-primary hover:text-primary-foreground"
          >
            <PhoneCall className="size-3.5 shrink-0" aria-hidden="true" />
            <span className="text-[9px] font-bold leading-none tracking-tight">Call Me</span>
          </a>

          <a
            href="/#booking"
            title="Book Doctor or Test"
            className="flex size-13 shrink-0 flex-col items-center justify-center gap-0.5 rounded-full bg-primary text-primary-foreground shadow-xs transition-all hover:scale-105 hover:opacity-95"
          >
            <WhatsAppIcon className="size-3.5 shrink-0" />
            <span className="text-[9px] font-bold leading-none tracking-tight">Book Me</span>
          </a>
        </div>

        {/* Mobile Controls (Hamburger Menu) */}
        <div className="flex items-center gap-1.5 md:hidden">
          {renderLangButtons(true)}
          <button
            type="button"
            aria-label="Toggle menu"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex size-9 items-center justify-center rounded-xl border border-border bg-card text-foreground"
          >
            {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="border-t border-border bg-card px-4 py-4 md:hidden">
          <nav className="flex flex-col space-y-3">
            {navLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-2 py-1.5 text-sm font-medium text-foreground hover:bg-secondary"
              >
                {item.label}
              </a>
            ))}
            <Link
              to="/news"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2 rounded-lg bg-primary/10 px-2 py-2 text-sm font-semibold text-primary"
            >
              <Newspaper className="size-4" />
              {t("nav.newsFull")}
            </Link>
            <div className="grid grid-cols-2 gap-2 pt-2">
              <a
                href={`tel:${settings.emergency_hotline.replace(/\s+/g, "")}`}
                onClick={() => setMobileOpen(false)}
                className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl border border-primary/30 bg-primary/10 px-3 text-xs font-semibold text-primary"
              >
                <PhoneCall className="size-4" />
                Call Me
              </a>
              <a
                href="/#booking"
                onClick={() => setMobileOpen(false)}
                className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl bg-primary px-3 text-xs font-semibold text-primary-foreground"
              >
                <WhatsAppIcon className="size-4" />
                Book Me
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}