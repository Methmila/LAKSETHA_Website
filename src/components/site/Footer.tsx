import { Clock, Mail, Siren } from "lucide-react";

import { contact } from "@/data/clinicData";
import { generalInquiryMessage, whatsappUrl } from "@/lib/whatsapp";
import { NAV_LINKS } from "./Header";
import { LogoMark, WhatsAppIcon } from "./icons";

export function Footer() {
  return (
    <footer className="bg-primary-deep text-primary-foreground">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-2.5">
            <LogoMark className="size-10" />
            <p className="font-display text-lg font-semibold leading-tight">{contact.name}</p>
          </div>
          <p className="mt-4 max-w-xs text-sm text-primary-foreground/75">
            Accurate laboratory testing and trusted specialist channeling for families across Sri
            Lanka.
          </p>
        </div>

        <div>
          <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-primary-foreground/70">
            Contact
          </h2>
          <ul className="mt-4 grid gap-4 text-sm">
            <li className="flex gap-3">
              <Siren className="size-5 shrink-0 text-primary-glow" aria-hidden="true" />
              <span>
                <span className="block text-primary-foreground/70">Emergency hotline</span>
                <a
                  href={`tel:${contact.emergencyHotline.replace(/[^\d+]/g, "")}`}
                  className="text-base font-semibold underline-offset-4 hover:underline"
                >
                  {contact.emergencyHotline}
                </a>
              </span>
            </li>
            <li className="flex gap-3">
              <Mail className="size-5 shrink-0 text-primary-glow" aria-hidden="true" />
              <span className="min-w-0">
                <span className="block text-primary-foreground/70">Email</span>
                <a
                  href={`mailto:${contact.email}`}
                  className="break-all font-medium underline-offset-4 hover:underline"
                >
                  {contact.email}
                </a>
              </span>
            </li>
            <li>
              <a
                href={whatsappUrl(generalInquiryMessage())}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 font-medium underline-offset-4 hover:underline"
              >
                <WhatsAppIcon className="size-5 text-primary-glow" />
                Message us on WhatsApp
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-primary-foreground/70">
            Working hours
          </h2>
          <ul className="mt-4 grid gap-3 text-sm">
            {contact.workingHours.map((row) => (
              <li key={row.label} className="flex gap-3">
                <Clock className="size-5 shrink-0 text-primary-glow" aria-hidden="true" />
                <span>
                  <span className="block text-primary-foreground/70">{row.label}</span>
                  <span className="font-medium">{row.value}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <nav aria-label="Footer">
          <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-primary-foreground/70">
            Quick links
          </h2>
          <ul className="mt-4 grid gap-2.5 text-sm">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a href={link.href} className="font-medium underline-offset-4 hover:underline">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="border-t border-primary-foreground/15">
        <p className="mx-auto max-w-6xl px-4 py-5 pr-20 text-sm text-primary-foreground/70 sm:px-6">
          © {new Date().getFullYear()} {contact.name}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

export function FloatingWhatsApp() {
  return (
    <a
      href={whatsappUrl(generalInquiryMessage())}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="fixed bottom-5 right-5 z-50 grid size-14 place-items-center rounded-full bg-whatsapp text-whatsapp-foreground shadow-soft ring-4 ring-background transition-transform hover:scale-105 focus-visible:outline-hidden focus-visible:ring-ring"
    >
      <WhatsAppIcon className="size-7" />
    </a>
  );
}
