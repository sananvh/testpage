"use client";

import { usePathname } from "next/navigation";

/** Shown instead of a bare 500 if a page fails to render (e.g. malformed input). */
const TEXT = {
  az: { title: "Səhifəni göstərmək mümkün olmadı", body: "Bir az sonra yenidən cəhd edin və ya ana səhifəyə qayıdın.", retry: "Yenidən cəhd et", home: "Ana səhifə" },
  en: { title: "This page could not be shown", body: "Please try again in a moment or go back to the home page.", retry: "Try again", home: "Home page" },
  ru: { title: "Не удалось показать страницу", body: "Попробуйте ещё раз чуть позже или вернитесь на главную.", retry: "Повторить", home: "Главная" },
} as const;

export default function LocaleError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const seg = usePathname()?.split("/")[1] ?? "az";
  const locale = (seg in TEXT ? seg : "az") as keyof typeof TEXT;
  const t = TEXT[locale];
  return (
    <section className="container" style={{ padding: "clamp(96px, 14vw, 180px) 0", textAlign: "center" }}>
      <h1 style={{ fontSize: "clamp(28px, 3vw, 40px)", margin: "0 0 12px" }}>{t.title}</h1>
      <p className="muted" style={{ margin: "0 0 28px" }}>{t.body}</p>
      <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
        <button type="button" className="btn btn-primary" onClick={() => reset()}>{t.retry}</button>
        <a className="btn btn-outline" href={`/${locale}`}>{t.home}</a>
      </div>
    </section>
  );
}
