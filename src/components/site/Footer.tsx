import { Link } from "@tanstack/react-router";
import { Activity, Clock, Mail, Phone } from "lucide-react";

import { contact } from "@/data/clinicData";
import { useLanguage } from "@/lib/i18n";
import { useSiteSettings } from "@/lib/siteSettings";
import { WhatsAppIcon } from "./icons";
import { normalizeSriLankanPhone } from "@/lib/whatsapp";

export function Footer() {
  const { t } = useLanguage();
  const settings = useSiteSettings();

  const cleanWa = normalizeSriLankanPhone(settings.whatsapp_number || settings.emergency_hotline);
  const defaultWa = `https://api.whatsapp.com/send?phone=${cleanWa}&text=${encodeURIComponent(
    "Hello Laksetha Diagnostic Service, I would like to inquire about your services.",
  )}`;

  const workingHours = [
    {
      label: settings.hours_weekday_label,
      value: settings.hours_weekday_value,
    },
    {
      label: settings.hours_weekend_label,
      value: settings.hours_weekend_value,
    },
  ].filter((item) => item.label.trim() || item.value.trim());

  const socials = [
    { name: "Facebook", url: settings.facebook_url },
    { name: "Instagram", url: settings.instagram_url },
    { name: "Youtube", url: settings.youtube_url },
    { name: "Tiktok", url: settings.tiktok_url },
  ].filter((s) => s.url.trim());

  return (
    <footer className="px-3 pb-4 pt-8 text-foreground sm:px-6 lg:pl-28">
      <div className="glass-card mx-auto grid max-w-6xl gap-10 p-6 sm:p-8 md:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-3">
          <div className="flex items-center gap-2.5">
            <img
              src="/logo.png"
              alt="Laksetha Diagnostic Service Logo"
              className="size-9 rounded-xl object-contain"
              onError={(e) => {
                e.currentTarget.style.display = "none";
                e.currentTarget.nextElementSibling?.classList.remove("hidden");
              }}
            />
            <div className="hidden size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Activity className="size-5" />
            </div>
            <span className="text-lg font-bold">{contact.name}</span>
          </div>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {t("footer.tagline")}
          </p>
          <div className="flex flex-wrap gap-2 pt-2">
            {socials.map((s) => (
              <a
                key={s.name}
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg border border-border bg-background px-2.5 py-1 text-xs font-semibold text-muted-foreground transition-colors hover:border-primary hover:text-primary"
              >
                {s.name}
              </a>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-sm font-bold tracking-wider uppercase">
            {t("footer.quickLinks")}
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
            <li>
              <a href="/#about" className="hover:text-primary">
                {t("footer.aboutGallery")}
              </a>
            </li>
            <li>
              <a href="/#centers" className="hover:text-primary">
                {t("footer.centers")}
              </a>
            </li>
            <li>
              <a href="/#doctors" className="hover:text-primary">
                {t("footer.doctors")}
              </a>
            </li>
            <li>
              <a href="/#tests" className="hover:text-primary">
                {t("footer.tests")}
              </a>
            </li>
            <li>
              <Link
                to="/news"
                className="font-semibold text-primary hover:underline"
              >
                {t("footer.newsPosts")}
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-bold tracking-wider uppercase">
            {t("footer.workingHours")}
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
            {workingHours.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <Clock className="mt-0.5 size-4 shrink-0 text-primary" />
                <div>
                  {item.label && (
                    <div className="font-medium text-foreground">
                      {item.label}
                    </div>
                  )}
                  {item.value && <div>{item.value}</div>}
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-bold tracking-wider uppercase">
            {t("footer.contactDesk")}
          </h3>
          <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
            <li className="flex items-center gap-2">
              <Phone className="size-4 shrink-0 text-primary" />
              <a
                href={`tel:${settings.emergency_hotline.replace(/\s+/g, "")}`}
                className="hover:text-primary"
              >
                {settings.emergency_hotline}
              </a>
            </li>
            <li className="flex items-center gap-2">
              <Mail className="size-4 shrink-0 text-primary" />
              <a
                href={`mailto:${settings.email}`}
                className="hover:text-primary"
              >
                {settings.email}
              </a>
            </li>
            <li className="pt-1">
              <a
                href={defaultWa}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white transition-opacity hover:opacity-95"
              >
                <WhatsAppIcon className="size-4" />
                {t("footer.chatWa")}
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="mx-auto mt-4 max-w-6xl py-4 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} {contact.name}. {t("footer.rights")}
      </div>
    </footer>
  );
}

export function FloatingWhatsApp() {
  const settings = useSiteSettings();
  const cleanWa = normalizeSriLankanPhone(settings.whatsapp_number || settings.emergency_hotline);
  const defaultWa = `https://api.whatsapp.com/send?phone=${cleanWa}&text=${encodeURIComponent(
    "Hello Laksetha Diagnostic Service, I have an inquiry.",
  )}`;

  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-4 right-5 bottom-5 z-40 hidden w-14 flex-col items-center gap-3 lg:flex"
      >
        <span className="glass-brand-rail flex min-h-0 w-full flex-1 flex-col items-center justify-between overflow-hidden rounded-full px-1.5 py-5">
          <span className="size-1.5 shrink-0 rounded-full bg-blue-600 shadow-[0_0_0_4px_rgba(37,99,235,0.12)]" />
          <span className="h-8 w-px shrink-0 bg-gradient-to-b from-blue-500/35 to-transparent" />
          <span className="flex-1" />
          <span
            className="whitespace-nowrap text-center font-extrabold leading-none tracking-[0.12em] text-[#0b2447]"
            style={{
              writingMode: "vertical-rl",
              transform: "rotate(180deg)",
              fontSize: "clamp(12px, 1.5vh, 14.5px)",
            }}
          >
            Laksetha Diagnostic Center
          </span>
          <span className="my-4 size-1.5 shrink-0 rounded-full bg-blue-600/80" />
          <span
            className="whitespace-nowrap rounded-full border border-blue-400/20 bg-blue-500/10 px-1.5 py-3 text-[10.5px] font-bold uppercase leading-none tracking-[0.22em] text-blue-700"
            style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
          >
            Trust <span className="text-blue-400">•</span> Test{" "}
            <span className="text-blue-400">•</span> Care
          </span>
          <span className="flex-1" />
          <span className="h-12 w-px shrink-0 bg-gradient-to-b from-[#0b2447]/20 to-emerald-500/45" />
        </span>
        <a
          href={defaultWa}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat with Laksetha Diagnostic Service on WhatsApp"
          className="pointer-events-auto flex size-14 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white shadow-lg transition-transform hover:scale-105"
        >
          <WhatsAppIcon className="size-7" />
        </a>
      </div>
      <a
        href={defaultWa}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with Laksetha Diagnostic Service on WhatsApp"
        className="fixed bottom-4 right-4 z-30 flex size-14 items-center justify-center rounded-full bg-emerald-600 text-white shadow-lg transition-transform hover:scale-105 lg:hidden"
      >
        <WhatsAppIcon className="size-7" />
      </a>
    </>
  );
}
