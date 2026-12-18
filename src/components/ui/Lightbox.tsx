"use client";

/* eslint-disable @next/next/no-img-element */
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import { lockScroll } from "@/components/motion/SmoothScroll";
import s from "./lightbox.module.css";

type Photo = { src: string; caption: string };
export type LightboxLabels = { title: string; close: string; prev: string; next: string };

/**
 * Photo viewer for article images. Every `a[data-lb]` inside a `[data-lightbox]` element opens here
 * (the links still point at the image, so modified clicks and no-JS keep working).
 * Arrows / Home / End / Esc on the keyboard, swipe sideways on touch screens, swipe down to close.
 */
export default function Lightbox({ labels }: { labels: LightboxLabels }) {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [index, setIndex] = useState(-1);
  const [dir, setDir] = useState<1 | -1 | 0>(0);
  const [loaded, setLoaded] = useState(false);
  const [drag, setDrag] = useState({ x: 0, y: 0 });
  const open = index >= 0;
  const trigger = useRef<HTMLElement | null>(null);
  const dialog = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const thumbs = useRef<HTMLDivElement>(null);
  const img = useRef<HTMLImageElement>(null);
  const pointer = useRef<{ id: number; x: number; y: number } | null>(null);
  const pathname = usePathname();
  const count = photos.length;

  const close = useCallback(() => setIndex(-1), []);
  const go = useCallback(
    (to: number, d: 1 | -1) => {
      if (count < 2) return;
      setDir(d);
      setIndex(((to % count) + count) % count);
    },
    [count],
  );
  const next = useCallback(() => go(index + 1, 1), [go, index]);
  const prev = useCallback(() => go(index - 1, -1), [go, index]);

  // Open from any article photo link.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element | null)?.closest?.<HTMLAnchorElement>("a[data-lb]");
      const scope = link?.closest("[data-lightbox]");
      if (!link || !scope) return;
      e.preventDefault();
      const links = Array.from(scope.querySelectorAll<HTMLAnchorElement>("a[data-lb]"));
      setPhotos(links.map((a) => ({ src: a.getAttribute("href") ?? "", caption: a.dataset.caption ?? a.querySelector("img")?.alt ?? "" })));
      trigger.current = link;
      setDir(0);
      setIndex(Math.max(0, links.indexOf(link)));
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  // Leaving the page closes the viewer.
  useEffect(() => close(), [pathname, close]);

  // Page behind: no scrolling while open; focus returns to the photo that opened the viewer.
  useEffect(() => {
    if (!open) return;
    const gap = window.innerWidth - document.documentElement.clientWidth;
    lockScroll(true);
    if (gap > 0) document.body.style.paddingRight = `${gap}px`;
    document.documentElement.dataset.lightbox = "open";
    closeBtn.current?.focus({ preventScroll: true });
    const back = trigger.current;
    return () => {
      lockScroll(false);
      document.body.style.paddingRight = "";
      delete document.documentElement.dataset.lightbox;
      back?.focus({ preventScroll: true });
    };
  }, [open]);

  // Keyboard: arrows, Home/End, Esc; Tab stays inside the dialog.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return close();
      if (e.key === "ArrowRight") return next();
      if (e.key === "ArrowLeft") return prev();
      if (e.key === "Home") return go(0, -1);
      if (e.key === "End") return go(count - 1, 1);
      if (e.key === "Tab" && dialog.current) {
        const f = Array.from(dialog.current.querySelectorAll<HTMLElement>("button:not([disabled])"));
        if (!f.length) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close, next, prev, go, count]);

  // New photo: show the spinner until it loads, preload its neighbours, keep its thumbnail in view.
  useEffect(() => {
    if (!open) return;
    const el = img.current;
    setLoaded(Boolean(el?.complete && el.naturalWidth)); // already in the cache
    setDrag({ x: 0, y: 0 });
    for (const d of [1, -1]) {
      const p = photos[(index + d + count) % count];
      if (p) new Image().src = p.src;
    }
    const t = thumbs.current?.children[index] as HTMLElement | undefined;
    t?.scrollIntoView({ block: "nearest", inline: "center", behavior: dir === 0 ? "auto" : "smooth" });
  }, [open, index, photos, count, dir]);

  // Touch: follow the finger, then change photo (sideways) or close (down).
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType === "mouse") return;
    pointer.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const p = pointer.current;
    if (!p || p.id !== e.pointerId) return;
    const dx = e.clientX - p.x;
    const dy = e.clientY - p.y;
    setDrag(Math.abs(dx) > Math.abs(dy) ? { x: count > 1 ? dx : dx / 4, y: 0 } : { x: 0, y: Math.max(0, dy) });
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const p = pointer.current;
    if (!p || p.id !== e.pointerId) return;
    pointer.current = null;
    const dx = e.clientX - p.x;
    const dy = e.clientY - p.y;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) && count > 1) return dx < 0 ? next() : prev();
    if (dy > 110 && dy > Math.abs(dx)) return close();
    setDrag({ x: 0, y: 0 });
  };

  if (!open || typeof document === "undefined") return null;
  const photo = photos[index];
  const many = count > 1;
  const dragging = drag.x !== 0 || drag.y !== 0;

  return createPortal(
    <div
      ref={dialog}
      className={s.root}
      role="dialog"
      aria-modal="true"
      aria-label={labels.title}
      style={{ "--fade": dragging ? Math.max(0.35, 1 - drag.y / 400) : 1 } as React.CSSProperties}
    >
      <div className={s.top}>
        <span className={s.counter} aria-live="polite">
          {many ? (
            <>
              <b>{String(index + 1).padStart(2, "0")}</b> / {String(count).padStart(2, "0")}
            </>
          ) : null}
        </span>
        <button ref={closeBtn} type="button" className={s.iconBtn} onClick={close} aria-label={labels.close} title={labels.close}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>

      <div
        className={s.stage}
        onClick={(e) => e.target === e.currentTarget && close()}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        {!loaded && <span className={s.spinner} aria-hidden="true" />}
        <img
          key={photo.src}
          ref={img}
          src={photo.src}
          alt={photo.caption}
          className={`${s.photo} ${dir === 1 ? s.fromRight : dir === -1 ? s.fromLeft : s.zoomIn} ${loaded ? s.ready : ""}`}
          style={dragging ? { transform: `translate3d(${drag.x}px, ${drag.y}px, 0) scale(${1 - drag.y / 2000})`, transition: "none", animation: "none" } : undefined}
          onLoad={() => setLoaded(true)}
          onError={() => setLoaded(true)}
          draggable={false}
        />
        {many && (
          <>
            <button type="button" className={`${s.iconBtn} ${s.nav} ${s.navPrev}`} onClick={prev} aria-label={labels.prev} title={labels.prev}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M15 5l-7 7 7 7" />
              </svg>
            </button>
            <button type="button" className={`${s.iconBtn} ${s.nav} ${s.navNext}`} onClick={next} aria-label={labels.next} title={labels.next}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </>
        )}
      </div>

      <p className={s.caption}>{photo.caption}</p>

      {many && (
        <div ref={thumbs} className={s.thumbs}>
          {photos.map((p, i) => (
            <button
              key={p.src + i}
              type="button"
              className={s.thumb}
              aria-current={i === index ? "true" : undefined}
              aria-label={`${i + 1} / ${count}${p.caption ? `: ${p.caption}` : ""}`}
              onClick={() => go(i, i >= index ? 1 : -1)}
            >
              <img src={p.src} alt="" loading="lazy" decoding="async" />
            </button>
          ))}
        </div>
      )}
    </div>,
    document.body,
  );
}
