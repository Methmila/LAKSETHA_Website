import { useState } from "react";
import { Menu, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { contact } from "@/data/clinicData";
import { LogoMark } from "./icons";

export const NAV_LINKS = [
  { href: "#about", label: "About" },
  { href: "#centers", label: "Our Centers" },
  { href: "#doctors", label: "Doctors" },
  { href: "#tests", label: "Tests" },
  { href: "#booking", label: "Book" },
];

export function Header() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <a href="#top" className="flex min-w-0 items-center gap-2.5">
          <LogoMark className="size-9 shrink-0" />
          <span className="min-w-0 leading-tight">
            <span className="block truncate font-display text-base font-semibold text-foreground">
              Laksetha
            </span>
            <span className="block truncate text-xs text-muted-foreground">Diagnostic Service</span>
          </span>
        </a>

        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <Button asChild className="hidden sm:inline-flex">
            <a href="#booking">Book Now</a>
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="md:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X /> : <Menu />}
          </Button>
        </div>
      </div>

      {open ? (
        <nav aria-label="Mobile" className="border-t border-border bg-background px-4 py-3 md:hidden">
          <ul className="grid gap-1">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="block rounded-md px-3 py-2.5 text-base font-medium text-foreground hover:bg-accent"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-3 px-3 text-sm text-muted-foreground">Hotline {contact.emergencyHotline}</p>
        </nav>
      ) : null}
    </header>
  );
}
