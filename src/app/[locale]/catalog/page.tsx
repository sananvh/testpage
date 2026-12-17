import JsonLd from "@/components/seo/JsonLd";
import { webPage } from "@/lib/schema";
import { meta, resolve, type LocaleParams } from "@/lib/page";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import DocViewer from "@/components/docs/DocViewer";

export async function generateMetadata({ params }: LocaleParams) {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const p = getDictionary(locale).pages.catalog;
  return meta(locale, "/catalog", p.title, p.lede);
}

export default async function CatalogPage({ params }: LocaleParams) {
  const { locale, t } = await resolve(params);
  const p = t.pages.catalog;
  return (
    <>
      <JsonLd data={webPage("WebPage", locale, `/${locale}/catalog`, p.title, p.lede)} />
      <DocViewer kind="catalog" locale={locale} t={t} />
    </>
  );
}
