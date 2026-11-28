import { Cpu, FileCheck2, Microscope, UserRoundCheck } from "lucide-react";

import { SectionHeading } from "./SectionHeading";

const FEATURES = [
  {
    icon: Microscope,
    title: "Laboratory accuracy",
    text: "Every sample is processed under strict quality control, with internal checks on each batch before a result is released.",
  },
  {
    icon: Cpu,
    title: "Modern automated equipment",
    text: "Fully automated analysers reduce manual handling and deliver consistent, repeatable results.",
  },
  {
    icon: UserRoundCheck,
    title: "Qualified medical staff",
    text: "Trained medical laboratory technologists and experienced phlebotomists care for you at every step.",
  },
  {
    icon: FileCheck2,
    title: "Fast report delivery",
    text: "Routine reports are prepared quickly and can be collected at your center or sent to you on WhatsApp.",
  },
];

export function About() {
  return (
    <section id="about" className="bg-background py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading eyebrow="About us" title="Results your doctor can rely on">
          Laksetha Diagnostic Service brings laboratory testing and specialist consultations
          together, so families across Sri Lanka get dependable answers close to home.
        </SectionHeading>

        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <li key={title} className="rounded-2xl border border-border bg-card p-6 shadow-card">
              <span className="grid size-12 place-items-center rounded-xl bg-accent text-accent-foreground">
                <Icon className="size-6" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-lg font-semibold text-foreground">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
