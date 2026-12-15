"use client";

// Karya / Portfolio — section gelap, carousel phone mockup dengan dot indicator.
// (satu-satunya tempat gambar tampil; laptop 3D dihapus, three.js ikut hilang).

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Section from "@/components/ui/Section";
import Reveal from "@/components/ui/Reveal";
import { portfolio } from "@/lib/content";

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
          sizes="(max-width: 1024px) 70vw, 270px"
          loading="lazy"
          className="object-cover object-top"
        />
      </div>
      <Image
        src="/mockup/iphone-16-teal.png"
        alt=""
        fill
        sizes="270px"
        className="pointer-events-none object-contain"
      />
    </div>
  );
}

export default function Portfolio() {
  const scrollRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const dragStart = useRef({ x: 0, scrollLeft: 0 });
  const scrollEndTimer = useRef(null);

  const totalDots = 2;

  const getScrollLeft = (el, target) => {
    if (window.innerWidth < 1024) {
      return Math.max(0, target.offsetLeft - (el.clientWidth - target.clientWidth) / 2);
    }
    return target.offsetLeft;
  };

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    let closestIndex = 0;
    if (window.innerWidth < 1024) {
      const center = el.scrollLeft + el.clientWidth / 2;
      let minDiff = Infinity;
      Array.from(el.children).forEach((child, i) => {
        const childCenter = child.offsetLeft + child.clientWidth / 2;
        const diff = Math.abs(childCenter - center);
        if (diff < minDiff) {
          minDiff = diff;
          closestIndex = i;
        }
      });
    } else {
      const maxScroll = el.scrollWidth - el.clientWidth;
      closestIndex = maxScroll > 0 && el.scrollLeft > maxScroll / 2 ? 1 : 0;
    }
    setActiveIndex(closestIndex);

    clearTimeout(scrollEndTimer.current);
    if (!isDragging) {
      scrollEndTimer.current = setTimeout(() => {
        const currentEl = scrollRef.current;
        const target = currentEl?.children[closestIndex];
        if (currentEl && target) {
          const targetLeft = getScrollLeft(currentEl, target);
          if (Math.abs(currentEl.scrollLeft - targetLeft) > 4) {
            currentEl.scrollTo({ left: targetLeft, behavior: "smooth" });
          }
        }
      }, 120);
    }
  };

  const scrollTo = (index) => {
    const el = scrollRef.current;
    if (!el) return;
    const target = el.children[index];
    if (target) {
      el.scrollTo({ left: getScrollLeft(el, target), behavior: "smooth" });
      setActiveIndex(index);
    }
  };

  // Auto-scroll setiap 4 detik, jeda saat hover/touch/drag & hormati reduced-motion
  useEffect(() => {
    if (isDragging || isPaused) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const timer = setInterval(() => {
      const count = window.innerWidth < 1024 ? portfolio.length : totalDots;
      setActiveIndex((prev) => {
        const next = (prev + 1) % count;
        const el = scrollRef.current;
        const target = el?.children[next];
        if (el && target) {
          el.scrollTo({ left: getScrollLeft(el, target), behavior: "smooth" });
        }
        return next;
      });
    }, 4000);
    return () => clearInterval(timer);
  }, [isDragging, isPaused]);

  const onMouseDown = (e) => {
    const el = scrollRef.current;
    if (!el) return;
    setIsDragging(true);
    dragStart.current = { x: e.pageX, scrollLeft: el.scrollLeft };
  };

  const onMouseMove = (e) => {
    if (!isDragging || !scrollRef.current) return;
    e.preventDefault();
    const walk = e.pageX - dragStart.current.x;
    scrollRef.current.scrollLeft = dragStart.current.scrollLeft - walk;
  };

  const snapAfterSwipe = (deltaX) => {
    const maxIndex = (window.innerWidth < 1024 ? portfolio.length : totalDots) - 1;
    if (deltaX < -30) {
      scrollTo(Math.min(maxIndex, activeIndex + 1));
    } else if (deltaX > 30) {
      scrollTo(Math.max(0, activeIndex - 1));
    } else {
      scrollTo(activeIndex);
    }
  };

  const stopDragging = (e) => {
    if (!isDragging) return;
    setIsDragging(false);
    const endX = e?.pageX ?? dragStart.current.x;
    snapAfterSwipe(endX - dragStart.current.x);
  };

  const touchStartX = useRef(0);
  const onTouchStart = (e) => {
    setIsPaused(true);
    touchStartX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e) => {
    setIsPaused(false);
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    snapAfterSwipe(endX - touchStartX.current);
  };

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

      <div
        ref={scrollRef}
        onScroll={handleScroll}
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={stopDragging}
        onMouseLeave={(e) => {
          stopDragging(e);
          setIsPaused(false);
        }}
        onMouseEnter={() => setIsPaused(true)}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        className="relative mt-12 flex select-none gap-6 overflow-x-auto pb-2 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden lg:gap-10"
      >
        {portfolio.map((p, i) => (
          <Reveal
            key={p.title}
            delay={i * 0.07}
            className="w-[82vw] max-w-[340px] shrink-0 snap-start sm:w-[320px] lg:w-[calc((100%-5rem)/3)] lg:max-w-none"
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
      <div className="mt-8 flex items-center justify-center gap-2" role="tablist" aria-label="Navigasi portofolio">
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
              className={`h-2 rounded-full transition-all duration-300 ${
                i >= totalDots ? "lg:hidden" : ""
              } ${
                isActive
                  ? "w-7 bg-teal"
                  : "w-2 bg-white/25 hover:bg-white/50"
              }`}
            />
          );
        })}
      </div>
    </Section>
  );
}
