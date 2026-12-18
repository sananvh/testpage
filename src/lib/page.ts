import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale, locales, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { brandUpload, seoFor } from "@/lib/site";

/** Bump when public/brand/og.png changes, so link previews pick up the new image. */
const OG_IMAGE_REV = "3";

export type LocaleParams = { params: Promise<{ locale: string }> };

export async function resolve(params: Promise<{ locale: string }>) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return { locale: locale as Locale, t: getDictionary(locale as Locale) };
}

const OG_LOCALE: Record<Locale, string> = { az: "az_AZ", en: "en_US", ru: "ru_RU" };

/** Search-result description: Google shows about 160 characters, so end on a sentence or a whole word. */
export function snippet(text?: string, max = 160) {
  const t = text?.replace(/\s+/g, " ").trim();
  if (!t || t.length <= max) return t;
  const cut = t.slice(0, max + 1);
  const end = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("! "), cut.lastIndexOf("? "), cut.endsWith(".") ? max : -1);
  if (end >= 90) return cut.slice(0, end + 1).trim();
  return cut.slice(0, cut.lastIndexOf(" ", max - 1)).replace(/[\s,;:—–-]+$/, "") + "…";
}

/** Per-page metadata: canonical, hreflang (+x-default), Open Graph and Twitter card. */
export function meta(
  locale: Locale,
  path: string,
  title: string,
  description?: string,
  image?: string,
  opts: { type?: "website" | "article"; publishedTime?: string } = {},
): Metadata {
  const url = `/${locale}${path}`;
  // SEO title/description set in the admin (SEO) win over the page defaults
  const seo = seoFor(path, locale);
  title = seo.title || title;
  description = seo.description || description;
  // A version in the URL makes WhatsApp, Facebook etc. fetch the image again after it changes
  const ogName = locale === "az" ? "og" : `og-${locale}`;
  const ogUpload = brandUpload(ogName);
  const ogVersion = ogUpload ? ogUpload.split("/").pop()!.replace(/[^\w.-]/g, "").slice(0, 24) : OG_IMAGE_REV;
  const images = [{ url: image || `/brand/live/${ogName}?v=${ogVersion}`, width: image ? undefined : 1200, height: image ? undefined : 630, alt: title }];
  const desc = description?.replace(/\s+/g, " ").trim().slice(0, 300);
  const snippetText = snippet(desc);
  return {
    title,
    description: snippetText,
    alternates: {
      canonical: url,
      languages: { ...Object.fromEntries(locales.map((l) => [l, `/${l}${path}`])), "x-default": `/az${path}` },
      types: { "text/markdown": `/md${url}` },
    },
    openGraph: {
      type: opts.type ?? "website",
      siteName: "Cyberpoint",
      url,
      title,
      description: desc,
      locale: OG_LOCALE[locale],
      alternateLocale: locales.filter((l) => l !== locale).map((l) => OG_LOCALE[l]),
      images,
      ...(opts.publishedTime ? { publishedTime: opts.publishedTime } : {}),
    },
    twitter: { card: "summary_large_image", title, description: desc, images: images.map((i) => i.url), site: "@cyberpointaz" },
  };
}
