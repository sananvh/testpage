import QRCode from "qrcode";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/az";
import type { DocKind } from "@/content/docs";
import { SITE } from "@/lib/schema";
import { Link } from "@/components/motion/ViewTransitions";
import SectionHead from "@/components/ui/SectionHead";
import Icon from "@/components/Icon";
import { Reveal } from "@/components/motion/Reveal";
import { DownloadButton, docFor } from "./DocViewer";
import s from "./docs.module.css";

const KINDS: DocKind[] = ["catalog", "presentation"];

/** About page block: catalogue and presentation, each with a link, a PDF download and a QR code that opens its page. */
export default async function DocsSection({ locale, t }: { locale: Locale; t: Dictionary }) {
  const d = t.pages.docs;
  const items = await Promise.all(
    KINDS.map(async (kind) => {
      const path = `/${locale}/${kind}`;
      const qr = await QRCode.toString(`${SITE}${path}`, { type: "svg", margin: 1, errorCorrectionLevel: "M", color: { dark: "#0b1036", light: "#ffffff" } });
      const { doc, lang } = docFor(kind, locale);
      return { kind, path, qr, doc, lang, title: t.pages[kind].title, text: kind === "catalog" ? d.catalogText : d.presentationText };
    }),
  );
  return (
    <section className="section" id="documents">
      <div className="container">
        <SectionHead eyebrow={d.sectionEyebrow} title={d.sectionTitle} lede={d.sectionLede} />
        <ul className={s.cards}>
          {items.map((it, i) => (
            <Reveal as="li" key={it.kind} delay={i * 0.08}>
              <article className={s.card}>
                <Link href={it.path} className={s.cover} aria-label={`${it.title}: ${d.view}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/docs/${it.kind}/${it.lang}/cover.webp`} width={640} height={Math.round((640 * it.doc.height) / it.doc.width)} alt="" loading="lazy" decoding="async" />
                </Link>
                <div className={s.body}>
                  <div>
                    <h3 className="h3">{it.title}</h3>
                    <p>{it.text}</p>
                    <div className={s.actions}>
                      <Link href={it.path} className="btn btn-primary">
                        {d.view}
                        <span className="btn-icon">
                          <Icon name="arrow" />
                        </span>
                      </Link>
                      <DownloadButton doc={it.doc} label={d.download} variant="btn-outline" />
                    </div>
                  </div>
                  <Link href={it.path} className={s.qr} aria-label={d.qrLabel.replace("{title}", it.title)}>
                    <span dangerouslySetInnerHTML={{ __html: it.qr }} />
                    <span aria-hidden="true">{d.qr}</span>
                  </Link>
                </div>
              </article>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
