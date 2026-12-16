// 6 new CVEs in EVGA Precision X1 (driver-x64.sys), found by Cyberpoint R&D (December 2026).
// Added once to every database (news article on the R&D page + rows in the R&D CVE table); editable in the admin.
type L = { az: string; en: string; ru: string };

const URL = (id: string) => `https://www.cve.org/CVERecord?id=${id}`;

export const evgaCves: { id: string; cvss: string; impact: L }[] = [
  {
    id: "CVE-2026-140076",
    cvss: "3.3",
    impact: {
      az: "Fiziki yaddaşa girişə nəzarətin yetərli olmaması nəticəsində əməliyyat sisteminin nüvə yaddaşında saxlanılan məlumatların icazəsiz oxunmasına imkan yaradan zəiflik.",
      en: "Insufficient access control on physical memory allows unauthorised reading of data held in the operating system's kernel memory.",
      ru: "Недостаточный контроль доступа к физической памяти позволяет несанкционированно читать данные, хранящиеся в памяти ядра операционной системы.",
    },
  },
  {
    id: "CVE-2026-140077",
    cvss: "4.4",
    impact: {
      az: "Prosessorun xüsusi təyinatlı registrlərinə yazma əməliyyatlarının kifayət qədər məhdudlaşdırılmaması nəticəsində prosessorun iş rejiminin dəyişdirilməsinə və lokal səlahiyyətlərin artırılmasına şərait yarada bilən zəiflik.",
      en: "Insufficiently restricted writes to the processor's model-specific registers (MSR) can change the processor's operating mode and lead to local privilege escalation.",
      ru: "Недостаточное ограничение записи в модельно-специфичные регистры процессора (MSR) может привести к изменению режима работы процессора и локальному повышению привилегий.",
    },
  },
  {
    id: "CVE-2026-140078",
    cvss: "8.8",
    impact: {
      az: "Giriş-çıxış (I/O) portlarından icazəsiz məlumat oxuma və portlara icazəsiz məlumat yazma əməliyyatları vasitəsilə kompüterin aparat komponentlərinin işinə birbaşa müdaxilə etməyə imkan yaradan yüksək təhlükə səviyyəli zəiflik.",
      en: "High-severity flaw: unauthorised reads and writes to I/O ports allow direct interference with the computer's hardware components.",
      ru: "Уязвимость высокого уровня опасности: несанкционированное чтение и запись в порты ввода-вывода (I/O) позволяют напрямую вмешиваться в работу аппаратных компонентов компьютера.",
    },
  },
  {
    id: "CVE-2026-140079",
    cvss: "3.3",
    impact: {
      az: "Prosessorun xüsusi təyinatlı registrlərinin məhdudiyyətsiz oxunması nəticəsində nüvə yaddaşının ünvanlarının açıqlanmasına və müvafiq mühafizə mexanizminin (KASLR) təsirsiz hala gətirilməsinə şərait yaradan zəiflik.",
      en: "Unrestricted reads of the processor's model-specific registers disclose kernel memory addresses and can defeat the KASLR protection mechanism.",
      ru: "Неограниченное чтение модельно-специфичных регистров процессора раскрывает адреса памяти ядра и позволяет обойти защитный механизм KASLR.",
    },
  },
  {
    id: "CVE-2026-140080",
    cvss: "6.5",
    impact: {
      az: "Fiziki yaddaşa icazəsiz məlumat yazılması nəticəsində lokal səlahiyyətlərin artırılmasına və ixtiyari proqram kodunun icrasına imkan yarada bilən zəiflik.",
      en: "Unauthorised writes to physical memory can lead to local privilege escalation and arbitrary code execution.",
      ru: "Несанкционированная запись в физическую память может привести к локальному повышению привилегий и выполнению произвольного кода.",
    },
  },
  {
    id: "CVE-2026-140081",
    cvss: "8.8",
    impact: {
      az: "PCI qurğularının konfiqurasiya məlumatlarına icazəsiz müdaxiləyə, aparat komponentlərinin iş parametrlərinin dəyişdirilməsinə və yaddaşa birbaşa çıxış (DMA) imkanlarından sui-istifadəyə şərait yaradan yüksək təhlükə səviyyəli zəiflik.",
      en: "High-severity flaw: unauthorised access to PCI device configuration data allows changing hardware operating parameters and abusing direct memory access (DMA).",
      ru: "Уязвимость высокого уровня опасности: несанкционированный доступ к конфигурационным данным PCI-устройств позволяет изменять параметры работы аппаратных компонентов и злоупотреблять прямым доступом к памяти (DMA).",
    },
  },
];

export const evgaProduct = { product: "EVGA Precision X1", driver: "driver-x64.sys" };

const MORE: L = { az: "Ətraflı", en: "Details", ru: "Подробнее" };
const list = (l: keyof L) => evgaCves.map((c) => `- ${c.id} (CVSS ${c.cvss}): ${c.impact[l]} ${MORE[l]}: ${URL(c.id)}`).join("\n");

export const evgaNews = {
  slug: "6-new-cves",
  date: "2026-12-15",
  image: "/news/6-new-cves.jpg",
  title: {
    az: "Cyberpoint komandasının aşkarladığı altı zəifliyin hər birinə CVE identifikatoru verilib",
    en: "Another milestone for Cyberpoint: 6 new CVEs",
    ru: "Очередной успех Cyberpoint: 6 новых CVE",
  } as L,
  body: {
    az: `Cyberpoint-in Tədqiqat və İnkişaf (R&D) komandası proqram təminatının təhlükəsizliyi istiqamətində apardığı sistemli araşdırmalar çərçivəsində növbəti mühüm nəticələr əldə edib.

Komandamız EVGA Precision X1 proqramının Windows əməliyyat sisteminin nüvəsi səviyyəsində işləyən drayverində (driver-x64.sys) altı təhlükəsizlik zəifliyi aşkarlayıb. Proqram videokartların iş parametrlərini idarə etmək, məhsuldarlığını optimallaşdırmaq və izləmək üçün istifadə olunur.

Aşkar edilmiş zəifliklərin hər birinə beynəlxalq CVE (Common Vulnerabilities and Exposures) sistemi çərçivəsində fərdi identifikator təyin edilib. Müvafiq CVE qeydlərində Cyberpoint-in əməkdaşı Raul Mansurov zəiflikləri aşkar edən tədqiqatçı kimi göstərilib.

## Araşdırmalarımızın nəticələri

${list("az")}

## Bu nəticələr bizim üçün nə ifadə edir?

Bir proqram təminatı. Altı fərqli təhlükəsizlik zəifliyi. Altı yeni CVE qeydiyyatı.

Aparılan araşdırmalar göstərir ki, hətta konkret funksiyaların yerinə yetirilməsi üçün nəzərdə tutulmuş yardımçı proqram təminatındakı təhlükəsizlik boşluqları belə əməliyyat sisteminin mühafizə mexanizmlərinə, məlumatların konfidensiallığına və sistemin bütövlüyünə ciddi təsir göstərə bilər.

Əvvəlki tədqiqatlarımızın davamı olan bu nəticələr Cyberpoint komandasının əməliyyat sistemlərinin nüvə səviyyəsində işləyən proqram komponentlərinin, eləcə də proqram və aparat təminatı arasındakı qarşılıqlı əlaqələrin təhlükəsizliyinin araşdırılması sahəsində peşəkar potensialını nümayiş etdirir.

Hesab edirik ki, kibertəhlükəsizlik sahəsində dayanıqlı inkişafın mühüm şərtlərindən biri yeni biliklərin yaradılması, əvvəllər məlum olmayan təhlükəsizlik zəifliklərinin aşkarlanması və tədqiqat nəticələrinin beynəlxalq kibertəhlükəsizlik icması ilə paylaşılmasıdır.

Cyberpoint olaraq bu istiqamətdə tədqiqatlarımızı davam etdirir və Azərbaycanın kibertəhlükəsizlik sahəsində elmi-texniki potensialının beynəlxalq miqyasda tanıdılmasına töhfə veririk.`,
    en: `Cyberpoint's Research and Development (R&D) team has achieved another important result in its systematic research into software security.

Our team found six different security vulnerabilities in the Windows kernel-mode driver (driver-x64.sys) of EVGA Precision X1, software used to control, optimise and monitor the operating parameters of graphics cards.

Each vulnerability has been assigned its own identifier in the international CVE (Common Vulnerabilities and Exposures) system. The CVE records credit Cyberpoint's Raul Mansurov as the researcher who discovered them.

## Our findings

${list("en")}

## What these results mean for us

One piece of software. Six different security vulnerabilities. Six new CVE records.

Our research shows that security gaps even in utility software designed for a specific task can seriously affect the operating system's protection mechanisms, the confidentiality of data and the integrity of the system.

Building on our earlier research, these results show the Cyberpoint team's expertise in examining the security of software components that run at operating-system kernel level, and of the interaction between software and hardware.

We believe that one of the key conditions for sustainable progress in cybersecurity is creating new knowledge, finding previously unknown vulnerabilities and sharing research results with the international cybersecurity community.

At Cyberpoint, we continue our research in this direction and help bring international recognition to Azerbaijan's scientific and technical capacity in cybersecurity.`,
    ru: `Команда исследований и разработок (R&D) Cyberpoint добилась очередного важного результата в рамках системных исследований в области безопасности программного обеспечения.

Наша команда обнаружила шесть различных уязвимостей в драйвере ядра Windows (driver-x64.sys) программы EVGA Precision X1, которая используется для управления параметрами работы видеокарт, оптимизации их производительности и мониторинга.

Каждой из обнаруженных уязвимостей присвоен собственный идентификатор в международной системе CVE (Common Vulnerabilities and Exposures). В соответствующих записях CVE исследователем, обнаружившим уязвимости, указан сотрудник Cyberpoint Раул Мансуров.

## Результаты наших исследований

${list("ru")}

## Что значат для нас эти результаты?

Одна программа. Шесть различных уязвимостей. Шесть новых записей CVE.

Проведённые исследования показывают, что уязвимости даже во вспомогательном программном обеспечении, предназначенном для выполнения конкретных функций, могут серьёзно повлиять на защитные механизмы операционной системы, конфиденциальность данных и целостность системы.

Эти результаты, продолжающие наши предыдущие исследования, демонстрируют профессиональный потенциал команды Cyberpoint в изучении безопасности программных компонентов, работающих на уровне ядра операционной системы, а также взаимодействия программного и аппаратного обеспечения.

Мы считаем, что одно из важнейших условий устойчивого развития в области кибербезопасности — создание новых знаний, выявление ранее неизвестных уязвимостей и обмен результатами исследований с международным сообществом кибербезопасности.

В Cyberpoint мы продолжаем исследования в этом направлении и вносим вклад в международное признание научно-технического потенциала Азербайджана в сфере кибербезопасности.`,
  } as L,
};
