import { Link } from "@tanstack/react-router";
import { Activity, Clock, Mail, Phone } from "lucide-react";

import { contact } from "@/data/clinicData";
import { useLanguage } from "@/lib/i18n";
import { useSiteSettings } from "@/lib/siteSettings";
import { WhatsAppIcon } from "./icons";

export function Footer() {
  const { t } = useLanguage();
  const settings = useSiteSettings();

  const cleanWa = settings.whatsapp_number.replace(/\D/g, "");
  const defaultWa = `https://api.whatsapp.com/send?phone=${cleanWa}&text=${encodeURIComponent(
    "Hello Laksetha Diagnostic Service, I would like to inquire about your services."
  )}`;

  const workingHours = [
    { label: settings.hours_weekday_label, value: settings.hours_weekday_value },
    { label: settings.hours_weekend_label, value: settings.hours_weekend_value },
  ].filter((item) => item.label.trim() || item.value.trim());

  const socials = [
    { name: "Facebook", url: settings.facebook_url },
    { name: "Instagram", url: settings.instagram_url },
    { name: "Youtube", url: settings.youtube_url },
    { name: "Tiktok", url: settings.tiktok_url },
  ].filter((s) => s.url.trim());

  return (
    <footer className="border-t border-border bg-card text-foreground">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-4">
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
          <p className="text-sm leading-relaxed text-muted-foreground">{t("footer.tagline")}</p>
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
          <h3 className="text-sm font-bold tracking-wider uppercase">{t("footer.quickLinks")}</h3>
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
              <Link to="/news" className="font-semibold text-primary hover:underline">
                {t("footer.newsPosts")}
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-bold tracking-wider uppercase">{t("footer.workingHours")}</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
            {workingHours.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <Clock className="mt-0.5 size-4 shrink-0 text-primary" />
                <div>
                  {item.label && <div className="font-medium text-foreground">{item.label}</div>}
                  {item.value && <div>{item.value}</div>}
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-bold tracking-wider uppercase">{t("footer.contactDesk")}</h3>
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
              <a href={`mailto:${settings.email}`} className="hover:text-primary">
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

      <div className="border-t border-border/60 py-5 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} {contact.name}. {t("footer.rights")}
      </div>
    </footer>
  );
}

export function FloatingWhatsApp() {
  const settings = useSiteSettings();
  const cleanWa = settings.whatsapp_number.replace(/\D/g, "");
  const defaultWa = `https://api.whatsapp.com/send?phone=${cleanWa}&text=${encodeURIComponent(
    "Hello Laksetha Diagnostic Service, I have an inquiry."
  )}`;

  return (
    <a
      href={defaultWa}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Laksetha Diagnostic Service on WhatsApp"
      className="fixed right-5 bottom-5 z-50 flex size-14 items-center justify-center rounded-full bg-emerald-600 text-white shadow-lg transition-transform hover:scale-105"
    >
      <WhatsAppIcon className="size-7" />
    </a>
  );
}