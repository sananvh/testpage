import "server-only";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { getProducts, getServices, getSettings } from "@/lib/content";
import { documentUrl, type AssistantAction, type ScrollTarget } from "./tools";
import { requestedLocale } from "./language";

/**
 * Basic mode: works without an API key. Recognises navigation, theme and language commands
 * in AZ / EN / RU and answers from site content. Used when ANTHROPIC_API_KEY is not configured.
 */
const PAGES: [RegExp, string, keyof ReturnType<typeof getDictionary>["nav"]][] = [
  [/kataloq|catalog|каталог|brochure|broşür|брошюр/i, "/catalog", "catalog"],
  [/təqdimat|presentation|презентац/i, "/presentation", "presentation"],
  [/xidmət|service|услуг|сервис/i, "/services", "services"],
  [/məhsul|product|продукт|решени/i, "/products", "products"],
  [/tərəfdaş|vendor|partner|партн[её]р/i, "/partners", "partners"],
  [/müştəri|client|customer|клиент|заказчик/i, "/clients", "clients"],
  [/sertifikat|certif|iso|сертифик/i, "/certificates", "certificates"],
  [/tədqiqat|research|r&d|cve|исследов/i, "/research", "research"],
  [/xəbər|news|media|новост/i, "/news", "news"],
  [/karyera|vakansiya|iş yeri|career|job|vacanc|карьер|ваканс|работ/i, "/careers", "careers"],
  [/əlaqə|ünvan|telefon|contact|address|phone|контакт|адрес|телефон|связ/i, "/contact", "contact"],
  [/haqq|biz kim|about|who are you|о (вас|нас|компании)|кто вы/i, "/about", "about"],
  [/tez-tez veril|\bfaq\b|frequently asked|часто задава|частые вопрос/i, "/faq", "faq"],
  [/məxfilik|privacy|конфиденциальн/i, "/privacy", "privacy"],
  [/ana səhifə|home ?page|go home|back home|главн/i, "", "home"],
];

const SERVICE_HINTS: Record<string, RegExp> = {
  soc: /\bsoc\b|monitor|мониторинг|siem xidmət/i,
  "penetration-testing": /pentest|penetration|nüfuz|проникнов|пентест/i,
  "secure-code-review": /kod|code review|source code|кода/i,
  "security-awareness": /maarif|awareness|phishing|fişinq|обучен|фишинг/i,
  "attack-simulation": /red team|blue team|purple|simulyas|simulation|симуляц/i,
  "digital-forensics": /istintaq|kriminalist|proaktiv|reaktiv|proactive|reactive|forensic|криминалист|расследов|проактивн|реактивн/i,
  "solution-implementation": /tətbiq|implement|внедрен/i,
  "security-audit": /audit|аудит/i,
  consulting: /konsultasiya|consult|консалт|консульт/i,
};

const T = {
  az: {
    opened: (p: string) => `${p} səhifəsini açdım.`,
    theme: (d: boolean) => (d ? "Qaranlıq rejimə keçdim." : "İşıqlı rejimə keçdim."),
    lang: "Dili dəyişdim.",
    back: "Əvvəlki səhifəyə qayıtdım.",
    scrolled: "Səhifəni sürüşdürdüm.",
    download: (d: string) => `${d} PDF faylını yükləyirəm.`,
    contact: (s: ReturnType<typeof getSettings>) => `Bizimlə ${s.phone} nömrəsi və ${s.email} ünvanı ilə əlaqə saxlaya bilərsiniz. Ünvan: ${s.address}. İş rejimi: ${s.hours}.`,
    thanks: "Dəyməz! Başqa sualınız olsa, buradayam.",
    greeting: "Salam! Mən Aidan, Cyberpoint-in süni intellekt köməkçisiyəm. Şirkətin xidmətləri, məhsulları, tədqiqatları və digər bölmələri barədə soruşa bilərsiniz.",
    outside: (s: ReturnType<typeof getSettings>) => `Bu barədə saytda məlumat yoxdur. Ətraflı məlumat üçün şirkətimizlə əlaqə saxlamağınızı tövsiyə edirik:\n- Telefon: ${s.phone}\n- E-poçt: ${s.email}\n- Ünvan: ${s.address}\n- İş rejimi: ${s.hours}\n\n“Əlaqə” səhifəsini açdım, oradakı formadan da bizə yaza bilərsiniz.`,
    consult: "Konsultasiya üçün əlaqə formasını açdım. Ad, e-poçt və ehtiyacınızı yazın, komandamız sizinlə əlaqə saxlayacaq.",
  },
  en: {
    opened: (p: string) => `I've opened the ${p} page.`,
    theme: (d: boolean) => (d ? "Switched to dark mode." : "Switched to light mode."),
    lang: "Language switched.",
    back: "I've gone back to the previous page.",
    scrolled: "I've scrolled the page.",
    download: (d: string) => `Downloading the ${d} PDF.`,
    contact: (s: ReturnType<typeof getSettings>) => `You can reach us at ${s.phone} or ${s.email}. Address: ${s.address}. We're available ${s.hours}.`,
    thanks: "You're welcome! I'm here if you have more questions.",
    greeting: "Hello! I'm Aidan, Cyberpoint's AI assistant. Ask me about Cyberpoint's services, products, research or any other section of the site.",
    outside: (s: ReturnType<typeof getSettings>) => `That information isn't on our website. We recommend contacting the company directly:\n- Phone: ${s.phone}\n- Email: ${s.email}\n- Address: ${s.address}\n- Hours: ${s.hours}\n\nI've opened the Contact page, where you can also write to us using the form.`,
    consult: "I've opened the contact form. Leave your name, email and what you need, and our team will get back to you.",
  },
  ru: {
    opened: (p: string) => `Открыла страницу «${p}».`,
    theme: (d: boolean) => (d ? "Включила тёмную тему." : "Включила светлую тему."),
    lang: "Язык переключён.",
    back: "Вернула вас на предыдущую страницу.",
    scrolled: "Прокрутила страницу.",
    download: (d: string) => `Скачиваю PDF: ${d}.`,
    contact: (s: ReturnType<typeof getSettings>) => `Связаться с нами можно по телефону ${s.phone} или по почте ${s.email}. Адрес: ${s.address}. Режим работы: ${s.hours}.`,
    thanks: "Пожалуйста! Если появятся вопросы, я здесь.",
    greeting: "Здравствуйте! Я Aidan, AI-ассистент Cyberpoint. Спрашивайте об услугах, продуктах, исследованиях Cyberpoint и других разделах сайта.",
    outside: (s: ReturnType<typeof getSettings>) => `Этой информации нет на нашем сайте. Рекомендуем связаться с компанией напрямую:\n- Телефон: ${s.phone}\n- E-mail: ${s.email}\n- Адрес: ${s.address}\n- Режим работы: ${s.hours}\n\nЯ открыла страницу «Контакты» — там можно также написать нам через форму.`,
    consult: "Открыла форму обратной связи. Укажите имя, e-mail и задачу, и наша команда свяжется с вами.",
  },
} as const;

export function basicReply(text: string, locale: Locale): { text: string; actions: AssistantAction[] } {
  const q = text.toLocaleLowerCase(locale === "az" ? "az" : locale);
  const actions: AssistantAction[] = [];
  const replies: string[] = [];

  // Language
  // (the route has usually switched the language already; the command is still confirmed)
  const lang = requestedLocale(text);
  if (lang) {
    if (lang !== locale) actions.push({ type: "language", locale: lang });
    replies.push(T[lang].lang);
    locale = lang;
  }

  // Moving around the page and the site
  const short = q.trim().length <= 60;
  if (short && /geri qayıt|əvvəlki səhifə|^geriyə?[.!]?$|go back|previous page|^back[.!]?$|^назад[.!]?$|вернись|вернуться назад|на предыдущую/.test(q)) {
    actions.push({ type: "back" });
    replies.push(T[locale].back);
    return { text: replies.join(" "), actions };
  }
  const scroll: ScrollTarget | null = !short
    ? null
    : /ən yuxarı|başa qayıt|səhifənin (əvvəl|baş)|back to top|scroll to (the )?top|go to (the )?top|наверх|в начало|в самый верх/.test(q)
      ? "top"
      : /ən aşağı|səhifənin sonu|sona (düş|keç|qədər)|scroll to (the )?bottom|go to (the )?bottom|в конец|в самый низ/.test(q)
        ? "bottom"
        : /aşağı(ya)? (sürüşdür|düş|en|get|keç)|^aşağı[.!]?$|scroll down|go down|прокрут\p{L}* вниз|^вниз[.!]?$|листай/u.test(q)
          ? "down"
          : /yuxarı(ya)? (sürüşdür|qalx|çıx|get|keç)|^yuxarı[.!]?$|scroll up|go up|прокрут\p{L}* вверх|^вверх[.!]?$/u.test(q)
            ? "up"
            : null;
  if (scroll) {
    actions.push({ type: "scroll", to: scroll });
    replies.push(T[locale].scrolled);
    return { text: replies.join(" "), actions };
  }
  const doc = /kataloq|catalog|каталог/.test(q) ? "catalog" : /təqdimat|presentation|презентац/.test(q) ? "presentation" : null;
  if (doc && /yüklə|endir|download|скача|загруз|pdf/.test(q)) {
    const url = documentUrl(doc, locale);
    if (url) {
      actions.push({ type: "download", url });
      replies.push(T[locale].download(String(getDictionary(locale).nav[doc])));
      return { text: replies.join(" "), actions };
    }
  }

  // Theme
  if (/qaranlıq|dark|тёмн|темн|ночн/.test(q)) {
    actions.push({ type: "theme", theme: "dark" });
    replies.push(T[locale].theme(true));
  } else if (/işıqlı|açıq rejim|light mode|светл|дневн/.test(q)) {
    actions.push({ type: "theme", theme: "light" });
    replies.push(T[locale].theme(false));
  }

  const t = getDictionary(locale);

  // Who am I
  if (/sən kimsən|adın nədir|adın ne|who are you|your name|как тебя зовут|кто ты/iu.test(q)) return { text: T[locale].greeting, actions };

  // Consultation intent
  if (/konsultasiya al|sorğu|təklif|consultation|quote|contact me|получить консульт|заявк|коммерческ/.test(q)) {
    actions.push({ type: "navigate", path: `/${locale}/contact` });
    replies.push(T[locale].consult);
    return { text: replies.join(" "), actions };
  }

  // Prices, costs and discounts are not published on the site: point to the contact details.
  if (/qiymət(?!lənd)|neçəyə|nə qədərə|ödəniş|endirim|price|pricing|\bcost|how much|discount|стоимост|цен[аыуе]\b|сколько стоит|скидк/iu.test(q)) {
    actions.push({ type: "navigate", path: `/${locale}/contact` });
    replies.push(T[locale].outside(getSettings(locale)));
    return { text: replies.join(" "), actions };
  }

  // Specific service
  const services = getServices(locale);
  const svc = services.find((s) => SERVICE_HINTS[s.slug]?.test(q) || q.includes(s.title.toLocaleLowerCase()));
  if (svc && !/^(xidmətlər|services|услуги)$/.test(q.trim())) {
    actions.push({ type: "navigate", path: `/${locale}/services/${svc.slug}` });
    const first = svc.body.split(/(?<=[.!?])\s/)[0];
    replies.push(`**${svc.title}**: ${first}`);
    if (svc.features.length) replies.push(svc.features.map((f) => `\n- ${f}`).join(""));
    return { text: replies.join(" "), actions };
  }

  // Specific product by name (Unicode-aware boundaries; short acronyms must be written in capitals)
  const product = getProducts(locale).find((p) => {
    const name = p.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(`(?<![\\p{L}\\p{N}])${name}(?![\\p{L}\\p{N}])`, p.name.length <= 4 ? "u" : "iu").test(text);
  });
  if (product) {
    actions.push({ type: "navigate", path: `/${locale}/products/${product.slug}` });
    replies.push(`**${product.name} (${product.full})**: ${product.desc}. ${product.body}`);
    return { text: replies.join(" "), actions };
  }

  // Section
  const page = PAGES.find(([re]) => re.test(q));
  if (page) {
    const [, path, key] = page;
    actions.push({ type: "navigate", path: `/${locale}${path}` });
    if (path === "/contact") replies.push(T[locale].contact(getSettings(locale)));
    else if (path === "/services") replies.push(`${T[locale].opened(t.nav.services)} ${services.map((s) => `\n- ${s.title}`).join("")}`);
    else if (key === "home") replies.push({ az: "Ana səhifəni açdım.", en: "I've opened the Home page.", ru: "Открыла главную страницу." }[locale]);
    else replies.push(T[locale].opened(String(t.nav[key])));
    return { text: replies.join(" "), actions };
  }

  if (replies.length) return { text: replies.join(" "), actions };

  // Greetings and thanks are not questions.
  if (/^\s*(sağ ?ol|təşəkkür|çox sağ|thanks|thank you|спасибо|благодар)/iu.test(q) && q.length < 40) return { text: T[locale].thanks, actions };
  if (/^\s*(salam|hello|hi|hey|good (morning|afternoon|evening)|привет|здравствуй\p{L}*|добр\p{L}* \p{L}+)(?!\p{L})/iu.test(q) && q.length < 40) {
    return { text: T[locale].greeting, actions };
  }

  // Anything the site content does not cover: point to the contact details.
  actions.push({ type: "navigate", path: `/${locale}/contact` });
  return { text: T[locale].outside(getSettings(locale)), actions };
}
