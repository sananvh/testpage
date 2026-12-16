// MEDIA RADAR: Cyberpoint R&D product (texts based on https://mediaradar.io/). Editable in the admin.
type L = { az: string; en: string; ru: string };

export const mediaRadarProduct = {
  name: "MEDIA RADAR",
  url: "https://mediaradar.io/",
  logo: "/products/mediaradar-logo.svg",
  logo_dark: "/products/mediaradar-logo-light.svg",
  app_ios: "https://apps.apple.com/az/app/mediaradar-az/id6748363960",
  app_android: "https://play.google.com/store/apps/details?id=io.mediaradar.app",
  tagline: {
    az: "Canlı media monitorinqi",
    en: "Live media monitoring",
    ru: "Мониторинг СМИ в реальном времени",
  } as L,
  description: {
    az: "MEDIA RADAR xəbər saytlarını, Telegram, YouTube, Facebook və TikTok-u fasiləsiz izləyir, reklamları və digər kənar elementləri ayırır, xəbərin mövzusunu və tonunu müəyyənləşdirir və sizə yalnız vacib olanı çatdırır.",
    en: "MEDIA RADAR watches news sites, Telegram, YouTube, Facebook and TikTok around the clock, cleans the text, detects tone and topic, and brings you only what matters.",
    ru: "MEDIA RADAR круглосуточно следит за новостными сайтами, Telegram, YouTube, Facebook и TikTok, очищает текст, определяет тональность и тему и приносит вам только важное.",
  } as L,
  features: {
    az: "Xəbər saytları, Telegram, YouTube, Facebook və TikTok 24/7\nTon, mövzu və dil avtomatik müəyyən edilir\nXəbərin ilk mənbəyinin və yayılma ardıcıllığının müəyyənləşdirilməsi\nDərhal bildirişlər və gündəlik xülasə\nVideolardakı nitqin mətnə çevrilməsi və həştəq kampaniyalarının aşkarlanması\niOS və Android tətbiqləri",
    en: "News sites, Telegram, YouTube, Facebook and TikTok, 24/7\nTone, topic and language detected automatically\nWho reported first and how the story spread\nInstant alerts and a daily digest\nVideo to text and campaign detection\niOS and Android apps",
    ru: "Новостные сайты, Telegram, YouTube, Facebook и TikTok 24/7\nТональность, тема и язык определяются автоматически\nКто опубликовал первым и как распространялась новость\nМгновенные уведомления и ежедневная сводка\nТекст из видео и выявление кампаний\nПриложения для iOS и Android",
  } as L,
};

export const mediaRadarNews = {
  slug: "mediaradar",
  date: "2026-11-18",
  image: "/news/mediaradar.jpg",
  title: {
    az: "Cyberpoint medianı və sosial şəbəkələri real vaxt rejimində izləyən Media Radar platformasını təqdim edib",
    en: "Cyberpoint launches Media Radar, a platform that monitors news media and social networks in real time",
    ru: "Cyberpoint представила платформу Media Radar для мониторинга СМИ и социальных сетей в режиме реального времени",
  } as L,
  body: {
    az: `Cyberpoint-in Tədqiqat və İnkişaf (R&D) Mərkəzi yeni Media Radar platformasını təqdim edib. Platforma xəbər saytlarını, Telegram, YouTube, Facebook və TikTok-u fasiləsiz izləyir. Bütün bu axından istifadəçiyə yalnız onun üçün vacib olan xəbərləri çatdırır.

Sistem müxtəlif mənbələrdə yayımlanan məlumatları fasiləsiz emal edir. YouTube və TikTok videolarındakı danışığı isə nitqi tanıma modeli ilə mətnə çevirir. Mətn emal edilərkən reklamlar, «abunə olun» çağırışları, sayt vidcetləri və artıq emojilər avtomatik çıxarılır və yalnız xəbərin özü qalır. Bundan sonra platforma materialın dilini, kateqoriyasını və tonunu müəyyən edir. Müxtəlif mənbələrdə yayımlanan eyni xəbərin versiyalarını da müəyyən edir və qruplaşdırır.

Media Radar-ın əsas üstünlüklərindən biri xəbəri ilk kimin verdiyini və onun platformalar arasında necə yayıldığını dəqiqəbədəqiqə göstərməsidir. Platforma həmçinin həştəq kampaniyalarını aşkarlayır və hesabatlar hazırlayır.

İstifadəçinin mövzusuna uyğun xəbərlər dərhal bildiriş və ya gündəlik xülasə şəklində tətbiqə, telefona və e-poçta göndərilir. iOS və Android tətbiqləri bildirişi xəbər çıxdığı anda çatdırır.

Platforma dövlət qurumları, PR agentlikləri, şirkətlər və jurnalistlər üçün, bir sözlə, media ilə işləyən hər kəs üçün nəzərdə tutulub.

Ətraflı məlumat və qeydiyyat: https://mediaradar.io/`,
    en: `Cyberpoint's Research and Development (R&D) Center has launched Media Radar, a new platform. It monitors news sites, Telegram, YouTube, Facebook and TikTok around the clock and, out of that whole stream, delivers to each user only the news that matters to them.

The system reads a wide range of sources continuously, and turns the speech in YouTube and TikTok videos into text with a speech-recognition model. Ads, "subscribe" calls, site widgets and strings of emoji are removed automatically, leaving only the story itself. The platform then identifies each item's language, category and tone, and recognises the same story when it appears in different sources and brings it together in one place.

One of Media Radar's key strengths is that it shows, minute by minute, who broke a story first and how it spread across platforms. The platform also detects hashtag campaigns and prepares reports.

News that matches a user's topics is sent straight away, as an instant alert or a daily digest, to the app, to their phone and by email. The iOS and Android apps deliver the alert the moment a story breaks.

The platform is designed for government bodies, PR agencies, companies and journalists: in short, for everyone who works with the media.

More information and sign-up: https://mediaradar.io/`,
    ru: `Центр исследований и разработок (R&D) Cyberpoint представил новую платформу Media Radar. Она непрерывно отслеживает новостные сайты, Telegram, YouTube, Facebook и TikTok и из всего этого потока доставляет пользователю только те новости, которые важны именно ему.

Система постоянно считывает самые разные источники, а речь в видео YouTube и TikTok переводит в текст с помощью модели распознавания речи. Реклама, призывы «подписывайтесь», виджеты сайтов и цепочки эмодзи удаляются автоматически, и остаётся только сама новость. Затем платформа определяет язык, категорию и тональность материала, узнаёт одну и ту же историю, вышедшую в разных источниках, и объединяет её в одном месте.

Одно из главных преимуществ Media Radar — она поминутно показывает, кто первым опубликовал новость и как она распространялась между платформами. Платформа также выявляет хештег-кампании и готовит отчёты.

Новости по теме пользователя сразу отправляются в виде уведомления или ежедневной сводки в приложение, на телефон и по электронной почте. Приложения для iOS и Android присылают уведомление в момент выхода новости.

Платформа предназначена для государственных учреждений, PR-агентств, компаний и журналистов — словом, для всех, кто работает со СМИ.

Подробнее и регистрация: https://mediaradar.io/`,
  } as L,
};
