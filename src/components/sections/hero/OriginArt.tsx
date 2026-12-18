"use client";

import { useEffect, useRef } from "react";
import s from "./hero.module.css";

/*
 * "Cyberpoint | Origin": a purple dot expands into particles that form a sphere, cube, shield,
 * lock and infinity symbol, then fold back into the dot (24 s loop).
 * Adapted from the supplied animation: drawn on a transparent canvas so it sits on the hero
 * background, sized to its box, paused off screen / in hidden tabs, and still for reduced motion.
 */

const { sin: S, cos: C, PI: P, abs: A } = Math;
const T = P * 2;
const LOOP = 24;
const STILL_FRAME = 3.5; // the finished sphere, shown when motion is reduced

function shape(k: number, u: number, v: number, t: number): [number, number, number] {
  const a = T * u, b = T * v, x = C(a), y = S(a), q = v * 2 - 1;
  let r: number;
  switch (k) {
    case 0: {
      const l = P * q * 0.49, B = a + (t * T) / 10 + 0.34 * S(4 * l + (t * T * 3) / 20);
      return [C(l) * C(B), S(l), C(l) * S(B)];
    }
    case 1: {
      const side = Math.floor(4 * u), f = 8 * u - 2 * side - 1;
      let X = [1, -f, -1, f][side], Z = [f, 1, -f, -1][side], Y = q;
      if (v < 0.18 || v > 0.82) {
        const scale = Math.min(v, 1 - v) / 0.18;
        X *= scale;
        Z *= scale;
        Y = Math.sign(q);
      }
      const yaw = 0.72 + 0.31 * (t - 5), pitch = 0.46;
      const depth = Z * C(yaw) - X * S(yaw);
      return [0.68 * (X * C(yaw) + Z * S(yaw)), 0.68 * (Y * C(pitch) - depth * S(pitch)), 0.68 * (depth * C(pitch) + Y * S(pitch))];
    }
    case 2: {
      // Raised crest, straight flanks and tapered base.
      const hh = v * 76;
      let xx: number, yy: number, depth: number;
      if (hh < 62) {
        const f = ((hh - 0.5) / 61) * 2 - 1;
        xx = 0.84 * f;
        const top = -1.02 + 0.3 * (2 * A(f) - f * f), bottom = 1.08 - 0.54 * A(f) - 0.59 * A(f) ** 4;
        yy = top + ((bottom - top) * u * 128) / 127;
        depth = 0.37 * (1 - A(f)) + 0.06 * (1 - yy * yy);
      } else {
        const j = hh - 62.5, side = u < 0.5 ? 1 : -1, p = 2 * Math.min(u, 1 - u);
        const f = p < 0.29 ? p / 0.29 : p < 0.53 ? 1 : 1 - (p - 0.53) / 0.47;
        const scale = 1.015 - 0.006 * j;
        xx = 0.84 * f * side * scale;
        yy = scale * (p < 0.29 ? -1.02 + 0.3 * (2 * f - f * f) : p < 0.53 ? -0.72 + (0.67 * (p - 0.29)) / 0.24 : 1.08 - 0.54 * f - 0.59 * f ** 4);
        depth = 0.37 * (1 - f) + 0.06 * (1 - yy * yy) + 0.045 * S((P * j) / 13);
      }
      return [xx, yy, depth];
    }
    case 3: {
      if (v < 0.36) {
        const f = 5.14 * u - 1;
        r = 0.39 + (0.16 * v) / 0.36;
        return [r * C(Math.max(0, Math.min(P, f))), -0.45 - r * Math.max(0, S(f)) + 0.43 * Math.max(0, -f, f - P), 0.08 * S(b * 3)];
      }
      r = 0.7 + (0.31 * (v - 0.36)) / 0.64;
      const D = (x ** 8 + y ** 8) ** -0.125;
      return [0.83 * r * x * D, 0.37 + 0.6 * r * y * D, 0.13 * S(3 * b)];
    }
    default: {
      const bb = b + 3 * a + (t * T * 3) / 20;
      return [1.15 * x + 0.21 * C(bb) * x, 1.02 * x * y + 0.22 * C(bb), 0.44 * y + 0.22 * S(bb)];
    }
  }
}

const smooth = (x: number) => {
  x = Math.min(1, Math.max(0, x));
  return x * x * (3 - 2 * x);
};

export default function OriginArt({ label }: { label: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);

  // Two-column hero: centre the art between the end of the visible hero text and the panel's right edge,
  // so the space on both sides of it is the same whatever the language or screen width.
  useEffect(() => {
    const box = boxRef.current;
    const grid = box?.closest<HTMLElement>("[data-hero-grid]");
    const copy = grid?.querySelector<HTMLElement>("[data-hero-copy]");
    const frame = box?.closest<HTMLElement>("[data-hero-frame]");
    const slot = box?.parentElement;
    if (!box || !grid || !copy || !frame || !slot) return;
    const wide = window.matchMedia("(min-width: 1101px)");
    let raf = 0;
    const textRight = () => {
      let right = 0;
      const walker = document.createTreeWalker(copy, NodeFilter.SHOW_TEXT);
      const range = document.createRange();
      while (walker.nextNode()) {
        const node = walker.currentNode;
        if (!node.textContent?.trim() || node.parentElement?.closest(".sr-only")) continue;
        range.selectNodeContents(node);
        for (const r of range.getClientRects()) right = Math.max(right, r.right);
      }
      // buttons and the eyebrow pill reach past their text
      copy.querySelectorAll("a, [class*='eyebrow']").forEach((el) => (right = Math.max(right, el.getBoundingClientRect().right)));
      return right;
    };
    const place = () => {
      raf = 0;
      if (!wide.matches) {
        box.style.transform = "";
        return;
      }
      const s = slot.getBoundingClientRect();
      const shift = (textRight() + frame.getBoundingClientRect().right) / 2 - (s.left + s.width / 2);
      // requested optical offset: 1 cm to the left of the exact midpoint, then 15 px back to the right
      box.style.transform = `translateX(calc(${Math.round(shift)}px - 1cm + 15px))`;
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(place);
    };
    const ro = new ResizeObserver(schedule);
    ro.observe(grid);
    ro.observe(copy);
    wide.addEventListener("change", schedule);
    document.fonts?.ready.then(schedule);
    schedule();
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      wide.removeEventListener("change", schedule);
    };
  }, []);

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const g = c.getContext("2d");
    if (!g) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0, h = 0, m = 0, dx = 0, dy = 0, time = 0, last = 0;
    let play = !reduced, visible = true, raf = 0;

    const draw = (clock: number) => {
      const t = clock - 2.5, opening = clock < 12;
      let edge = Math.min(clock, LOOP - clock);
      const opacity = smooth(edge / 0.64);
      edge -= 0.52 * (1 - smooth((edge - 0.64) / 2.46));
      const dot = opacity * (1 - smooth((edge - 0.46) / 1.14));
      g.setTransform(1, 0, 0, 1, w / 2, h / 2);
      g.globalCompositeOperation = "source-over";
      g.globalAlpha = 1;
      g.clearRect(-w / 2, -h / 2, w, h);
      g.globalCompositeOperation = "lighter";
      const point = () => {
        if (dot <= 0) return;
        g.globalCompositeOperation = "source-over";
        g.globalAlpha = dot;
        g.fillStyle = "#8A22FF";
        g.beginPath();
        g.arc(0, 0, m * 0.037, 0, T);
        g.fill();
      };
      if (edge <= 0.28) {
        point();
        return;
      }
      const sv = Math.max(0, Math.min(4, t / 4)), k = Math.floor(sv) % 5, p = sv % 1;
      const angle = 0.24 * S((T * t) / 5) + dx * 0.65, tilt = 0.12 * C((T * t) / 4) + dy * 0.48;
      for (let j = 0; j < 76; j++) {
        const growth = smooth((edge - 0.28 - 0.14 * (j / 76)) / 2.5);
        if (!growth) continue;
        const fade = growth ** 1.18, twist = (opening ? 1 : -1) * (1 - growth) * (0.82 + j * 0.006), cs = C(twist), sn = S(twist);
        const mix = smooth((growth - 0.12) / 0.73);
        const blend = (r: number, gg: number, b: number) =>
          "rgb(" + [138 + (r - 138) * mix, 34 + (gg - 34) * mix, 255 + (b - 255) * mix].map(Math.round).join(",") + ")";
        const palette = [blend(201, 250, 255), blend(147, 85, 255), blend(57, 207, 255), blend(50, 130, 255)];
        const v = (j + 0.5) / 76;
        let e = Math.max(0, Math.min(1, (p - 0.46 - 0.12 * S(v * 5)) / 0.4));
        e = e * e * (3 - 2 * e);
        const wave = 4 * e * (1 - e), line = new Path2D();
        for (let i = 0; i < 128; i++) {
          const u = i / 128, a = shape(k, u, v, t), b = shape((k + 1) % 5, u, v, t), f = T * (u + v * 0.24 + e * 0.35), sw = wave * (0.35 + 0.32 * S(8 * v));
          const X = a[0] * (1 - e) + b[0] * e + sw * C(f), Y = a[1] * (1 - e) + b[1] * e + sw * S(f), Z = a[2] * (1 - e) + b[2] * e + wave * 0.52 * S(f * 2);
          let x = X * C(angle) + Z * S(angle);
          const z = Z * C(angle) - X * S(angle);
          let y = Y * C(tilt) - z * S(tilt);
          const d = m / (1 - z * 0.16), scale = d * (0.023 + 0.977 * growth), tx = x;
          x = scale * (cs * x - sn * y);
          y = scale * (sn * tx + cs * y);
          if (i) line.lineTo(x, y);
          else line.moveTo(x, y);
          const shine = Math.max(0, C(T * (u - t * 0.25) + v * 3)) ** 18;
          g.globalAlpha = fade * Math.min(1, (0.44 + 0.33 * z + 0.48 * shine) * (0.72 + 0.28 * C(45 * v)));
          g.fillStyle = palette[shine > 0.69 ? 0 : x + y > m * 0.65 ? 1 : x + y < -0.35 * m ? 2 : 3];
          const R = m * (0.0036 + 0.002 * z + 0.002 * shine);
          g.fillRect(x - R, y - R, 2 * R, 2 * R);
        }
        g.strokeStyle = j % 4 ? "#348aff" : "#acbcff";
        g.globalAlpha = 0.16 * fade;
        g.lineWidth = m * 0.002;
        g.stroke(line);
      }
      point();
      g.globalAlpha = 1;
    };

    const frame = () => (play || time ? time % LOOP : reduced ? STILL_FRAME : 0.8);
    const size = () => {
      const r = c.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1);
      w = c.width = Math.max(1, Math.round(r.width * d));
      h = c.height = Math.max(1, Math.round(r.height * d));
      m = Math.min(w, h) / 3.15;
      draw(frame());
    };
    const tick = (now: number) => {
      raf = 0;
      if (play && visible && !document.hidden) {
        time += Math.min(60, last ? now - last : 0) / 1000;
        last = now;
        draw(time % LOOP);
        raf = requestAnimationFrame(tick);
      }
    };
    const start = () => {
      if (!raf && play && visible && !document.hidden) {
        last = 0;
        raf = requestAnimationFrame(tick);
      }
    };
    const toggle = () => {
      play = !play;
      if (play) start();
      else if (!time) draw(frame());
    };

    const onMove = (e: PointerEvent) => {
      dx = e.clientX / window.innerWidth - 0.5;
      dy = e.clientY / window.innerHeight - 0.5;
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        toggle();
      }
    };
    const onVisibility = () => start();

    const ro = new ResizeObserver(size);
    ro.observe(c);
    const io = new IntersectionObserver(([en]) => {
      visible = en.isIntersecting;
      start();
    });
    io.observe(c);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    c.addEventListener("click", toggle);
    c.addEventListener("keydown", onKey);
    size();
    start();
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("visibilitychange", onVisibility);
      c.removeEventListener("click", toggle);
      c.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <div ref={boxRef} className={s.originBox}>
      <canvas ref={ref} className={s.origin} role="img" aria-label={label} tabIndex={0} />
    </div>
  );
}
