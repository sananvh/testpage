import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/az";
import { DOCS, type DocFile, type DocKind } from "@/content/docs";
import PageHero from "@/components/ui/PageHero";
import Icon from "@/components/Icon";
import s from "./docs.module.css";

const LANG_NAMES: Record<Locale, string> = { az: "Azərbaycanca", en: "English", ru: "Русский" };

/** The document in the visitor's language, falling back to English. */
export function docFor(kind: DocKind, locale: Locale): { doc: DocFile; lang: Locale } {
  const own = DOCS[kind][locale];
  return own ? { doc: own, lang: locale } : { doc: DOCS[kind].en!, lang: "en" };
}

const mb = (bytes: number) => `${(bytes / 1048576).toFixed(1)} MB`;
const pageSrc = (kind: DocKind, lang: Locale, i: number) => `/docs/${kind}/${lang}/${String(i + 1).padStart(2, "0")}.webp`;

export function DownloadButton({ doc, label, variant = "btn-primary" }: { doc: DocFile; label: string; variant?: string }) {
  return (
    <a href={doc.file} download className={`btn ${variant}`}>
      {label}
      <span className="btn-icon">
        <Icon name="download" />
      </span>
    </a>
  );
}

/** Catalogue / presentation page: every page as an image (the site's CSP does not allow embedded PDF viewers), plus the PDF download. */
export default function DocViewer({ kind, locale, t }: { kind: DocKind; locale: Locale; t: Dictionary }) {
  const p = t.pages[kind];
  const d = t.pages.docs;
  const { doc, lang } = docFor(kind, locale);
  const others = (Object.keys(DOCS[kind]) as Locale[]).filter((l) => l !== lang);
  return (
    <>
      <PageHero eyebrow={p.eyebrow} title={p.title} lede={p.lede} crumbs={[{ label: t.nav.home, href: `/${locale}` }, { label: t.nav.about, href: `/${locale}/about` }, { label: p.title }]}>
        <div className={s.bar}>
          <DownloadButton doc={doc} label={d.download} />
          <span className={s.meta}>
            PDF · {doc.pages} {d.pages} · {mb(doc.bytes)}
          </span>
          {others.length > 0 && (
            <span className={s.langs}>
              {d.otherLanguages}:
              {others.map((l) => (
                <a key={l} href={DOCS[kind][l]!.file} download hrefLang={l}>
                  {LANG_NAMES[l]} (PDF)
                </a>
              ))}
            </span>
          )}
        </div>
      </PageHero>
      <section className="container" lang={lang}>
        <ol className={s.pages}>
          {doc.text.map((text, i) => (
            <li key={i}>
              <figure className={s.page}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={pageSrc(kind, lang, i)}
                  width={doc.width}
                  height={doc.height}
                  alt={`${p.title}, ${d.page.toLowerCase()} ${i + 1}`}
                  loading={i < 2 ? "eager" : "lazy"}
                  decoding="async"
                  fetchPriority={i === 0 ? "high" : undefined}
                />
                <figcaption>
                  {d.page} {i + 1} / {doc.pages}
                </figcaption>
                {/* Page text for screen readers and search engines */}
                <div className="sr-only">{text}</div>
              </figure>
            </li>
          ))}
        </ol>
        <div className={s.bottom}>
          <DownloadButton doc={doc} label={d.download} />
        </div>
        <div className="section-tight" />
      </section>
    </>
  );
}

export { pageSrc };
