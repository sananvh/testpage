import JsonLd from "@/components/seo/JsonLd";
import { webPage } from "@/lib/schema";
import { meta, resolve, type LocaleParams } from "@/lib/page";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import DocViewer from "@/components/docs/DocViewer";

export async function generateMetadata({ params }: LocaleParams) {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const p = getDictionary(locale).pages.presentation;
  return meta(locale, "/presentation", p.title, p.lede);
}

export default async function PresentationPage({ params }: LocaleParams) {
  const { locale, t } = await resolve(params);
  const p = t.pages.presentation;
  return (
    <>
      <JsonLd data={webPage("WebPage", locale, `/${locale}/presentation`, p.title, p.lede)} />
      <DocViewer kind="presentation" locale={locale} t={t} />
    </>
  );
}
