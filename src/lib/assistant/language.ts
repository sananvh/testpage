import type { Locale } from "@/i18n/config";

/**
 * Guesses which site language (AZ / EN / RU) a visitor's message is written in, so the assistant
 * can answer in it and switch the site to it. Returns null when the message gives no clear signal
 * (a lone product name such as "EDR" or "SOC"), in which case the current language is kept.
 */
const AZ_WORDS = new Set(
  ("salam sagol sağol tesekkur təşəkkür nedir nədir necedir necədir haqqinda haqqında xidmet xidmət xidmetler xidmətlər xidmetiniz xidmətiniz " +
    "mehsul məhsul mehsullar məhsullar elaqe əlaqə sizin siz biz var varmi varmı yoxdur ne nə nece necə hansi hansı men mən sen sən " +
    "isteyirem istəyirəm goster göstər ac aç ile ilə ve və ucun üçün bu da də kim kimdir kimsən harada haradadir haradadır qiymet qiymət " +
    "nomre nömrə unvan ünvan karyera vakansiya olur edir edirsiniz bilerem bilərəm gunortaniz günortanız sabahiniz sabahınız axsaminiz axşamınız " +
    "zehmet zəhmət olmasa lazimdir lazımdır musteri müştəri terefdas tərəfdaş sirket şirkət haqqimizda haqqımızda").split(" "),
);
const EN_WORDS = new Set(
  ("the what is are how do does you your can about who which services service products product contact price prices hello hi hey thanks " +
    "thank open show me i a an of in for please tell have has want need where when company page with my we our work job jobs career careers " +
    "news partners clients penetration testing good morning afternoon evening name much cost weather won yesterday today offer provide").split(" "),
);

export function detectLocale(text: string): Locale | null {
  if (/[Ѐ-ӿ]/.test(text)) return "ru";
  if (/[əƏğĞıİ]/.test(text)) return "az";
  const words = text.toLowerCase().match(/[a-zçöüşğıə]+/g) ?? [];
  let az = 0;
  let en = 0;
  for (const w of words) {
    if (AZ_WORDS.has(w)) az++;
    if (EN_WORDS.has(w)) en++;
  }
  if (!en && /[çöüş]/i.test(text)) return "az";
  if (az > en) return "az";
  if (en > az) return "en";
  return null;
}

/**
 * An explicit request to switch the site language ("saytın dilini rus dilinə dəyiş", "switch to English",
 * "переключи на английский", "rusca danış"). Returns the requested language, or null when the message is not
 * such a command. This wins over the language the message itself is written in.
 */
export function requestedLocale(text: string): Locale | null {
  // "İ" lower-cases to "i" + a combining dot outside Turkic locales; drop the dot so "İngiliscə" matches
  const q = text.toLowerCase().replace(/i\u0307/g, "i");
  const target: Locale | null = /english|\bingilis|\binglis|англ/.test(q)
    ? "en"
    : /russian|\brus(ca|ça|\b|\s|ya|iya)|\brus dil|русск|по-русски|на русский/.test(q)
      ? "ru"
      : /azərbaycan(ca|ca| dil)|azerbaycan(ca| dil)|azerbaijani|\bazeri|азербайджанск/.test(q)
        ? "az"
        : null;
  if (!target) return null;
  const command =
    /\bdil|language|switch|change|translate|\bkeç|çevir|dəyiş|deyis|danış|danis|speak|talk|answer|reply|cavab|язык|переключ|перевед|смени|измени|говори|отвечай|на (английский|русский|азербайджанский)/.test(q) ||
    /^(english|in english|ingilis(cə|ce)?|rus(ca|ça)?|azərbaycan(ca)?|по-русски|по-английски|по-азербайджански|русский|английский|азербайджанский)[.!]?$/.test(q.trim());
  return command ? target : null;
}
