type L = { az: string; en: string; ru: string };

const P = "/news/icltg-2026-tashkent";

const gallery = (c: { group: string; award: string; lecture: string; delegates: string; hall: string }) =>
  [
    `![${c.group}](${P}-group.jpg)`,
    `![${c.award}](${P}-award.jpg)`,
    `![${c.lecture}](${P}-lecture.jpg)`,
    `![${c.delegates}](${P}-delegates.jpg)`,
    `![${c.hall}](${P}-hall.jpg)`,
  ].join("\n");

/** Plenary lecture at ICLTG 2026 in Tashkent (16 December 2026), with a photo gallery. */
export const icltgNews = {
  slug: "icltg-2026-tashkent",
  date: "2026-12-16",
  image: `${P}.jpg`,
  title: {
    az: "Cyberpoint-in direktoru Daşkənddə keçirilən beynəlxalq konfransda plenar mühazirə ilə çıxış edib",
    en: "Cyberpoint's director gives a plenary lecture at an international conference in Tashkent",
    ru: "Директор Cyberpoint выступил с пленарной лекцией на международной конференции в Ташкенте",
  } as L,
  body: {
    az: `Cyberpoint şirkətinin direktoru, hüquq üzrə fəlsəfə doktoru Elvin Balacanov 16 dekabr 2026-cı il tarixində Özbəkistanın paytaxtı Daşkənd şəhərində keçirilən Hüquq, Texnologiya və İdarəetmə üzrə III Beynəlxalq Konfransda (ICLTG 2026) plenar məruzə ilə çıxış edib.

Daşkənd Beynəlxalq Universitetinin dəvəti ilə konfransa qatılan Elvin Balacanov “Kritik informasiya infrastrukturunun mühafizəsi və konstitusion hüquqların təmin edilməsi – cinayət məsuliyyətinə müqayisəli baxış” mövzusunda mühazirə təqdim edib.

Mühazirə zamanı Elvin Balacanov elmi tədqiqatlarına və kibertəhlükəsizlik sahəsində praktiki təcrübəsinə əsaslanaraq kritik informasiya infrastrukturunun (Kİİ) mühafizəsi ilə bağlı beynəlxalq hüquqi yanaşmaları və müxtəlif ölkələrin qanunvericilik təcrübələrini müqayisəli şəkildə təhlil edib.

Çıxışda kritik informasiya infrastrukturu obyektlərinə qarşı törədilən kiberhücumlara görə cinayət məsuliyyəti, eləcə də həmin obyektlərin təhlükəsizliyinə cavabdeh şəxslərin vəzifə öhdəliklərini yerinə yetirməməsinin hüquqi nəticələri xüsusi diqqət mərkəzində olub. Bu çərçivədə kibertəhlükəsizliyin təmin edilməsi ilə konstitusion hüquqların qorunması arasında hüquqi balansın əhəmiyyəti vurğulanıb.

Məruzədə müasir texnoloji inkişafın yaratdığı yeni hüquqi çağırışlara da toxunulub. Xüsusilə süni intellekt texnologiyalarından kibercinayətkarlıq məqsədilə istifadə, ənənəvi kriptoqrafik alqoritmlərin təhlükəsizliyi ilə bağlı yaranan risklər və postkvant kriptoqrafiyasına keçidin hüquqi aspektləri müzakirə edilən əsas məsələlər sırasında yer alıb.

Elvin Balacanov çıxışında regional əməkdaşlığın gücləndirilməsi istiqamətində də təkliflər irəli sürüb. O, Türk Dövlətləri Təşkilatı (TDT) çərçivəsində kritik informasiya infrastrukturunun cinayət-hüquqi mühafizəsi sahəsində əməkdaşlığın genişləndirilməsini, üzv dövlətlərin hüquqşünasları və kibertəhlükəsizlik mütəxəssislərinin iştirakı ilə real kiberinsident ssenarilərinin birgə təhlilini, həmçinin mövcud hüquqi yanaşmaların uzlaşdırılması imkanlarının araşdırılmasını təklif edib.

Beynəlxalq konfransda müxtəlif ölkələrin dövlət qurumlarının, məhkəmə və hüquq-mühafizə orqanlarının nümayəndələri, hüquqşünaslar, alimlər və beynəlxalq ekspertlər iştirak ediblər.

Cyberpoint-in bu beynəlxalq elmi platformada təmsil olunması şirkətin kibertəhlükəsizlik sahəsində praktiki ekspertizasının elmi və hüquqi yanaşmalarla birləşdirilməsini, eləcə də kritik informasiya infrastrukturunun mühafizəsi üzrə beynəlxalq təcrübə və peşəkar fikir mübadiləsində iştirakını əks etdirir.

${gallery({
  group: "ICLTG 2026 konfransının iştirakçıları",
  award: "Daşkənd Beynəlxalq Universitetinin xatirə hədiyyəsinin təqdim olunması",
  lecture: "Elvin Balacanovun plenar mühazirəsi",
  delegates: "Konfransın nümayəndələri",
  hall: "Konfrans zalı",
})}`,
    en: `On 16 December 2026, Dr Elvin Balajanov, Director of Cyberpoint and PhD in Law, gave a plenary lecture at the 3rd International Conference on Law, Technology and Governance (ICLTG 2026) in Tashkent, the capital of Uzbekistan.

Invited by Tashkent International University, Elvin Balajanov presented a lecture titled “Protecting critical information infrastructure while safeguarding constitutional rights: a comparative view of criminal liability”.

Drawing on his academic research and practical experience in cybersecurity, he gave a comparative analysis of international legal approaches to protecting critical information infrastructure (CII) and of the legislative practice of different countries.

The lecture focused on criminal liability for cyberattacks against critical information infrastructure, and on the legal consequences when those responsible for the security of such facilities fail to perform their duties. It stressed the importance of a legal balance between ensuring cybersecurity and protecting constitutional rights.

The lecture also addressed new legal challenges created by technological progress. The main topics discussed included the use of artificial intelligence for cybercrime, the risks to the security of classical cryptographic algorithms, and the legal aspects of the transition to post-quantum cryptography.

Elvin Balajanov also put forward proposals for stronger regional cooperation. Within the Organization of Turkic States (OTS), he proposed expanding cooperation on the criminal-law protection of critical information infrastructure, jointly analysing real cyber-incident scenarios with lawyers and cybersecurity specialists from the member states, and exploring ways to harmonise existing legal approaches.

The conference brought together representatives of government bodies, courts and law-enforcement agencies from many countries, as well as lawyers, academics and international experts.

Cyberpoint's presence at this international academic forum reflects how the company combines its practical cybersecurity expertise with academic and legal approaches, and its part in the international exchange of experience and professional views on protecting critical information infrastructure.

${gallery({
  group: "ICLTG 2026 conference participants",
  award: "A commemorative award from Tashkent International University",
  lecture: "Elvin Balajanov's plenary lecture",
  delegates: "Conference delegates",
  hall: "The conference hall",
})}`,
    ru: `16 декабря 2026 года директор компании Cyberpoint, доктор философии по праву Эльвин Баладжанов выступил с пленарным докладом на III Международной конференции по праву, технологиям и управлению (ICLTG 2026) в Ташкенте, столице Узбекистана.

По приглашению Ташкентского международного университета Эльвин Баладжанов представил лекцию на тему «Защита критической информационной инфраструктуры и обеспечение конституционных прав: сравнительный взгляд на уголовную ответственность».

Опираясь на свои научные исследования и практический опыт в области кибербезопасности, он провёл сравнительный анализ международных правовых подходов к защите критической информационной инфраструктуры (КИИ) и законодательной практики разных стран.

Особое внимание в выступлении было уделено уголовной ответственности за кибератаки на объекты критической информационной инфраструктуры, а также правовым последствиям неисполнения служебных обязанностей лицами, ответственными за безопасность таких объектов. В этой связи была подчёркнута важность правового баланса между обеспечением кибербезопасности и защитой конституционных прав.

В докладе были затронуты и новые правовые вызовы, порождённые современным технологическим развитием. В числе ключевых вопросов обсуждались использование технологий искусственного интеллекта в киберпреступных целях, риски для безопасности классических криптографических алгоритмов и правовые аспекты перехода к постквантовой криптографии.

Эльвин Баладжанов также выдвинул предложения по укреплению регионального сотрудничества. Он предложил расширить сотрудничество в сфере уголовно-правовой защиты критической информационной инфраструктуры в рамках Организации тюркских государств (ОТГ), проводить совместный анализ реальных сценариев киберинцидентов с участием юристов и специалистов по кибербезопасности государств-членов, а также изучить возможности согласования существующих правовых подходов.

В конференции приняли участие представители государственных органов, судебных и правоохранительных органов разных стран, юристы, учёные и международные эксперты.

Участие Cyberpoint в этой международной научной площадке отражает сочетание практической экспертизы компании в области кибербезопасности с научными и правовыми подходами, а также её участие в международном обмене опытом и профессиональными мнениями по защите критической информационной инфраструктуры.

${gallery({
  group: "Участники конференции ICLTG 2026",
  award: "Памятная награда Ташкентского международного университета",
  lecture: "Пленарная лекция Эльвина Баладжанова",
  delegates: "Делегаты конференции",
  hall: "Конференц-зал",
})}`,
  } as L,
};
