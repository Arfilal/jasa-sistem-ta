"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Mengelola state dan interaksi carousel horizontal:
 * - Mobile (< 1024px): mengandalkan CSS scroll-snap native (tanpa JS fighting momentum)
 *   sehingga geser cepat/pelan tetap mulus tanpa patah atau mental balik.
 * - Desktop (>= 1024px): drag kanan/kiri via window listener + klik titik indikator.
 * - Auto-scroll hanya aktif saat section terlihat di viewport (IntersectionObserver)
 *   dan langsung jeda saat hover/sentuh serta reset saat interaksi manual.
 */
export function useCarousel({ itemCount, desktopDots = 2, intervalMs = 4000 }) {
  const scrollRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const isInViewRef = useRef(false);
  const isHoveredRef = useRef(false);
  const isTouchingRef = useRef(false);
  const isDraggingRef = useRef(false);
  const hasDraggedRef = useRef(false);
  const dragStartIndexRef = useRef(0);
  const activeIndexRef = useRef(0);
  const dragStart = useRef({ x: 0, scrollLeft: 0 });
  const programmaticTimer = useRef(null);
  const autoplayTimer = useRef(null);
  const isProgrammaticRef = useRef(false);

  const setIndex = useCallback((idx) => {
    activeIndexRef.current = idx;
    setActiveIndex(idx);
  }, []);

  const getScrollLeft = useCallback((el, target) => {
    if (window.innerWidth < 1024) {
      return Math.max(0, target.offsetLeft - (el.clientWidth - target.clientWidth) / 2);
    }
    return target.offsetLeft;
  }, []);

  const stopAutoplay = useCallback(() => {
    clearTimeout(autoplayTimer.current);
    autoplayTimer.current = null;
  }, []);

  const scrollToRef = useRef(null);

  const scheduleAutoplay = useCallback(() => {
    stopAutoplay();
    if (typeof window === "undefined") return;
    if (
      !isInViewRef.current ||
      isHoveredRef.current ||
      isDraggingRef.current ||
      isTouchingRef.current
    ) {
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    autoplayTimer.current = setTimeout(() => {
      if (
        !isInViewRef.current ||
        isHoveredRef.current ||
        isDraggingRef.current ||
        isTouchingRef.current
      ) {
        return;
      }
      const count = window.innerWidth < 1024 ? itemCount : desktopDots;
      const next = (activeIndexRef.current + 1) % count;
      scrollToRef.current?.(next);
    }, intervalMs);
  }, [stopAutoplay, itemCount, desktopDots, intervalMs]);

  const scrollTo = useCallback(
    (index) => {
      const el = scrollRef.current;
      if (!el) return;
      const target = el.children[index];
      if (!target) return;

      stopAutoplay();
      isProgrammaticRef.current = true;
      clearTimeout(programmaticTimer.current);
      programmaticTimer.current = setTimeout(() => {
        isProgrammaticRef.current = false;
      }, 600);

      setIndex(index);
      el.scrollTo({ left: getScrollLeft(el, target), behavior: "smooth" });
      scheduleAutoplay();
    },
    [stopAutoplay, getScrollLeft, setIndex, scheduleAutoplay]
  );

  useEffect(() => {
    scrollToRef.current = scrollTo;
  }, [scrollTo]);

  const snapAfterDesktopDrag = useCallback(
    (deltaX, baseIndex) => {
      const count = window.innerWidth < 1024 ? itemCount : desktopDots;
      const current = baseIndex ?? activeIndexRef.current;

      if (deltaX < -30) {
        scrollTo((current + 1) % count);
      } else if (deltaX > 30) {
        scrollTo((current - 1 + count) % count);
      } else if (hasDraggedRef.current) {
        scrollTo(current);
      } else {
        scheduleAutoplay();
      }
    },
    [itemCount, desktopDots, scrollTo, scheduleAutoplay]
  );

  const handleScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el || isProgrammaticRef.current) return;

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

    if (closestIndex !== activeIndexRef.current) {
      setIndex(closestIndex);
    }
  }, [setIndex]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        isInViewRef.current = entry.isIntersecting;
        if (entry.isIntersecting) {
          scheduleAutoplay();
        } else {
          stopAutoplay();
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      stopAutoplay();
      clearTimeout(programmaticTimer.current);
    };
  }, [scheduleAutoplay, stopAutoplay]);

  const onMouseDown = useCallback(
    (e) => {
      if (e.button !== 0) return;
      const el = scrollRef.current;
      if (!el) return;

      if (!e.target.closest("a, button")) {
        e.preventDefault();
      }

      stopAutoplay();
      isProgrammaticRef.current = false;
      clearTimeout(programmaticTimer.current);
      el.scrollTo({ left: el.scrollLeft, behavior: "instant" });

      isDraggingRef.current = true;
      hasDraggedRef.current = false;
      dragStartIndexRef.current = activeIndexRef.current;
      dragStart.current = { x: e.clientX, scrollLeft: el.scrollLeft };

      const onWindowMove = (moveEvent) => {
        if (!isDraggingRef.current || !scrollRef.current) return;
        moveEvent.preventDefault();
        const walk = moveEvent.clientX - dragStart.current.x;
        if (Math.abs(walk) > 5) hasDraggedRef.current = true;
        scrollRef.current.scrollLeft = dragStart.current.scrollLeft - walk;
      };

      const onWindowUp = (upEvent) => {
        window.removeEventListener("mousemove", onWindowMove);
        window.removeEventListener("mouseup", onWindowUp);
        if (!isDraggingRef.current) return;
        isDraggingRef.current = false;
        snapAfterDesktopDrag(
          upEvent.clientX - dragStart.current.x,
          dragStartIndexRef.current
        );
      };

      window.addEventListener("mousemove", onWindowMove);
      window.addEventListener("mouseup", onWindowUp);
    },
    [stopAutoplay, snapAfterDesktopDrag]
  );

  const onWheel = useCallback(
    (e) => {
      const el = scrollRef.current;
      if (!el) return;
      if (e.shiftKey && e.deltaY !== 0) {
        e.preventDefault();
        stopAutoplay();
        el.scrollLeft += e.deltaY;
        scheduleAutoplay();
      }
    },
    [stopAutoplay, scheduleAutoplay]
  );

  const onClickCapture = useCallback((e) => {
    if (hasDraggedRef.current) {
      e.preventDefault();
      e.stopPropagation();
      hasDraggedRef.current = false;
    }
  }, []);

  const wrapperProps = {
    onMouseEnter: () => {
      isHoveredRef.current = true;
      stopAutoplay();
    },
    onMouseLeave: () => {
      isHoveredRef.current = false;
      if (!isDraggingRef.current) scheduleAutoplay();
    },
  };

  const containerProps = {
    ref: scrollRef,
    onScroll: handleScroll,
    onMouseDown,
    onWheel,
    onClickCapture,
    onTouchStart: () => {
      isTouchingRef.current = true;
      stopAutoplay();
      isProgrammaticRef.current = false;
      clearTimeout(programmaticTimer.current);
    },
    onTouchEnd: () => {
      isTouchingRef.current = false;
      scheduleAutoplay();
    },
    onTouchCancel: () => {
      isTouchingRef.current = false;
      scheduleAutoplay();
    },
  };

  return { activeIndex, scrollTo, wrapperProps, containerProps };
}
