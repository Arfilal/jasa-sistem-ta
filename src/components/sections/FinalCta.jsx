import Image from "next/image";
import Reveal from "@/components/ui/Reveal";
import CTAButton from "@/components/ui/CTAButton";
import { WhatsAppIcon } from "@/components/ui/icons";
import { site } from "@/lib/content";

const row1 = [
  { name: "Next.js", src: "/img/Next.js.png", anim: "animate-float-1" },
  { name: "Laravel", src: "/img/laravel.png", anim: "animate-float-2" },
  { name: "React", src: "/img/react.png", anim: "animate-float-3" },
  { name: "Tailwind CSS", src: "/img/Tailwind.png", anim: "animate-float-1" },
  { name: "Bootstrap", src: "/img/Bootstrap.png", anim: "animate-float-2" },
];

const row2 = [
  { name: "Flutter", src: "/img/flutter.png", anim: "animate-float-3" },
  { name: "JavaScript", src: "/img/JavaScript.png", anim: "animate-float-1" },
  { name: "PHP", src: "/img/PHP.png", anim: "animate-float-2" },
  { name: "MySQL", src: "/img/MySQL.png", anim: "animate-float-3" },
  { name: "CodeIgniter", src: "/img/CI.png", anim: "animate-float-1" },
];

// Duplicate items for smooth continuous infinite marquee looping
const marqueeRow1 = [...row1, ...row1, ...row1, ...row1];
const marqueeRow2 = [...row2, ...row2, ...row2, ...row2];

// Final CTA: Full-bleed teal, headline besar + UI gerak-gerak tech stack di sampingnya.
export default function FinalCta() {
  return (
    <section aria-labelledby="cta-h" className="relative overflow-hidden bg-teal-deep px-6 py-16 sm:py-24 lg:py-32">
      {/* Background ambient lighting */}
      <div className="pointer-events-none absolute -right-20 -top-20 h-96 w-96 rounded-full bg-teal-400/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-20 -left-20 h-96 w-96 rounded-full bg-white/10 blur-3xl" />

      <div className="relative z-10 mx-auto w-full max-w-7xl">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-12">
          {/* Column Kiri: Headline + Description + CTA */}
          <div className="lg:col-span-6 xl:col-span-6">
            <Reveal>
              <h2
                id="cta-h"
                className="text-[clamp(2.25rem,5vw,4.25rem)] font-extrabold leading-[1.05] tracking-[-0.03em] text-white"
              >
                Wujudkan Sistem Digital Anda.
              </h2>
              <p className="mt-6 max-w-[52ch] text-[1.0625rem] leading-relaxed text-white/85">
                Konsultasikan kebutuhan sistem Anda secara gratis. Dapatkan estimasi 
                biaya dan waktu pengerjaan yang presisi.
              </p>
              <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-4">
                <CTAButton href={site.wa} external variant="inverse">
                  <WhatsAppIcon />
                  {site.waLabel}
                </CTAButton>
              </div>
            </Reveal>
          </div>

          {/* Column Kanan: Moving Tech Stack UI */}
          <div className="min-w-0 lg:col-span-6 xl:col-span-6">
            <Reveal delay={0.15}>
              <div className="relative overflow-hidden rounded-2xl border border-white/15 bg-white/5 p-4 backdrop-blur-md shadow-2xl sm:p-6">
                {/* Header Badge */}
                <div className="mb-6 flex items-center justify-between border-b border-white/10 pb-4">
                  <div className="flex items-center gap-2">
                    <span className="flex h-2.5 w-2.5 rounded-full bg-teal-300 animate-pulse" />
                    <span className="font-mono text-xs font-semibold uppercase tracking-wider text-teal-100">
                      Teknologi & Framework
                    </span>
                  </div>
                  {/* <span className="font-mono text-[11px] text-white/50">
                    Modern & Scalable Stack
                  </span> */}
                </div>

                {/* Gradient overlay edges */}
                <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-8 bg-gradient-to-r from-teal-deep to-transparent opacity-80 sm:w-16" />
                <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-8 bg-gradient-to-l from-teal-deep to-transparent opacity-80 sm:w-16" />

                <div className="flex flex-col gap-1 py-2">
                  {/* Marquee Row 1 */}
                  <div className="flex overflow-hidden py-3">
                    <div className="animate-marquee-left flex gap-4">
                      {marqueeRow1.map((item, idx) => (
                        <div
                          key={`r1-${idx}`}
                          className={`flex items-center gap-3 rounded-xl border border-white/15 bg-white/10 px-4 py-2.5 backdrop-blur-sm transition-all hover:scale-105 hover:bg-white/20 hover:border-white/30 shadow-md ${item.anim}`}
                        >
                          <div className="relative h-7 w-7 flex-shrink-0">
                            <Image
                              src={item.src}
                              alt={item.name}
                              fill
                              unoptimized
                              className="object-contain"
                              sizes="28px"
                            />
                          </div>
                          <span className="whitespace-nowrap text-sm font-semibold text-white">
                            {item.name}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Marquee Row 2 */}
                  <div className="flex overflow-hidden py-3">
                    <div className="animate-marquee-right flex gap-4">
                      {marqueeRow2.map((item, idx) => (
                        <div
                          key={`r2-${idx}`}
                          className={`flex items-center gap-3 rounded-xl border border-white/15 bg-white/10 px-4 py-2.5 backdrop-blur-sm transition-all hover:scale-105 hover:bg-white/20 hover:border-white/30 shadow-md ${item.anim}`}
                        >
                          <div className="relative h-7 w-7 flex-shrink-0">
                            <Image
                              src={item.src}
                              alt={item.name}
                              fill
                              unoptimized
                              className="object-contain"
                              sizes="28px"
                            />
                          </div>
                          <span className="whitespace-nowrap text-sm font-semibold text-white">
                            {item.name}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}