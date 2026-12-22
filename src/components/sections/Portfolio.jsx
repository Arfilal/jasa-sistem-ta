"use client";

// Karya / Portfolio — section gelap, carousel phone mockup dengan dot indicator.
// (satu-satunya tempat gambar tampil; laptop 3D dihapus, three.js ikut hilang).

import Image from "next/image";
import Section from "@/components/ui/Section";
import Reveal from "@/components/ui/Reveal";
import { portfolio } from "@/lib/content";
import { useCarousel } from "@/lib/useCarousel";

// Cetak tebal frasa penekanan tanpa mengubah teks (descBold ⊆ desc).
function rich(desc, bolds) {
  const pattern = new RegExp(
    `(${bolds.map((b) => b.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`,
    "g"
  );
  return desc.split(pattern).map((part, i) =>
    bolds.includes(part) ? (
      <strong key={i} className="font-semibold text-white">
        {part}
      </strong>
    ) : (
      <span key={i}>{part}</span>
    )
  );
}

function Tags({ tags }) {
  return (
    <div className="flex flex-wrap gap-2">
      {tags.map((t) => (
        <span
          key={t}
          className="rounded-full border border-white/20 px-3 py-1.5 font-mono text-[11px] uppercase tracking-wide text-white/50"
        >
          {t}
        </span>
      ))}
    </div>
  );
}

function Phone({ src, alt }) {
  return (
    <div className="relative mx-auto aspect-[1379/2756] w-full max-w-[270px]">
      {/* radius ~164px PNG (sedikit > hole 160px) agar sudut SS terpotong
          di dalam lubang layar — sudut persegi menembus lengkung body. */}
      <div
        className="absolute overflow-hidden"
        style={{ inset: "3.63% 7.25%", borderRadius: "14% / 6.4%" }}
      >
        <Image
          src={src}
          alt={alt}
          fill
          draggable={false}
          sizes="(max-width: 1024px) 70vw, 270px"
          loading="lazy"
          className="object-cover object-top"
        />
      </div>
      <Image
        src="/mockup/iphone-16-teal.png"
        alt=""
        fill
        draggable={false}
        sizes="270px"
        className="pointer-events-none object-contain"
      />
    </div>
  );
}

export default function Portfolio() {
  const totalDots = 2;
  const { activeIndex, scrollTo, wrapperProps, containerProps } = useCarousel({
    itemCount: portfolio.length,
    desktopDots: totalDots,
  });

  return (
    <Section id="karya" labelledby="karya-h" wide className="bg-ink">
      <Reveal>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <h2
              id="karya-h"
              className="max-w-[22ch] text-[clamp(2rem,4.5vw,3.5rem)] font-bold leading-[1.08] tracking-[-0.02em] text-white"
            >
              Portofolio
            </h2>
            <p className="mt-3 max-w-[46ch] leading-relaxed text-white/60">
              Daftar proyek yang telah dikerjakan.
            </p>
          </div>
        </div>
      </Reveal>

      <div {...wrapperProps}>
        <div
          {...containerProps}
          className="relative mt-12 flex select-none gap-6 overflow-x-auto pb-2 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden max-lg:snap-x max-lg:snap-mandatory lg:gap-10"
        >
          {portfolio.map((p, i) => (
            <Reveal
              key={p.title}
              delay={i * 0.07}
              className="w-full shrink-0 max-lg:snap-center max-lg:snap-always sm:w-[320px] lg:w-[calc((100%-5rem)/3)]"
            >
              <article className="group flex h-full flex-col transition-transform duration-300 hover:-translate-y-1">
                <Phone src={p.img} alt={p.alt} />
                <div className="mt-6 flex flex-1 flex-col gap-3">
                  <p className="font-mono text-[11px] text-white/40">
                    {`0${i + 1}`}
                  </p>
                  <h3 className="text-lg font-bold leading-snug tracking-tight text-white">
                    {p.title}
                  </h3>
                  <p className="flex-1 text-sm leading-relaxed text-white/60">
                    {rich(p.desc, p.descBold)}
                  </p>
                  <Tags tags={p.tags} />
                  {p.url?.startsWith("http") && (
                    <a
                      href={p.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="mt-1 inline-flex w-fit items-center gap-1.5 font-mono text-xs font-medium text-teal transition-colors hover:text-white"
                    >
                      Kunjungi Website <span aria-hidden="true">↗</span>
                    </a>
                  )}
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        {/* Dot indicators: 4 titik di mobile, 2 titik di desktop */}
        <div
          className="mt-6 flex items-center justify-center"
          role="tablist"
          aria-label="Navigasi portofolio"
        >
          {portfolio.map((p, i) => {
            const isActive = i === activeIndex;
            return (
              <button
                key={p.title}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`Slide portofolio ${i + 1}`}
                onClick={() => scrollTo(i)}
                className={`group cursor-pointer p-2 ${
                  i >= totalDots ? "lg:hidden" : ""
                }`}
              >
                <span
                  className={`block h-2 rounded-full transition-all duration-300 ${
                    isActive
                      ? "w-7 bg-teal"
                      : "w-2 bg-white/30 group-hover:bg-white/60"
                  }`}
                />
              </button>
            );
          })}
        </div>
      </div>
    </Section>
  );
}
