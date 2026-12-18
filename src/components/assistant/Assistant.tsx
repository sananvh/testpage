"use client";

import { AnimatePresence, motion } from "motion/react";
import { usePathname } from "next/navigation";
import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/az";
import { useNavigate } from "../motion/ViewTransitions";
import { applyTheme } from "../layout/Theme";
import { scrollToY } from "../motion/SmoothScroll";
import { detectLocale, requestedLocale } from "@/lib/assistant/language";
import { locales, localeLabels } from "@/i18n/config";
import s from "./assistant.module.css";

type Action =
  | { type: "navigate"; path: string }
  | { type: "theme"; theme: "light" | "dark" }
  | { type: "language"; locale: Locale }
  | { type: "consultation"; ok: boolean }
  | { type: "scroll"; to: "top" | "bottom" | "up" | "down" | "section"; section?: string }
  | { type: "back" }
  | { type: "download"; url: string };
type Msg = { id: string; role: "user" | "assistant"; text: string; chips?: string[]; error?: boolean };
type VoiceState = "idle" | "listening" | "thinking" | "speaking";
type Stored = { sessionId: string; messages: Msg[]; open: boolean; mini?: boolean; voice: boolean; muted: boolean; mode?: "ai" | "basic" | null; speechLang?: Locale };
/** Chips are stored as dictionary keys so they follow the language when the site switches. */
const CHIP_KEYS = ["navigated", "themeChanged", "languageChanged", "consultationSent", "scrolled", "wentBack", "downloadStarted", "sectionNotFound"] as const;
type ChipKey = (typeof CHIP_KEYS)[number];
const isChipKey = (c: string): c is ChipKey => (CHIP_KEYS as readonly string[]).includes(c);

// Minimal Web Speech API typings (not in lib.dom for all browsers)
type SpeechRecognitionResultLike = { isFinal: boolean; 0: { transcript: string } };
type SpeechRecognitionEventLike = { resultIndex: number; results: ArrayLike<SpeechRecognitionResultLike> };
type Recognition = {
  /** set when the recognition is cancelled, so whatever was heard is not sent */
  cancelled?: boolean;
  lang: string; interimResults: boolean; continuous: boolean; maxAlternatives: number;
  start(): void; stop(): void; abort(): void;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
};
type RecognitionCtor = new () => Recognition;

const KEY = "cp-assistant";
/** Theme suggestions: the chip offers the theme the site is not in. */
const DARK_RE = /qaranlıq|dark|тёмн|темн/i;
const LIGHT_RE = /işıqlı|light|светл/i;
const LANG_TAG: Record<Locale, string> = { az: "az-AZ", en: "en-US", ru: "ru-RU" };
const uid = () => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`);

function load(): Stored | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Stored) : null;
  } catch {
    return null;
  }
}
function save(v: Stored) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(v));
  } catch {}
}

/** Letters only, without accents, for matching a section heading the visitor (or Aidan) named. */
const norm = (x: string) => x.toLocaleLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();

/** Finds the heading on the page that best matches the words given. */
function findSection(words: string): HTMLElement | null {
  const want = norm(words).split(" ").filter((w) => w.length > 1);
  if (!want.length) return null;
  let best: HTMLElement | null = null;
  let score = 0;
  for (const el of document.querySelectorAll<HTMLElement>("main h1, main h2, main h3, main [data-section]")) {
    const text = norm(el.textContent ?? "");
    if (!text) continue;
    const hits = want.filter((w) => text.includes(w)).length / want.length;
    if (hits > score) {
      score = hits;
      best = el;
    }
  }
  return score >= 0.5 ? best : null;
}

/** Strip markdown for speech. */
const plain = (t: string) => t.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/\*\*/g, "").replace(/^\s*[-•]\s+/gm, "").replace(/\s+/g, " ").trim();

/** Renders the small markdown subset the assistant uses: paragraphs, "- " bullets, **bold**, [links](/path). */
function Rich({ text, onLink }: { text: string; onLink: (href: string) => void }) {
  const inline = (line: string, key: string) => {
    const parts = line.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)\s]+\))/g).filter(Boolean);
    return parts.map((p, i) => {
      if (p.startsWith("**") && p.endsWith("**")) return <strong key={`${key}-${i}`}>{p.slice(2, -2)}</strong>;
      const m = p.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
      if (m) {
        const href = m[2];
        // Internal pages only as "/path" (not "//host" or "/\\host"); external links only over http(s).
        if (/^\/(?![\/\\])/.test(href))
          return (
            <a key={`${key}-${i}`} href={href} onClick={(e) => { e.preventDefault(); onLink(href); }}>
              {m[1]}
            </a>
          );
        if (/^https?:\/\/[^\s]+$/i.test(href)) return <a key={`${key}-${i}`} href={href} target="_blank" rel="noopener noreferrer">{m[1]}</a>;
        return <Fragment key={`${key}-${i}`}>{m[1]}</Fragment>;
      }
      return <Fragment key={`${key}-${i}`}>{p}</Fragment>;
    });
  };
  const blocks = text.split(/\n{2,}/);
  return (
    <>
      {blocks.map((b, bi) => {
        const lines = b.split("\n").filter((l) => l.trim());
        const bullets = lines.filter((l) => /^\s*[-•]\s+/.test(l));
        const lead = lines.filter((l) => !/^\s*[-•]\s+/.test(l));
        return (
          <Fragment key={bi}>
            {lead.length > 0 && <p>{inline(lead.join(" "), `p${bi}`)}</p>}
            {bullets.length > 0 && (
              <ul>
                {bullets.map((l, li) => (
                  <li key={li}>{inline(l.replace(/^\s*[-•]\s+/, ""), `l${bi}-${li}`)}</li>
                ))}
              </ul>
            )}
          </Fragment>
        );
      })}
    </>
  );
}

export default function Assistant({ locale, t }: { locale: Locale; t: Dictionary["assistant"] }) {
  const navigate = useNavigate();
  const pathname = usePathname() ?? `/${locale}`;
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  /** Folded: the chat shrinks to a small bar so the page it opened is visible. */
  const [mini, setMini] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState<"ai" | "basic" | null>(null);
  const [siteTheme, setSiteTheme] = useState<"light" | "dark">("light");
  const [voice, setVoice] = useState(false);
  const [voiceState, setVoiceState] = useState<VoiceState>("idle");
  const [interim, setInterim] = useState("");
  const [muted, setMuted] = useState(false);
  const [notice, setNotice] = useState("");
  /**
   * The language the microphone listens in. Browsers cannot detect it themselves, so it follows the visitor:
   * the language of their last message, a language command, a change of site language, or the AZ/EN/RU switch.
   */
  const [speechLang, setSpeechLang] = useState<Locale>(locale);
  const speechLangRef = useRef<Locale>(locale);
  speechLangRef.current = speechLang;
  const session = useRef("");
  const localeRef = useRef(locale);
  const recRef = useRef<Recognition | null>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const voiceRef = useRef(false);
  const mutedRef = useRef(false);
  const sendRef = useRef<(text: string) => void>(() => {});

  localeRef.current = locale;
  voiceRef.current = voice;
  mutedRef.current = muted;

  // Restore across page loads and language switches
  useEffect(() => {
    const st = load();
    session.current = st?.sessionId ?? uid();
    if (st) {
      setMessages(st.messages ?? []);
      setOpen(st.open);
      setMini(Boolean(st.open && st.mini));
      setVoice(st.voice);
      setMuted(st.muted);
      setMode(st.mode ?? null);
      if (st.speechLang && (locales as readonly string[]).includes(st.speechLang)) setSpeechLang(st.speechLang);
    }
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready) save({ sessionId: session.current, messages: messages.slice(-60), open, mini, voice, muted, mode, speechLang });
  }, [ready, messages, open, mini, voice, muted, mode, speechLang]);

  // A change of site language (header, menu or Aidan) moves the microphone to that language too
  const lastLocale = useRef(locale);
  useEffect(() => {
    if (lastLocale.current === locale) return;
    lastLocale.current = locale;
    setSpeechLang(locale);
  }, [locale]);

  // Tell the tab bar and the page layout what state the chat is in
  useEffect(() => {
    if (!ready) return;
    document.documentElement.dataset.chat = open ? (mini ? "mini" : "open") : "";
    window.dispatchEvent(new CustomEvent("cp-assistant-state", { detail: { open, mini } }));
  }, [ready, open, mini]);

  // Any page change while the chat is open (Aidan, a link in the chat, the menu) folds the chat,
  // so the page that was opened can be seen; tapping the bar brings the conversation back.
  const lastPath = useRef(pathname);
  const moves = useRef(0); // pages visited inside the site in this tab, so "back" never leaves the site
  useEffect(() => {
    if (lastPath.current === pathname) return;
    lastPath.current = pathname;
    moves.current += 1;
    if (open) {
      setMini(true);
      inputRef.current?.blur();
    }
  }, [pathname, open]);

  // The phone tab bar opens, folds and closes the chat
  useEffect(() => {
    const onCmd = (e: Event) => {
      const d = (e as CustomEvent<"toggle" | "open" | "minimize">).detail;
      if (d === "minimize") {
        setMini(true);
        return;
      }
      if (d === "open") {
        setOpen(true);
        setMini(false);
        return;
      }
      // toggle: closed or folded -> full chat; full chat -> closed
      if (!open || mini) {
        setOpen(true);
        setMini(false);
      } else {
        recRef.current?.abort();
        window.speechSynthesis?.cancel();
        setOpen(false);
      }
    };
    window.addEventListener("cp-assistant", onCmd);
    return () => window.removeEventListener("cp-assistant", onCmd);
  }, [open, mini]);

  // Phones: keep the chat above the on-screen keyboard (the visual viewport shrinks when it opens)
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const root = document.documentElement;
    const onResize = () => {
      const kb = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
      root.style.setProperty("--vv-h", `${Math.round(vv.height)}px`);
      root.style.setProperty("--vv-top", `${Math.round(vv.offsetTop)}px`);
      if (kb > 120) root.dataset.kb = "";
      else delete root.dataset.kb;
    };
    onResize();
    vv.addEventListener("resize", onResize);
    vv.addEventListener("scroll", onResize);
    return () => {
      vv.removeEventListener("resize", onResize);
      vv.removeEventListener("scroll", onResize);
      delete root.dataset.kb;
    };
  }, []);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, interim, open, mini]);

  useEffect(() => {
    if (!open || mini) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || document.documentElement.dataset.lightbox) return; // the photo viewer handles its own Escape
      setOpen(false);
      setMini(false);
    };
    window.addEventListener("keydown", onKey);
    // on touch screens the keyboard is opened by tapping the field, not automatically
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!voice && fine) window.setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 250);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, mini, voice]);

  // Follow the site theme (header toggle or the assistant itself)
  useEffect(() => {
    setSiteTheme(document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light");
    const onTheme = (e: Event) => setSiteTheme((e as CustomEvent<"light" | "dark">).detail === "dark" ? "dark" : "light");
    window.addEventListener("cp-theme", onTheme);
    return () => window.removeEventListener("cp-theme", onTheme);
  }, []);
  const suggestions = t.suggestions.map((q) => (DARK_RE.test(q) || LIGHT_RE.test(q) ? (siteTheme === "dark" ? t.suggestLight : t.suggestDark) : q));

  /* ---------------- Speech ---------------- */
  const Recognizer = (): RecognitionCtor | null => {
    if (typeof window === "undefined") return null;
    const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
    return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
  };

  /** Cancel: stop the microphone and drop what was heard (used when a message is sent another way, or the chat closes). */
  const stopListening = useCallback(() => {
    const rec = recRef.current;
    if (rec) {
      rec.cancelled = true;
      rec.abort();
    }
    recRef.current = null;
    setInterim("");
  }, []);
  /** Finish: stop the microphone and send what was heard (the red stop button). */
  const finishListening = useCallback(() => {
    const rec = recRef.current;
    if (!rec) return;
    try {
      rec.stop();
    } catch {
      rec.abort();
    }
  }, []);

  const listen = useCallback(() => {
    const Ctor = Recognizer();
    if (!Ctor) {
      setNotice(t.micUnsupported);
      return;
    }
    window.speechSynthesis?.cancel();
    stopListening();
    const rec = new Ctor();
    rec.lang = LANG_TAG[speechLangRef.current];
    rec.interimResults = true;
    rec.continuous = false;
    rec.maxAlternatives = 1;
    // text chat: speech is added after anything already typed in the field
    const typed = voiceRef.current ? "" : (inputRef.current?.value ?? "").trim();
    let finalText = "";
    let heard = "";
    rec.onresult = (e) => {
      let live = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) finalText += r[0].transcript;
        else live += r[0].transcript;
      }
      heard = [typed, finalText, live].map((x) => x.trim()).filter(Boolean).join(" ");
      setInterim(heard);
      // text chat: show the words in the message field as they are heard, so they can also be sent with the send button
      if (!voiceRef.current) setInput(heard);
    };
    rec.onerror = (e) => {
      if (e.error === "not-allowed" || e.error === "service-not-allowed") setNotice(t.micDenied);
    };
    rec.onend = () => {
      if (recRef.current === rec) recRef.current = null;
      setInterim("");
      if (rec.cancelled) return;
      // when the speaker stops (or presses stop) the instruction goes to the chat; some browsers never mark the
      // last words as final when stopped, so what was last heard is used then
      const text = heard.trim();
      if (text) sendRef.current(text);
      else setVoiceState((v) => (v === "listening" ? "idle" : v));
    };
    recRef.current = rec;
    setNotice("");
    setVoiceState("listening");
    try {
      rec.start();
    } catch {
      setVoiceState("idle");
    }
  }, [stopListening, t.micUnsupported, t.micDenied]);

  const speak = useCallback((text: string, after?: () => void, lang?: Locale) => {
    const synth = typeof window !== "undefined" ? window.speechSynthesis : undefined;
    if (!synth || mutedRef.current || !text) {
      after?.();
      return;
    }
    synth.cancel();
    const u = new SpeechSynthesisUtterance(plain(text));
    // read the reply in its own language (it may differ from the page the visitor is on)
    const l = lang ?? detectLocale(text) ?? localeRef.current;
    u.lang = LANG_TAG[l];
    const voices = synth.getVoices();
    // Azerbaijani voices are rare; Turkish is the closest widely available fallback.
    const prefixes = l === "az" ? ["az", "tr"] : [l];
    const v = prefixes.map((p) => voices.find((x) => x.lang.toLowerCase().startsWith(p))).find(Boolean);
    if (v) {
      u.voice = v;
      u.lang = v.lang;
    }
    u.rate = 1.03;
    setVoiceState("speaking");
    u.onend = u.onerror = () => {
      setVoiceState("idle");
      after?.();
    };
    synth.speak(u);
  }, []);

  /* ---------------- Actions ---------------- */
  const doAction = useCallback(
    (a: Action): ChipKey => {
      if (a.type === "navigate") {
        if (a.path !== pathname) navigate(a.path);
        return "navigated";
      }
      if (a.type === "theme") {
        applyTheme(a.theme);
        return "themeChanged";
      }
      if (a.type === "language") return "languageChanged";
      if (a.type === "back") {
        let inSite = moves.current > 0;
        try {
          inSite ||= Boolean(document.referrer) && new URL(document.referrer).origin === window.location.origin;
        } catch {}
        if (inSite) window.history.back();
        else navigate(`/${localeRef.current}`);
        return "wentBack";
      }
      if (a.type === "download") {
        if (!/^\/docs\/[\w.-]+\.pdf$/.test(a.url)) return "sectionNotFound";
        const link = document.createElement("a");
        link.href = a.url;
        link.download = a.url.split("/").pop() ?? "cyberpoint.pdf";
        document.body.appendChild(link);
        link.click();
        link.remove();
        return "downloadStarted";
      }
      if (a.type === "scroll") {
        // fold the chat so the visitor sees where the page went
        setMini(true);
        const offset = (document.querySelector("header")?.getBoundingClientRect().height ?? 72) + 16;
        if (a.to === "top") scrollToY(0);
        else if (a.to === "bottom") scrollToY(document.documentElement.scrollHeight);
        else if (a.to === "up") scrollToY(window.scrollY - window.innerHeight * 0.75);
        else if (a.to === "down") scrollToY(window.scrollY + window.innerHeight * 0.75);
        else {
          // the section may be on a page that is still opening: look for it for a few seconds
          const found = findSection(a.section ?? "");
          if (found) scrollToY(found.getBoundingClientRect().top + window.scrollY - offset);
          else {
            let tries = 0;
            const id = window.setInterval(() => {
              const el = findSection(a.section ?? "");
              if (el || ++tries > 20) {
                window.clearInterval(id);
                if (el) scrollToY(el.getBoundingClientRect().top + window.scrollY - offset);
              }
            }, 150);
            return "scrolled";
          }
        }
        return "scrolled";
      }
      return "consultationSent";
    },
    [navigate, pathname],
  );

  /* ---------------- Send ---------------- */
  const send = useCallback(
    async (raw: string) => {
      const text = raw.trim().slice(0, 1500);
      if (!text || busy) return;
      stopListening();
      window.speechSynthesis?.cancel();
      setInput("");
      setNotice("");
      // listen next time in the language the visitor used (or asked for)
      const spoken = requestedLocale(text) ?? detectLocale(text);
      if (spoken) setSpeechLang(spoken);
      const user: Msg = { id: uid(), role: "user", text };
      const reply: Msg = { id: uid(), role: "assistant", text: "", chips: [] };
      setMessages((m) => [...m, user, reply]);
      setBusy(true);
      setVoiceState("thinking");

      let full = "";
      let pendingLocale: Locale | null = null;
      let openedPath: string | null = null;
      const patch = (fn: (m: Msg) => Msg) => setMessages((list) => list.map((m) => (m.id === reply.id ? fn(m) : m)));

      try {
        const res = await fetch("/api/assistant", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          // Only the new message is sent: the conversation history is kept on the server per session.
          body: JSON.stringify({ sessionId: session.current, locale: localeRef.current, message: text }),
        });
        if (!res.body) throw new Error("no body");
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buf = "";
        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          buf += decoder.decode(value, { stream: true });
          const frames = buf.split("\n\n");
          buf = frames.pop() ?? "";
          for (const f of frames) {
            const line = f.split("\n").find((l) => l.startsWith("data: "));
            if (!line) continue;
            const ev = JSON.parse(line.slice(6));
            if (ev.type === "text") {
              full += ev.delta;
              patch((m) => ({ ...m, text: m.text + ev.delta }));
            } else if (ev.type === "action") {
              const a = ev.action as Action;
              if (a.type === "language") {
                pendingLocale = a.locale;
                setSpeechLang(a.locale);
              }
              if (a.type === "navigate") openedPath = a.path;
              const label = doAction(a);
              patch((m) => ({ ...m, chips: [...(m.chips ?? []), label] }));
            } else if (ev.type === "session" && typeof ev.sessionId === "string") {
              // the server started a new conversation for this browser; use its id from now on
              session.current = ev.sessionId;
            } else if (ev.type === "done") {
              setMode(ev.mode);
            } else if (ev.type === "error") {
              const msg = ev.code === "rate_limited" ? t.rateLimited : t.error;
              if (!full) patch((m) => ({ ...m, text: msg, error: true }));
              else setNotice(msg);
            }
          }
        }
      } catch {
        patch((m) => ({ ...m, text: m.text || t.error, error: !m.text }));
      } finally {
        setBusy(false);
      }

      const switchLanguage = () => {
        if (!pendingLocale) return;
        localeRef.current = pendingLocale;
        // A page opened in this reply already carries the new language; otherwise switch the current page.
        const target = (openedPath ?? window.location.pathname).replace(/^\/(az|en|ru)(?=\/|$)/, `/${pendingLocale}`);
        if (target !== openedPath) navigate(target);
      };
      if (voiceRef.current && full) {
        speak(
          full,
          () => {
            switchLanguage();
            if (voiceRef.current && !pendingLocale) window.setTimeout(listen, 250);
          },
          pendingLocale ?? undefined,
        );
      } else {
        setVoiceState("idle");
        switchLanguage();
      }
    },
    [busy, messages, stopListening, doAction, navigate, speak, listen, t],
  );
  sendRef.current = send;

  const reset = () => {
    stopListening();
    window.speechSynthesis?.cancel();
    session.current = uid();
    setMessages([]);
    setMode(null);
    setVoiceState("idle");
  };
  const toggleVoice = () => {
    if (voice) {
      stopListening();
      window.speechSynthesis?.cancel();
      setVoice(false);
      setVoiceState("idle");
    } else {
      if (!Recognizer()) {
        setNotice(t.micUnsupported);
        return;
      }
      setVoice(true);
      window.setTimeout(listen, 150);
    }
  };
  const close = () => {
    stopListening();
    window.speechSynthesis?.cancel();
    setVoiceState("idle");
    setOpen(false);
    setMini(false);
  };

  const shown: Msg[] = messages.length ? messages : [{ id: "greet", role: "assistant", text: t.greeting }];
  const latest = [...shown].reverse().find((m) => m.role === "assistant");
  const stateLabel = { idle: t.tapToSpeak, listening: t.listening, thinking: t.thinking, speaking: t.speaking }[voiceState];

  return (
    <>
      <AnimatePresence>
        {!open && ready && (
          <motion.button
            key="launcher"
            type="button"
            className={s.launcher}
            aria-label={t.launcher}
            onClick={() => {
              setOpen(true);
              setMini(false);
            }}
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.6, opacity: 0 }}
            transition={{ type: "spring", stiffness: 380, damping: 26 }}
          >
            <span className={s.launcherGlow} aria-hidden="true" />
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6L12 3z" />
              <path d="M18.5 14.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2z" />
            </svg>
            <span className={s.launcherLabel}>{t.title}</span>
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && mini && (
          <motion.section
            key="mini"
            aria-label={t.title}
            className={s.mini}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            <button type="button" className={s.miniMain} onClick={() => setMini(false)} aria-label={`${t.title}: ${t.expand}`}>
              <span className={s.avatar} aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6L12 3z" />
                </svg>
              </span>
              <span className={s.miniText} aria-live="polite">
                <strong>{t.title}</strong>
                {voice && voiceState !== "idle" ? (
                  <span>{interim || stateLabel}</span>
                ) : latest?.text ? (
                  <span>{plain(latest.text)}</span>
                ) : (
                  <span className={s.typing} aria-label={t.thinking}>
                    <i />
                    <i />
                    <i />
                  </span>
                )}
              </span>
              <span className={s.miniExpand} aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M6 15l6-6 6 6" />
                </svg>
              </span>
            </button>
            <button type="button" className={s.miniClose} onClick={close} title={t.close} aria-label={t.close}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </motion.section>
        )}
        {open && !mini && (
          <motion.section
            key="panel"
            role="dialog"
            aria-label={t.title}
            className={s.panel}
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.96 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            data-lenis-prevent
          >
            <header className={s.head}>
              <span className={s.avatar} aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6L12 3z" />
                </svg>
              </span>
              <div className={s.headText}>
                <strong>{t.title}</strong>
                <span>
                  <i className={mode === "basic" ? s.dotBasic : s.dot} />
                  {mode === "basic" ? t.basic : t.online}
                </span>
              </div>
              <button type="button" className={`${s.iconBtn} ${voice ? s.iconOn : ""}`} onClick={toggleVoice} aria-pressed={voice} title={voice ? t.voiceExit : t.voiceMode} aria-label={voice ? t.voiceExit : t.voiceMode}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                  <path d="M4 10v4M8 7v10M12 4v16M16 7v10M20 10v4" />
                </svg>
              </button>
              <button type="button" className={s.iconBtn} onClick={() => setMini(true)} title={t.minimize} aria-label={t.minimize}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M6 9l6 6 6-6" />
                </svg>
              </button>
              <button type="button" className={s.iconBtn} onClick={reset} title={t.reset} aria-label={t.reset}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M4 12a8 8 0 1 0 2.4-5.7L4 8.5M4 4v4.5h4.5" />
                </svg>
              </button>
              <button type="button" className={s.iconBtn} onClick={close} title={t.close} aria-label={t.close}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </header>

            <div className={s.log} ref={logRef} aria-live="polite">
              {shown.map((m) => (
                <div key={m.id} className={`${s.row} ${m.role === "user" ? s.rowUser : ""}`}>
                  <div className={`${s.bubble} ${m.role === "user" ? s.user : s.bot} ${m.error ? s.err : ""}`}>
                    {m.role === "assistant" ? (
                      m.text ? (
                        <Rich text={m.text} onLink={(h) => navigate(h)} />
                      ) : (
                        <span className={s.typing} aria-label={t.thinking}>
                          <i />
                          <i />
                          <i />
                        </span>
                      )
                    ) : (
                      m.text
                    )}
                    {m.chips && m.chips.length > 0 && (
                      <span className={s.chips}>
                        {m.chips.map((c, i) => (
                          <span key={i} className={s.chip}>
                            ✓ {isChipKey(c) ? t[c] : c}
                          </span>
                        ))}
                      </span>
                    )}
                  </div>
                </div>
              ))}
              {!messages.length && (
                <div className={s.suggest}>
                  {suggestions.map((q) => (
                    <button key={q} type="button" onClick={() => send(q)}>
                      {q}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {notice && <p className={s.notice}>{notice}</p>}

            {voice ? (
              <div className={s.voice}>
                <button
                  type="button"
                  className={`${s.orb} ${s[voiceState]}`}
                  onClick={() => (voiceState === "listening" ? finishListening() : voiceState === "speaking" ? (window.speechSynthesis.cancel(), setVoiceState("idle")) : listen())}
                  aria-label={voiceState === "idle" ? t.tapToSpeak : t.stop}
                >
                  <span className={s.ring} />
                  <span className={s.ring} />
                  <span className={s.core}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                      {voiceState === "listening" || voiceState === "speaking" ? <rect x="7" y="7" width="10" height="10" rx="2" /> : <><rect x="9" y="3" width="6" height="12" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></>}
                    </svg>
                  </span>
                </button>
                <p className={s.voiceLabel}>{interim || stateLabel}</p>
                <div className={s.langSeg} role="group" aria-label={t.speechLang}>
                  {locales.map((l) => (
                    <button key={l} type="button" aria-pressed={speechLang === l} disabled={voiceState === "listening"} onClick={() => setSpeechLang(l)}>
                      {localeLabels[l]}
                    </button>
                  ))}
                </div>
                <div className={s.voiceTools}>
                  <button type="button" onClick={() => setMuted((m) => !m)} aria-pressed={muted}>
                    {muted ? t.unmuted : t.muted}
                  </button>
                  <button type="button" onClick={toggleVoice}>
                    {t.voiceExit}
                  </button>
                </div>
              </div>
            ) : (
              <form
                className={s.inputRow}
                onSubmit={(e) => {
                  e.preventDefault();
                  send(input);
                }}
              >
                <label htmlFor="cp-assistant-input" className="sr-only">
                  {t.placeholder}
                </label>
                <textarea
                  id="cp-assistant-input"
                  ref={inputRef}
                  rows={1}
                  value={input}
                  maxLength={1500}
                  placeholder={t.placeholder}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      send(input);
                    }
                  }}
                />
                <button
                  type="button"
                  className={s.langBtn}
                  onClick={() => setSpeechLang((l) => locales[(locales.indexOf(l) + 1) % locales.length])}
                  title={`${t.speechLang}: ${localeLabels[speechLang]}`}
                  aria-label={`${t.speechLang}: ${localeLabels[speechLang]}`}
                  disabled={voiceState === "listening"}
                >
                  {localeLabels[speechLang]}
                </button>
                <button
                  type="button"
                  className={`${s.mic} ${voiceState === "listening" ? s.micOn : ""}`}
                  onClick={() => (voiceState === "listening" ? finishListening() : listen())}
                  aria-label={t.mic}
                  title={t.mic}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                    <rect x="9" y="3" width="6" height="12" rx="3" />
                    <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
                  </svg>
                </button>
                <button type="submit" className={s.sendBtn} disabled={busy || !input.trim()} aria-label={t.send}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </button>
              </form>
            )}
            <a className={s.privacy} href={`/${locale}/privacy`} onClick={(e) => { e.preventDefault(); navigate(`/${locale}/privacy`); }}>
              {t.privacy}
            </a>
          </motion.section>
        )}
      </AnimatePresence>
    </>
  );
}
