import { ArrowRight, CalendarCheck, Home, MapPin, ShieldCheck } from "lucide-react";

import heroImage from "@/assets/laksetha-lab-technologist.jpg";
import { Button } from "@/components/ui/button";

export function Hero() {
  return (
    <section id="top" className="relative isolate overflow-hidden bg-hero">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-1.5 text-sm font-medium text-accent-foreground shadow-xs">
            <ShieldCheck className="size-4 text-primary" aria-hidden="true" />
            Medical laboratory &amp; doctor channeling · Sri Lanka
          </p>
          <h1 className="mt-5 text-4xl font-semibold leading-[1.08] text-foreground sm:text-5xl lg:text-[3.4rem]">
            Laksetha Diagnostic Service
            <span className="mt-2 block text-primary">Accurate tests. Trusted specialists.</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg text-muted-foreground">
            Reliable laboratory testing and specialist doctor channeling under one roof — with
            convenient centers, home sample collection and booking in a single WhatsApp message.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg" className="h-12 px-6 text-base shadow-soft">
              <a href="#booking">
                <CalendarCheck />
                Channel a Doctor / Book Test
              </a>
            </Button>
            <Button asChild size="lg" variant="outline" className="h-12 px-6 text-base">
              <a href="#centers">
                <MapPin />
                Find a Center
                <ArrowRight />
              </a>
            </Button>
          </div>

          <ul className="mt-8 grid gap-x-6 gap-y-2 text-sm text-muted-foreground sm:grid-cols-3">
            {["Automated analysers", "Qualified medical staff", "Fast report delivery"].map((item) => (
              <li key={item} className="flex items-center gap-2">
                <span className="size-1.5 shrink-0 rounded-full bg-primary" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative mx-auto w-full max-w-md lg:max-w-none">
          <div
            className="absolute -inset-3 -z-10 rounded-[2.25rem] bg-brand-gradient opacity-15 blur-2xl"
            aria-hidden="true"
          />
          <img
            src={heroImage}
            alt="Laboratory technologist preparing blood samples beside an automated analyser"
            width={1024}
            height={1280}
            fetchPriority="high"
            className="aspect-[4/5] w-full rounded-[2rem] object-cover shadow-soft sm:aspect-[5/6] lg:aspect-[4/5]"
          />
          <div className="absolute -bottom-5 left-4 right-4 flex items-center gap-3 rounded-2xl border border-border bg-background p-4 shadow-card sm:left-auto sm:right-6 sm:w-72">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent text-accent-foreground">
              <Home className="size-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-foreground">Home-visit collection</p>
              <p className="text-sm text-muted-foreground">Blood samples taken at your doorstep</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
