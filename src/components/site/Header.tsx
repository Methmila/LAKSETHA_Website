import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Activity, Menu, Newspaper, PhoneCall, X } from "lucide-react";

import { contact } from "@/data/clinicData";
import { WhatsAppIcon } from "./icons";

const NAV_LINKS = [
  { label: "About", href: "/#about" },
  { label: "Centers", href: "/#centers" },
  { label: "Doctors", href: "/#doctors" },
  { label: "Tests", href: "/#tests" },
];

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-18 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5">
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
              Diagnostic Service
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-7 md:flex">
          {NAV_LINKS.map((item) => (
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
            News
          </Link>
        </nav>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-3 md:flex">
          <a
            href={`tel:${contact.emergencyHotline.replace(/\s+/g, "")}`}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
          >
            <PhoneCall className="size-3.5 text-primary" />
            {contact.emergencyHotline}
          </a>
          <a
            href="/#booking"
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-xs transition-all hover:opacity-95"
          >
            <WhatsAppIcon className="size-4" />
            Book Now
          </a>
        </div>

        {/* Mobile Menu Button */}
        <div className="flex items-center gap-2 md:hidden">
          <Link
            to="/news"
            className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary"
          >
            <Newspaper className="size-3.5" />
            News
          </Link>
          <button
            type="button"
            aria-label="Toggle menu"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex size-10 items-center justify-center rounded-xl border border-border bg-card text-foreground"
          >
            {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="border-t border-border bg-card px-4 py-4 md:hidden">
          <nav className="flex flex-col space-y-3">
            {NAV_LINKS.map((item) => (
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
              News & Company Updates
            </Link>
            <a
              href="/#booking"
              onClick={() => setMobileOpen(false)}
              className="mt-2 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground"
            >
              <WhatsAppIcon className="size-4" />
              Book Doctor or Test
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}