"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/az";
import { Link } from "../motion/ViewTransitions";
import s from "./tabbar.module.css";

type ChatState = { open: boolean; mini: boolean };

/**
 * App-style bottom navigation for phones (shown at 720px and below):
 * Home, Services, Products, the Aidan assistant and the full menu.
 * Talks to the header menu and the assistant through window events.
 */
export default function TabBar({ locale, t, aidan }: { locale: Locale; t: Dictionary["nav"]; aidan: string }) {
  const pathname = usePathname() ?? `/${locale}`;
  const [menuOpen, setMenuOpen] = useState(false);
  const [chat, setChat] = useState<ChatState>({ open: false, mini: false });

  useEffect(() => {
    const onMenu = (e: Event) => setMenuOpen(Boolean((e as CustomEvent<boolean>).detail));
    const onChat = (e: Event) => setChat((e as CustomEvent<ChatState>).detail);
    window.addEventListener("cp-menu-state", onMenu);
    window.addEventListener("cp-assistant-state", onChat);
    return () => {
      window.removeEventListener("cp-menu-state", onMenu);
      window.removeEventListener("cp-assistant-state", onChat);
    };
  }, []);

  const home = `/${locale}`;
  const tabs = [
    { href: home, label: t.home, icon: "home", active: pathname === home },
    { href: `${home}/services`, label: t.services, icon: "services", active: pathname.startsWith(`${home}/services`) },
    { href: `${home}/products`, label: t.products, icon: "products", active: pathname.startsWith(`${home}/products`) },
  ] as const;
  const chatActive = chat.open && !chat.mini;
  const send = (name: string, detail: string) => window.dispatchEvent(new CustomEvent(name, { detail }));

  return (
    <nav className={s.bar} aria-label={t.menuGroups.main}>
      {tabs.map((tab) => (
        <Link
          key={tab.href}
          href={tab.href}
          className={s.tab}
          aria-current={tab.active && !menuOpen && !chatActive ? "page" : undefined}
          onClick={(e) => {
            send("cp-menu", "close");
            if (chatActive) send("cp-assistant", "minimize");
            // tapping the tab of the page you are on scrolls it back to the top, as in native apps
            if (tab.active) {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: "smooth" });
            }
          }}
        >
          <TabIcon name={tab.icon} />
          <span>{tab.label}</span>
        </Link>
      ))}
      <button
        type="button"
        className={`${s.tab} ${s.aidan}`}
        aria-pressed={chatActive}
        onClick={() => {
          send("cp-menu", "close");
          send("cp-assistant", "toggle");
        }}
      >
        <span className={s.aidanIcon}>
          <TabIcon name="aidan" />
        </span>
        <span>{aidan}</span>
      </button>
      <button
        type="button"
        className={s.tab}
        aria-expanded={menuOpen}
        aria-controls="site-menu"
        onClick={() => {
          if (chatActive) send("cp-assistant", "minimize");
          send("cp-menu", "toggle");
        }}
      >
        <TabIcon name={menuOpen ? "close" : "menu"} />
        <span>{t.menu}</span>
      </button>
    </nav>
  );
}

function TabIcon({ name }: { name: "home" | "services" | "products" | "aidan" | "menu" | "close" }) {
  const paths: Record<typeof name, React.ReactNode> = {
    home: <path d="M4 10.5 12 4l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1v-8.5z" />,
    services: <path d="M12 3.5 5 6v5.5c0 4.2 2.9 7.6 7 9 4.1-1.4 7-4.8 7-9V6l-7-2.5zM9 12l2 2 4-4" />,
    products: (
      <>
        <rect x="4" y="4" width="7" height="7" rx="2" />
        <rect x="13" y="4" width="7" height="7" rx="2" />
        <rect x="4" y="13" width="7" height="7" rx="2" />
        <rect x="13" y="13" width="7" height="7" rx="2" />
      </>
    ),
    aidan: (
      <>
        <path d="M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6L12 3z" />
        <path d="M18.5 14.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2z" />
      </>
    ),
    menu: <path d="M4 7h16M4 12h16M4 17h10" />,
    close: <path d="M6 6l12 12M18 6L6 18" />,
  };
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}
