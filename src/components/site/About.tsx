import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowUpRight,
  Award,
  Camera,
  CheckCircle2,
  FlaskConical,
  HeartPulse,
  Newspaper,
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

export function About() {
  const [galleryItems, setGalleryItems] = useState<NewsItem[]>(fallbackNewsPosts);

  useEffect(() => {
    let active = true;
    fetchNewsPosts()
      .then((posts) => {
        if (!active || posts.length === 0) return;
        const mapped: NewsItem[] = posts
          .filter((p) => p.is_published)
          .slice(0, 4)
          .map((p) => ({
            id: p.id,
            title: p.title,
            category: p.category,
            summary: p.summary,
            content: p.content,
            imageUrl: p.image_url,
            isFeaturedPhoto: p.is_featured_photo,
            createdAt: p.created_at,
          }));
        if (mapped.length > 0) setGalleryItems(mapped);
      })
      .catch(() => {
        // Keep fallback items if offline
      });
    return () => {
      active = false;
    };
  }, []);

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

        {/* 2. Company Photo Gallery & Recent Updates */}
        <div className="rounded-3xl border border-border bg-card p-6 shadow-soft sm:p-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-primary uppercase">
                <Camera className="size-4" />
                Inside Laksetha & Community Updates
              </div>
              <h3 className="mt-1 text-2xl font-bold text-foreground">
                Our Facilities, Team & Recent Highlights
              </h3>
            </div>
            <Link
              to="/news"
              className="inline-flex items-center gap-1.5 rounded-xl bg-primary/10 px-4 py-2 text-sm font-semibold text-primary transition-colors hover:bg-primary/15"
            >
              <Newspaper className="size-4" />
              View All News & Photos
              <ArrowUpRight className="size-4" />
            </Link>
          </div>

          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {galleryItems.slice(0, 3).map((item) => (
              <Link
                key={item.id}
                to="/news"
                className="group overflow-hidden rounded-2xl border border-border bg-background transition-all hover:-translate-y-0.5 hover:shadow-card"
              >
                <div className="aspect-[16/10] w-full overflow-hidden bg-secondary">
                  <img
                    src={item.imageUrl || labTechnologistImg}
                    alt={item.title}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="p-4">
                  <span className="inline-block rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-semibold text-primary">
                    {item.category}
                  </span>
                  <h4 className="mt-2 line-clamp-1 font-semibold text-foreground group-hover:text-primary">
                    {item.title}
                  </h4>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                    {item.summary}
                  </p>
                </div>
              </Link>
            ))}
          </div>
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