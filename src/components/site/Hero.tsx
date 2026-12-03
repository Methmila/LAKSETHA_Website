import { Link } from "@tanstack/react-router";
import { ArrowRight, Clock, MapPin, Newspaper, ShieldCheck, Sparkles } from "lucide-react";

import labTechnologistImg from "@/assets/laksetha-lab-technologist.jpg";
import { WhatsAppIcon } from "./icons";

export function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-border/60 bg-gradient-to-b from-primary/5 via-background to-background py-14 sm:py-22">
      {/* Subtle decorative glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-0 h-96 w-96 rounded-full bg-primary/10 blur-3xl"
      />

      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
        <div className="space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3.5 py-1.5 text-xs font-semibold text-primary">
            <Sparkles className="size-3.5" />
            Trusted Diagnostic & Specialist Channeling Network
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-5xl sm:leading-[1.12]">
            Accurate Lab Diagnostics &{" "}
            <span className="text-primary">Specialist Channeling</span> Near You.
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Fast, reliable blood testing, home-visit sample collection, and convenient doctor
            appointments across our branches—book directly on WhatsApp in seconds.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <a
              href="#booking"
              className="inline-flex h-12 items-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-sm transition-all hover:opacity-95"
            >
              <WhatsAppIcon className="size-5" />
              Channel Doctor / Book Test
            </a>
            <a
              href="#centers"
              className="inline-flex h-12 items-center gap-2 rounded-xl border border-border bg-card px-5 text-sm font-semibold text-foreground shadow-xs transition-colors hover:bg-secondary"
            >
              <MapPin className="size-4 text-primary" />
              Find a Branch
            </a>
            <Link
              to="/news"
              className="inline-flex h-12 items-center gap-1.5 px-3 text-sm font-semibold text-primary hover:underline"
            >
              <Newspaper className="size-4" />
              Latest News
              <ArrowRight className="size-4" />
            </Link>
          </div>

          {/* Modern Feature Pills */}
          <div className="grid grid-cols-3 gap-3 pt-4 sm:max-w-lg">
            <div className="rounded-2xl border border-border bg-card/80 p-3.5 shadow-xs">
              <ShieldCheck className="size-5 text-primary" />
              <div className="mt-1.5 text-sm font-bold text-foreground">ISO-Grade</div>
              <div className="text-xs text-muted-foreground">Quality Control</div>
            </div>
            <div className="rounded-2xl border border-border bg-card/80 p-3.5 shadow-xs">
              <Clock className="size-5 text-primary" />
              <div className="mt-1.5 text-sm font-bold text-foreground">Same-Day</div>
              <div className="text-xs text-muted-foreground">Digital Reports</div>
            </div>
            <div className="rounded-2xl border border-border bg-card/80 p-3.5 shadow-xs">
              <MapPin className="size-5 text-primary" />
              <div className="mt-1.5 text-sm font-bold text-foreground">Home Visits</div>
              <div className="text-xs text-muted-foreground">Doorstep Testing</div>
            </div>
          </div>
        </div>

        {/* Modern Visual Card */}
        <div className="relative">
          <div className="overflow-hidden rounded-3xl border border-border bg-card p-2 shadow-soft">
            <img
              src={labTechnologistImg}
              alt="Laksetha Diagnostic Service medical laboratory technologist"
              className="h-[340px] w-full rounded-2xl object-cover sm:h-[420px]"
            />
          </div>

          {/* Floating Status Badge */}
          <div className="mt-4 rounded-2xl border border-border bg-card/95 p-4 shadow-card backdrop-blur-md sm:absolute sm:-bottom-5 sm:-left-6 sm:mt-0 sm:max-w-xs">
            <div className="flex items-center gap-3">
              <span className="flex size-3 rounded-full bg-emerald-500 ring-4 ring-emerald-500/20" />
              <div>
                <p className="text-xs font-bold text-foreground">Instant WhatsApp Desk</p>
                <p className="text-xs text-muted-foreground">
                  Check doctor availability & test prep anytime
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}