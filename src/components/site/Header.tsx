import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  CalendarCheck2,
  FlaskConical,
  House,
  MapPin,
  Menu,
  Newspaper,
  PhoneCall,
  Stethoscope,
  X,
} from "lucide-react";

import { LANGUAGES, useLanguage } from "@/lib/i18n";
import { useSiteSettings } from "@/lib/siteSettings";
import { normalizeSriLankanPhone } from "@/lib/whatsapp";
import { WhatsAppIcon } from "./icons";

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { lang, setLang, t } = useLanguage();
  const settings = useSiteSettings();
  const whatsappUrl = `https://api.whatsapp.com/send?phone=${normalizeSriLankanPhone(settings.whatsapp_number || settings.emergency_hotline)}`;

  const navLinks = [
    { label: t("nav.home"), href: "/#home", icon: House },
    { label: t("nav.labTests"), href: "/#tests", icon: FlaskConical },
    { label: t("nav.centers"), href: "/#centers", icon: MapPin },
    { label: t("nav.doctors"), href: "/#doctors", icon: Stethoscope },
    { label: t("nav.booking"), href: "/#booking", icon: CalendarCheck2 },
  ];

  const renderLangButtons = (compact = false) => (
    <div
      role="group"
      aria-label="Select language"
      className={`inline-flex items-center rounded-xl border border-white/60 bg-white/55 p-0.5 ${
        compact ? "gap-0" : "flex-col gap-0.5"
      }`}
    >
      {LANGUAGES.map((item) => (
        <button
          key={item.code}
          type="button"
          aria-pressed={lang === item.code}
          onClick={() => setLang(item.code)}
          className={`cursor-pointer rounded-lg px-2 py-1 text-[11px] font-semibold transition-colors ${
            lang === item.code
              ? "bg-primary text-primary-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          {item.label}
        </button>
      ))}
    </div>
  );

  const renderMobileNav = () => (
    <>
      {navLinks.map(({ label, href, icon: Icon }) => (
        <a
          key={href}
          href={href}
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-foreground transition-colors hover:bg-primary/10 hover:text-primary"
        >
          <Icon className="size-4 text-primary" aria-hidden="true" />
          {label}
        </a>
      ))}
      <Link
        to="/news"
        onClick={() => setMobileOpen(false)}
        className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-foreground transition-colors hover:bg-primary/10 hover:text-primary"
      >
        <Newspaper className="size-4 text-primary" aria-hidden="true" />
        {t("nav.newsFull")}
      </Link>
      <div className="grid grid-cols-2 gap-2 border-t border-primary/10 pt-3">
        <a
          href={`tel:${settings.emergency_hotline.replace(/\s+/g, "")}`}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-primary/20 bg-white/60 text-sm font-semibold text-primary"
        >
          <PhoneCall className="size-4" aria-hidden="true" />
          Call
        </a>
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-emerald-600 text-sm font-semibold text-white"
        >
          <WhatsAppIcon className="size-4" />
          WhatsApp
        </a>
      </div>
    </>
  );

  return (
    <>
      <header className="glass-dock fixed left-4 top-1/2 z-40 hidden w-[4.5rem] -translate-y-1/2 flex-col items-center gap-5 rounded-3xl px-2 py-3 lg:flex">
        <Link
          to="/"
          aria-label="Laksetha Diagnostic Service home"
          className="shrink-0"
        >
          <img
            src="/logo.png"
            alt=""
            className="size-10 rounded-xl object-contain"
          />
        </Link>

        <nav
          aria-label="Primary navigation"
          className="flex flex-col items-center gap-1"
        >
          {navLinks.map(({ label, href, icon: Icon }) => (
            <a
              key={href}
              href={href}
              title={label}
              aria-label={label}
              className="group flex size-11 flex-col items-center justify-center gap-0.5 rounded-2xl text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
            >
              <Icon className="size-4.5" aria-hidden="true" />
              <span className="max-w-full truncate text-[9px] font-semibold leading-none">
                {label}
              </span>
            </a>
          ))}
          <Link
            to="/news"
            title={t("nav.news")}
            aria-label={t("nav.news")}
            className="flex size-11 flex-col items-center justify-center gap-0.5 rounded-2xl text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
          >
            <Newspaper className="size-4.5" aria-hidden="true" />
            <span className="text-[9px] font-semibold leading-none">
              {t("nav.news")}
            </span>
          </Link>
        </nav>

        <div className="flex flex-col items-center gap-2 border-t border-primary/10 pt-3">
          {renderLangButtons()}
          <a
            href={`tel:${settings.emergency_hotline.replace(/\s+/g, "")}`}
            title={`Call ${settings.emergency_hotline}`}
            aria-label="Call Laksetha Diagnostic Service"
            className="grid size-10 place-items-center rounded-2xl bg-primary/10 text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
          >
            <PhoneCall className="size-4" aria-hidden="true" />
          </a>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            title={t("nav.booking")}
            aria-label="Book on WhatsApp"
            className="grid size-10 place-items-center rounded-2xl bg-emerald-600 text-white transition-colors hover:bg-emerald-700"
          >
            <WhatsAppIcon className="size-4" />
          </a>
        </div>
      </header>

      <header className="glass-dock sticky top-2 z-40 mx-2 rounded-2xl px-3 py-2.5 lg:hidden">
        <div className="flex min-h-11 items-center justify-between gap-2">
          <Link to="/" className="flex min-w-0 items-center gap-2">
            <img
              src="/logo.png"
              alt=""
              className="size-9 shrink-0 rounded-xl object-contain"
            />
            <span className="truncate text-sm font-bold tracking-tight text-foreground sm:text-base">
              Laksetha
            </span>
          </Link>
          <div className="flex shrink-0 items-center gap-1.5">
            {renderLangButtons(true)}
            <a
              href={`tel:${settings.emergency_hotline.replace(/\s+/g, "")}`}
              aria-label="Call Laksetha Diagnostic Service"
              className="grid size-9 place-items-center rounded-xl bg-primary/10 text-primary"
            >
              <PhoneCall className="size-4" aria-hidden="true" />
            </a>
            <button
              type="button"
              aria-label={
                mobileOpen ? "Close navigation menu" : "Open navigation menu"
              }
              aria-expanded={mobileOpen}
              aria-controls="mobile-navigation"
              onClick={() => setMobileOpen((open) => !open)}
              className="grid size-9 place-items-center rounded-xl border border-primary/10 bg-white/60 text-foreground"
            >
              {mobileOpen ? (
                <X className="size-4.5" />
              ) : (
                <Menu className="size-4.5" />
              )}
            </button>
          </div>
        </div>
        {mobileOpen && (
          <nav
            id="mobile-navigation"
            aria-label="Primary navigation"
            className="mt-3 grid gap-1 border-t border-primary/10 pt-3"
          >
            {renderMobileNav()}
          </nav>
        )}
      </header>
    </>
  );
}
