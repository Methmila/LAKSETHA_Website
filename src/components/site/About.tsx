import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowUpRight,
  Award,
  Calendar,
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FlaskConical,
  HeartPulse,
  Newspaper,
  Pin,
  Share2,
} from "lucide-react";

import labTechnologistImg from "@/assets/laksetha-lab-technologist.jpg";
import { contact, fallbackNewsPosts, type NewsItem } from "@/data/clinicData";
import { fetchNewsPosts } from "@/lib/backendApi";
import { SectionHeading } from "./SectionHeading";

const HIGHLIGHTS = [
  {
    icon: FlaskConical,
    title: "Automated Precision Analyzers",
    description: "Calibrated diagnostic equipment delivering high-accuracy pathology results.",
  },
  {
    icon: Award,
    title: "Qualified Medical Professionals",
    description: "Experienced MLTs, phlebotomists, and visiting specialist consultants.",
  },
  {
    icon: HeartPulse,
    title: "Patient-First Convenience",
    description: "Early morning collection hours, home visits, and instant WhatsApp reports.",
  },
];

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
const ROTATION_INTERVAL_MS = 60_000; // 1 minute

export function About() {
  const [spotlightItems, setSpotlightItems] = useState<NewsItem[]>(fallbackNewsPosts);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    let active = true;
    fetchNewsPosts()
      .then((posts) => {
        if (!active || posts.length === 0) return;
        const now = Date.now();

        const recentOrPinned: NewsItem[] = posts
          .filter((p) => {
            if (!p.is_published) return false;
            if (p.is_pinned) return true;
            const createdTime = new Date(p.created_at).getTime();
            return !Number.isNaN(createdTime) && now - createdTime <= SEVEN_DAYS_MS;
          })
          .map((p) => ({
            id: p.id,
            title: p.title,
            category: p.category,
            summary: p.summary,
            content: p.content,
            imageUrl: p.image_url,
            isFeaturedPhoto: p.is_featured_photo,
            isPinned: Boolean(p.is_pinned),
            createdAt: p.created_at,
          }));

        setSpotlightItems(recentOrPinned);
        setActiveIndex(0);
      })
      .catch(() => {
        // Keep fallback items if offline
      });
    return () => {
      active = false;
    };
  }, []);

  // Auto-rotate every 1 minute
  useEffect(() => {
    if (spotlightItems.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % spotlightItems.length);
    }, ROTATION_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [spotlightItems.length]);

  const count = spotlightItems.length;
  const safeIndex = count > 0 ? activeIndex % count : 0;
  const prevIndex = count > 1 ? (safeIndex - 1 + count) % count : -1;
  const nextIndex = count > 1 ? (safeIndex + 1) % count : -1;

  const goPrev = () => {
    if (count <= 1) return;
    setActiveIndex((prev) => (prev - 1 + count) % count);
  };

  const goNext = () => {
    if (count <= 1) return;
    setActiveIndex((prev) => (prev + 1) % count);
  };

  const socials = [
    {
      name: "Facebook",
      handle: "@LaksethaDiagnostics",
      href: contact.socialLinks.facebook,
      badge: "Community & Camps",
      color: "hover:border-blue-500/40 hover:bg-blue-500/5",
    },
    {
      name: "Instagram",
      handle: "@laksetha.lab",
      href: contact.socialLinks.instagram,
      badge: "Health Tips & Photos",
      color: "hover:border-pink-500/40 hover:bg-pink-500/5",
    },
    {
      name: "YouTube",
      handle: "Laksetha Health TV",
      href: contact.socialLinks.youtube,
      badge: "Doctor Talks",
      color: "hover:border-red-500/40 hover:bg-red-500/5",
    },
    {
      name: "TikTok",
      handle: "@laksethadiagnostics",
      href: contact.socialLinks.tiktok,
      badge: "Quick Wellness",
      color: "hover:border-teal-500/40 hover:bg-teal-500/5",
    },
  ];

  const renderBlurredSideCard = (item: NewsItem, onClick: () => void, label: string) => (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="hidden lg:flex flex-col text-left overflow-hidden rounded-2xl border border-border/70 bg-background/80 scale-95 opacity-60 blur-[2.5px] transition-all duration-700 hover:blur-[1px] hover:opacity-85 cursor-pointer select-none"
    >
      <div className="aspect-[16/10] w-full overflow-hidden bg-secondary">
        <img
          src={item.imageUrl || labTechnologistImg}
          alt={item.title}
          className="h-full w-full object-cover"
        />
      </div>
      <div className="p-4">
        <span className="inline-block rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-semibold text-primary">
          {item.category}
        </span>
        <h4 className="mt-2 line-clamp-1 font-semibold text-foreground">{item.title}</h4>
        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
          {item.summary}
        </p>
      </div>
    </button>
  );

  const activeItem = count > 0 ? spotlightItems[safeIndex] : undefined;

  return (
    <section id="about" className="border-b border-border/60 bg-secondary/40 py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-16">
        {/* 1. Company Overview Bento */}
        <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
          <div>
            <SectionHeading eyebrow="About Laksetha" title="Modern Diagnostics Built on Trust">
              Laksetha Diagnostic Service combines accredited laboratory standards with accessible
              specialist doctor channeling so patients receive timely, accurate care.
            </SectionHeading>

            <ul className="mt-6 space-y-3 text-sm text-foreground">
              {[
                "Strict daily internal & external laboratory quality assurance",
                "Multiple sample collection points & specialist channeling centers",
                "Direct WhatsApp report delivery & appointment confirmation",
              ].map((point) => (
                <li key={point} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="grid gap-4">
            {HIGHLIGHTS.map(({ icon: Icon, title, description }) => (
              <div
                key={title}
                className="flex items-start gap-4 rounded-2xl border border-border bg-card p-5 shadow-xs transition-all hover:shadow-card"
              >
                <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="size-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">{title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 2. Auto-Rotating Center-Focus News & Photo Spotlight */}
        <div className="rounded-3xl border border-border bg-card p-6 shadow-soft sm:p-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-primary uppercase">
                <Camera className="size-4" />
                Latest Weekly Highlights & Pinned Updates
              </div>
              <h3 className="mt-1 text-2xl font-bold text-foreground">
                Inside Laksetha & Community News
              </h3>
            </div>

            <div className="flex items-center gap-2 self-start sm:self-auto">
              {count > 1 && (
                <div className="flex items-center gap-1.5 mr-1">
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label="Previous news"
                    className="inline-flex size-9 items-center justify-center rounded-xl border border-border bg-background text-foreground transition-colors hover:bg-secondary"
                  >
                    <ChevronLeft className="size-4" />
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="Next news"
                    className="inline-flex size-9 items-center justify-center rounded-xl border border-border bg-background text-foreground transition-colors hover:bg-secondary"
                  >
                    <ChevronRight className="size-4" />
                  </button>
                </div>
              )}

              <Link
                to="/news"
                className="inline-flex items-center gap-1.5 rounded-xl bg-primary/10 px-4 py-2 text-sm font-semibold text-primary transition-colors hover:bg-primary/15"
              >
                <Newspaper className="size-4" />
                All News
                <ArrowUpRight className="size-4" />
              </Link>
            </div>
          </div>

          {activeItem ? (
            <div className="mt-8">
              <div
                className={
                  count >= 3
                    ? "grid items-center gap-5 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.35fr)_minmax(0,0.85fr)]"
                    : count === 2
                      ? "grid items-center gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,0.85fr)]"
                      : "mx-auto max-w-2xl"
                }
              >
                {/* Left Blurred Card (when 3 or more items) */}
                {count >= 3 &&
                  prevIndex >= 0 &&
                  spotlightItems[prevIndex] &&
                  renderBlurredSideCard(spotlightItems[prevIndex], goPrev, "Show previous news")}

                {/* Center Enlarged & Sharp Active Card */}
                <Link
                  key={activeItem.id}
                  to="/news"
                  className="group relative z-10 overflow-hidden rounded-3xl border-2 border-primary/25 bg-background shadow-xl transition-all duration-700 hover:border-primary/50"
                >
                  <div className="relative aspect-[16/9] w-full overflow-hidden bg-secondary">
                    <img
                      src={activeItem.imageUrl || labTechnologistImg}
                      alt={activeItem.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute top-3 left-3 flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-background/90 px-3 py-1 text-xs font-bold text-primary shadow-xs backdrop-blur-xs">
                        {activeItem.category}
                      </span>
                      {activeItem.isPinned && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/95 px-2.5 py-1 text-[11px] font-bold text-white shadow-xs">
                          <Pin className="size-3" />
                          Pinned
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="p-5 sm:p-6">
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="size-3.5 text-primary" />
                        {new Date(activeItem.createdAt).toLocaleDateString()}
                      </span>
                      {count > 1 && (
                        <span>
                          {safeIndex + 1} of {count} · Switches every 1 min
                        </span>
                      )}
                    </div>

                    <h4 className="mt-2 text-xl font-bold text-foreground group-hover:text-primary sm:text-2xl">
                      {activeItem.title}
                    </h4>
                    <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                      {activeItem.summary}
                    </p>
                    <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-primary">
                      Read full story & view gallery
                      <ArrowUpRight className="size-3.5" />
                    </div>
                  </div>
                </Link>

                {/* Right Blurred Card (when 2 or more items) */}
                {count >= 2 &&
                  nextIndex >= 0 &&
                  spotlightItems[nextIndex] &&
                  renderBlurredSideCard(spotlightItems[nextIndex], goNext, "Show next news")}
              </div>

              {/* Slide Dot Indicators */}
              {count > 1 && (
                <div className="mt-6 flex items-center justify-center gap-2">
                  {spotlightItems.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      aria-label={`View slide ${idx + 1}`}
                      onClick={() => setActiveIndex(idx)}
                      className={`h-2 rounded-full transition-all ${
                        idx === safeIndex
                          ? "w-7 bg-primary"
                          : "w-2 bg-border hover:bg-muted-foreground/50"
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="mt-6 rounded-2xl border border-border bg-background p-8 text-center">
              <p className="text-sm text-muted-foreground">
                No new or pinned announcements this week.
              </p>
              <Link
                to="/news"
                className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
              >
                Browse past posts in News Archive
                <ArrowUpRight className="size-4" />
              </Link>
            </div>
          )}
        </div>

        {/* 3. Official Social Media Channels */}
        <div className="rounded-3xl border border-border bg-card p-6 shadow-xs sm:p-8">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-primary uppercase">
                <Share2 className="size-4" />
                Connect With Us Online
              </div>
              <h3 className="mt-1 text-xl font-bold text-foreground">
                Follow Laksetha Diagnostic Service on Social Media
              </h3>
            </div>
            <p className="text-sm text-muted-foreground">
              Stay updated on health awareness camps, new specialist visits & wellness tips.
            </p>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {socials.map((s) => (
              <a
                key={s.name}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                className={`flex items-center justify-between rounded-2xl border border-border bg-background p-4 transition-all ${s.color}`}
              >
                <div>
                  <span className="text-[11px] font-semibold text-primary">{s.badge}</span>
                  <div className="mt-0.5 font-bold text-foreground">{s.name}</div>
                  <div className="text-xs text-muted-foreground">{s.handle}</div>
                </div>
                <ArrowUpRight className="size-4 text-muted-foreground" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}