import type { DatabaseSync } from "node:sqlite";

/**
 * Azerbaijani language edits from the December 2026 editorial review.
 * The source texts (dictionaries, seeds) already carry the new wording; this one-time migration brings
 * existing databases in line. It only rewrites AZ text that still matches the old wording,
 * so anything an editor has changed in the admin panel since is left alone.
 */
export const AZ_EDITS: [string, string][] = [
  ["Beynəlxalq sertifikatlı mütəxəssislər, dünya standartlarına uyğun həllər və fasiləsiz monitorinqlə özəl və dövlət sektorunun kritik infrastrukturunu qoruyuruq.", "Beynəlxalq sertifikatlı mütəxəssislərimiz müasir texnologiyalar vasitəsilə dövlət qurumlarının və özəl şirkətlərin kritik infrastrukturunu fasiləsiz izləyir və qoruyurlar."],
  ["Dünya səviyyəli tədbirlər bizə etibar edir", "Beynəlxalq tədbirlərin təşkilatçıları bizə etibar edirlər"],
  ["Cyberpoint BMT və beynəlxalq təşkilatların keçirdiyi böyük beynəlxalq tədbirlərdə kibertəhlükəsizlik xidmətləri təminatçısı olub.", "Cyberpoint BMT-nin və digər beynəlxalq təşkilatların keçirdiyi irimiqyaslı tədbirlərdə kibertəhlükəsizlik xidmətləri göstərib."],
  ["Kibertəhlükəsizlik xidmətləri təminatçısı", "Kibertəhlükəsizlik xidmətlərinin təminatçısı"],
  ["BTİ Ümumdünya Telekommunikasiyanın", "BTİ-nin Ümumdünya Telekommunikasiyanın"],
  ["Hücumçu kimi düşünür, zəiflikləri istifadə olunmazdan əvvəl aşkarlayırıq.", "Hücumçuların yararlana biləcəyi zəiflikləri qabaqcadan aşkarlayırıq."],
  ["Əməkdaşlarınızın kibertəhdidlərə həssaslığını artırır,", "Əməkdaşlarınızın kibertəhdidləri vaxtında tanımaq və onlara düzgün reaksiya vermək bacarığını inkişaf etdirir,"],
  ["Ən effektiv preventiv həlləri ən yaxşı praktikalar əsasında konfiqurasiya edir, hədəfli hücumların qarşısını alırıq.", "Müdafiə vasitələrini qabaqcıl təcrübəyə uyğun sazlayır, hədəfli hücumların qarşısını almağa kömək edirik."],
  ["Təhlükəsizliyinizi bir addım öndə aparaq", "Kibertəhlükəsizliyinizi birlikdə gücləndirək"],
  ["Ehtiyaclarınızı danışın, mütəxəssislərimiz sizə uyğun həll təklif etsin.", "Ehtiyaclarınız barədə bizə məlumat verin. Mütəxəssislərimiz sizə uyğun həll təklif edəcəklər."],
  ["Haker kimi düşünür, müdafiəni bir addım öndə qururuq.", "Hücumçu kimi düşünür, təhlükələri qabaqcadan nəzərə alırıq."],
  ["CyberPoint ", "Cyberpoint "],
  ["CYBERPOINT-in Tədqiqat", "Cyberpoint-in Tədqiqat"],
  ["Bu nəticələr CYBERPOINT komandasının", "Bu nəticələr Cyberpoint komandasının"],
  ["Cyberpoint özəl və dövlət sektorunun kritik infrastrukturlarına kibertəhlükəsizlik xidmətləri göstərən peşəkar və sertifikatlı təchizatçıdır.", "Cyberpoint dövlət qurumlarına və özəl şirkətlərə kritik infrastrukturun mühafizəsi üzrə xidmətlər göstərir."],
  ["Offensiv düşüncə", "Təhlükəsizliyə hücumçunun gözü ilə baxış"],
  ["hücumu düşün və müdafiəyə hazır ol.", "hücumçu kimi düşün, müdafiəçi kimi hərəkət et."],
  ["kiçik müəssisələrə də kibermüdafiələrini gücləndirməyi tövsiyə edirik: statistikaya görə, onlar daha tez-tez hədəfə çevrilir.", "kiçik müəssisələrə də kibermüdafiə tədbirlərini gücləndirməyi tövsiyə edirik."],
  ["lakin kiçik müəssisələrə də müdafiələrini gücləndirməyi tövsiyə edirik, çünki statistikaya görə onlar daha tez-tez hədəfə çevrilir.", "lakin kiçik müəssisələrə də kibermüdafiə tədbirlərini gücləndirməyi tövsiyə edirik."],
  ["Dünyanın öndə gələn kibertəhlükəsizlik şirkətləri ilə", "Dünyanın aparıcı kibertəhlükəsizlik şirkətləri ilə"],
  ["Müştərilərimiz uğurumuzun əsas sütunlarıdır.", "Müştərilərimiz arasında dövlət qurumları, banklar, həmçinin telekommunikasiya, səhiyyə, sənaye və texnologiya sahələrində fəaliyyət göstərən təşkilatlar var."],
  ["Komanda sertifikatları", "Mütəxəssislərimizin peşə sertifikatları"],
  ["7/24 Təhlükəsizlik Əməliyyatları Mərkəzi (SOC), nüfuzetmə", "fasiləsiz işləyən Təhlükəsizlik Əməliyyatları Mərkəzi (SOC), nüfuzetmə"],
  ["7/24 Təhlükəsizlik Əməliyyatları Mərkəzi", "24/7 Təhlükəsizlik Əməliyyatları Mərkəzi"],
  ["7/24 infrastruktur monitorinqi və insidentlərə reaksiya", "İnfrastrukturun fasiləsiz monitorinqi və insidentlərə reaksiya"],
  ["7/24 monitorinq və növbətçilik", "Fasiləsiz monitorinq və növbətçilik"],
  ["7/24 analitiklər", "24/7 analitiklər"],
  ["7/24 xidmət və dəstək", "24/7 xidmət və dəstək"],
  ["7/24 monitorinq və insidentlərə cavab ilə", "Fasiləsiz monitorinq və insidentlərə cavab tədbirləri ilə"],
  ["TikTok 7/24", "TikTok 24/7"],
  ["Cyberpoint: 7/24 SOC", "Cyberpoint: 24/7 SOC"],
  ["7/24 monitorinq xidməti göstərirsiniz?", "Fasiləsiz monitorinq xidməti göstərirsiniz?"],
  ["infrastrukturunuzu 7/24 izləyir: loglar SIEM sistemində toplanır", "infrastrukturunuzu fasiləsiz izləyir: hadisə qeydləri (loqlar) SIEM sistemində toplanır"],
  ["lider vendorların kibertəhlükəsizlik məhsulları", "aparıcı istehsalçıların kibertəhlükəsizlik məhsulları"],
  ["lider vendorların həlləri", "aparıcı istehsalçıların həlləri"],
  ["Lider vendorların həlləri", "Aparıcı istehsalçıların həlləri"],
  ["Bu sahədə tərəfdaş vendorlar", "Bu sahədə tərəfdaş istehsalçılar"],
  ["Hansı vendorların məhsullarını təqdim edirsiniz?", "Hansı istehsalçıların məhsullarını təqdim edirsiniz?"],
  ["27 qlobal vendorla tərəfdaşıq", "27 qlobal istehsalçı ilə tərəfdaşıq"],
  ["Missiya, vizyon və dəyərlər", "Missiya, gələcəyə baxış və dəyərlər"],
  ["R&D Mərkəzimiz yerli bilik və mühəndislik potensialına əsaslanan milli kibertəhlükəsizlik həlləri hazırlayır və proqram təminatının nüvə səviyyəsində tədqiqatlar aparır.", "Tədqiqat və İnkişaf (R&D) Mərkəzimiz yerli bilik və mühəndislik potensialına əsaslanan milli kibertəhlükəsizlik həlləri hazırlayır, əməliyyat sisteminin nüvəsi səviyyəsində işləyən proqram komponentlərini araşdırır."],
  ["Standartlara uyğunluq (ISO 27001 və s.)", "Standartlara uyğunluq (ISO/IEC 27001 və s.)"],
  ["standartlara uyğunluq (ISO 27001 və s.)", "standartlara uyğunluq (ISO/IEC 27001 və s.)"],
  ["MMC ISO 27001 üzrə audit", "MMC ISO/IEC 27001 üzrə audit"],
  ["Şirkətin idarəetmə sistemləri ISO/IEC 27001 və ISO 9001 üzrə Intertek tərəfindən sertifikatlaşdırılıb.", "Şirkətin informasiya təhlükəsizliyi üzrə idarəetmə sistemi ISO/IEC 27001, keyfiyyət üzrə idarəetmə sistemi isə ISO 9001 standartına uyğun olaraq Intertek tərəfindən sertifikatlaşdırılıb."],
  ["Təhlükəsizlik Əməliyyat Mərkəzi xidməti", "Təhlükəsizlik Əməliyyatları Mərkəzi (SOC) xidməti"],
  ["Kiber Konsalting və Kiber Maarifləndirmə xidmətlərini", "kibertəhlükəsizlik üzrə konsaltinq və maarifləndirmə xidmətlərini"],
  ["Təhlükəsizlik Əməliyyatları Mərkəzi bütün infrastrukturun 7/24 monitorinqini həyata keçirən mərkəzdir. Sistem, şəbəkə və təhlükəsizlik avadanlıqlarına və proqram təminatlarına aid hadisələr (loglar) mərkəzi monitorinq sistemi olan SIEM-də (Security Information and Event Management) toplanır.", "Təhlükəsizlik Əməliyyatları Mərkəzi (SOC) təşkilatın informasiya infrastrukturunu fasiləsiz izləyir. SIEM (Security Information and Event Management) mərkəzi monitorinq sistemi sistem, şəbəkə və təhlükəsizlik avadanlığının, eləcə də proqram təminatının yaratdığı hadisə qeydlərini (loqları) toplayır."],
  ["vebsaytlarda", "veb-saytlarda"],
  ["SIEM əsaslı log toplanması və korrelyasiya", "SIEM sistemində loqların toplanması və hadisələr arasındakı əlaqələrin təhlili"],
  ["Mobil tətbiqlərdə, infrastrukturda, veb tətbiq və servislərdə mövcud təhlükəsizlik boşluqlarının sınaqdan keçirilərək aşkarlanması və risklərin müəyyən edilməsi xidmətidir.", "Bu xidmət çərçivəsində mobil tətbiqləri, veb tətbiq və servisləri, eləcə də infrastrukturu sınaqdan keçirir, təhlükəsizlik zəifliklərini aşkarlayır və riskləri qiymətləndiririk."],
  ["Bu yolla şirkətlər təhlükəsizlik açıqlarından xəbərdar olur", "Bu yolla şirkətlər aşkarlanmış təhlükəsizlik zəiflikləri barədə məlumat alır"],
  ["- Boz qutu: icazəsiz istifadəçinin bildiyi məlumat və imtiyazlarla aparılan, ağ və qara qutu arasında olan sınaq.", "- Boz qutu: sınaq aparan mütəxəssisə sistem haqqında məhdud məlumat verilir; bu üsul ağ və qara qutu arasında yer alır."],
  ["Risk səviyyəsinə görə prioritetləşdirilmiş hesabat", "Zəifliklərin risk səviyyəsinə görə sıralandığı hesabat"],
  ["Kod təhlükəsizliyinin yoxlanılması", "Mənbə kodunun təhlükəsizlik baxımından təhlili"],
  ["kod təhlükəsizliyinin yoxlanılması", "mənbə kodunun təhlükəsizlik baxımından təhlili"],
  ["Veb və mobil tətbiqlərin mənbə kodunun analizi", "Veb və mobil tətbiqlərin mənbə kodunun təhlili"],
  ["Veb və mobil tətbiqlərin mənbə kodlarının təhlükəsizlik analizi və boşluqların aşkarlanması xidmətidir.", "Veb və mobil tətbiqlərin mənbə kodunun təhlükəsizlik baxımından təhlili və zəifliklərin aşkarlanması xidmətidir."],
  ["Təhlükəsiz kod baxışı tətbiqin mənbə kodunu araşdıran manual və ya avtomatlaşdırılmış prosesdir və xüsusilə məntiq səhvlərinə diqqət yetirir. Manual baxış təcrübəli mütəxəssis tərəfindən bütün kod bazasının hərtərəfli nəzərdən keçirilməsidir. Avtomatlaşdırılmış baxış əvvəlcədən müəyyən edilmiş qaydalarla problemli kodu daha sürətli tapır, manual baxış isə kodlaşdırma qərarlarının kontekstini aydınlaşdırır.", "Təhlükəsizlik zəifliklərini və məntiq səhvlərini aşkarlamaq üçün tətbiqin mənbə kodunu əl ilə və avtomatlaşdırılmış vasitələrlə yoxlayırıq. Əl ilə yoxlama zamanı təcrübəli mütəxəssis bütün kod bazasını hərtərəfli nəzərdən keçirir. Avtomatlaşdırılmış yoxlama əvvəlcədən müəyyən edilmiş qaydalarla problemli kodu daha sürətli tapır, əl ilə yoxlama isə kodlaşdırma qərarlarının kontekstini aydınlaşdırır."],
  ["SAST alətləri ilə avtomatlaşdırılmış analiz\n", "SAST alətləri ilə avtomatlaşdırılmış təhlil\n"],
  ["Ekspert tərəfindən manual baxış", "Mütəxəssisin kodu əl ilə yoxlaması"],
  ["OWASP Top 10 və məntiq səhvləri", "OWASP Top 10 siyahısındakı risklərə aid zəifliklərin və məntiq səhvlərinin aşkarlanması"],
  ["SAST alətləri ilə avtomatlaşdırılmış analiz və ekspert tərəfindən manual baxışla yoxlayırıq. OWASP Top 10 zəiflikləri və məntiq səhvləri aşkarlanır,", "SAST alətləri ilə avtomatlaşdırılmış təhlil və mütəxəssisin əl ilə yoxlaması vasitəsilə yoxlayırıq. OWASP Top 10 siyahısındakı risklərə aid zəifliklər və məntiq səhvləri aşkarlanır,"],
  ["Kibertəhlükəsizlik maarifləndirməsi", "Kibertəhlükəsizlik üzrə maarifləndirmə"],
  ["Kibertəhlükəsizlik maarifləndirmə xidmət", "Kibertəhlükəsizlik üzrə maarifləndirmə xidmət"],
  ["Kiber maarifləndirmə daha çox", "Maarifləndirmə daha çox"],
  ["Əməkdaşların fişinq və sosial mühəndisliyə hazırlığı", "Əməkdaşlara fişinqi və digər sosial mühəndislik cəhdlərini tanımağın öyrədilməsi"],
  ["E-poçt vasitəsilə ötürülən təhdidlər həmişə insanları hədəf alır: onları linklərə klikləməyə, qoşmaları açmağa, parolları və şəxsi məlumatları paylaşmağa yönəldir.", "Fişinq məktubları istifadəçini şübhəli keçidi açmağa, qoşmaları işə salmağa, parolları və şəxsi məlumatları paylaşmağa sövq edə bilər."],
  ["Ən son alətlərə nə qədər sərmayə qoymağınızın əhəmiyyəti yoxdur: istifadəçiləriniz şübhəli linki", "Texniki mühafizə vasitələri ilə yanaşı, əməkdaşların şübhəli məktubları tanımaq bacarığı da vacibdir: istifadəçilər şübhəli keçidi"],
  ["Şərti kiberhücum simulyasiyası real kibercinayətkar qruplaşmaların istifadə etdiyi texnikalara əsaslanan hücumların simulyasiyasıdır. Əsas hədəf məqsədli hücumlara qarşı şəbəkə müdafiəsini hazırlamaqdır.", "Kiberhücumların simulyasiyası zamanı real kibercinayətkar qruplaşmaların istifadə etdiyi texnikalar əsasında hücumlar modelləşdirilir. Məşqin məqsədi şəbəkənin hədəfli hücumlara qarşı müdafiəsini yoxlamaq və gücləndirməkdir."],
  ["- Bənövşəyi Komanda hər iki komandanın birgə işidir: birlikdə işlədikdə onların bacarıqları və prosesləri güclənir.", "- “Purple Team” (Bənövşəyi Komanda) məşqlərində hücum və müdafiə komandaları mühafizə tədbirlərini birlikdə təkmilləşdirirlər. Bu zaman komanda üzvləri həm bacarıqlarını, həm də iş üsullarını inkişaf etdirirlər."],
  ["Bənövşəyi Komanda isə hər ikisinin birgə işidir. Şərti kiberhücum simulyasiyası xidmətimiz bu məşqlər vasitəsilə şəbəkə müdafiənizi məqsədli hücumlara hazırlayır.", "“Purple Team” (Bənövşəyi Komanda) məşqlərində isə hücum və müdafiə komandaları mühafizə tədbirlərini birlikdə təkmilləşdirirlər. Kiberhücumların simulyasiyası xidmətimiz bu məşqlər vasitəsilə şəbəkənizin hədəfli hücumlara qarşı müdafiəsini yoxlayır və gücləndirir."],
  ["Şərti kiberhücum simulyasiyası", "Kiberhücumların simulyasiyası"],
  ["Rəqəmsal istintaq (Digital Forensics) kibertəhlükəsizlik hadisələrinin araşdırılmasıdır.", "Rəqəmsal kriminalistika (Digital Forensics) kiberinsidentlərin texniki araşdırılmasıdır."],
  ["Bunun üçün rəqəmsal cihazlarınızdan (kompüterlər, telefonlar, yaddaş qurğuları) və şəbəkələrinizdən (bulud servisləri, serverlər) məlumatları toplayır və analiz edirik.", "Bunun üçün məlumatları cihazlardan (kompüterlər, telefonlar, yaddaş qurğuları), serverlərdən, şəbəkə avadanlığından və bulud xidmətlərindən toplayıb təhlil edirik."],
  ["Təhlükəsizlik hadisəsi zamanı məlumatlarınızı qorumaq, mənbəyini müəyyənləşdirmək və hər addımı aşkar etmək bizim məsuliyyətimizdir.", "Təhlükəsizlik hadisəsi zamanı məlumatlarınızı qoruyur, mövcud qeydlər əsasında insidentin ehtimal olunan mənbəyini və hadisələrin ardıcıllığını müəyyənləşdiririk."],
  ["Cihaz, yaddaş və şəbəkə analizi", "Cihazlarda və yaddaşda saxlanılan məlumatların, eləcə də şəbəkə trafikinin təhlili"],
  ["Rəqəmsal istintaq xidmətimiz çərçivəsində kompüter, telefon, yaddaş qurğuları, serverlər və bulud servislərindən sübutları toplayır, analiz edir, hücumun mənbəyini və addımlarını müəyyənləşdirir", "Rəqəmsal kriminalistika xidmətimiz çərçivəsində kompüter, telefon, yaddaş qurğuları, serverlər və bulud xidmətlərindən sübutları toplayıb təhlil edir, mövcud qeydlər əsasında hücumun ehtimal olunan mənbəyini və hadisələrin ardıcıllığını müəyyənləşdirir"],
  ["Rəqəmsal istintaq", "Rəqəmsal kriminalistika və kiberinsidentlərin texniki araşdırılması"],
  ["rəqəmsal istintaqa qədər", "rəqəmsal kriminalistikaya qədər"],
  ["rəqəmsal istintaq,", "rəqəmsal kriminalistika,"],
  ["Təhlükəsiz infrastruktur dizaynı və konfiqurasiya", "Təhlükəsiz infrastrukturun layihələndirilməsi və sazlanması"],
  ["quraşdırılması, konfiqurasiyası və təhlükəsiz infrastruktur dizaynıdır.", "quraşdırılması, sazlanması və təhlükəsiz infrastrukturun layihələndirilməsidir."],
  ["Statistikaya görə, kiberhücumların bir çoxu daxildən həyata keçirilir. Bu səbəbdən daxili təhdidlərin də qarşısı alınmalıdır.", "Müdafiə tədbirlərini planlaşdırarkən daxili təhdidləri də nəzərə alırıq."],
  ["Ən yaxşı praktikalara uyğun sərtləşdirmə", "Sistemlərin təhlükəsizlik parametrlərinin gücləndirilməsi"],
  ["Müəssisənin informasiya sistemlərinin müəyyən edilmiş meyarlar toplusu ilə müqayisə edilərək sistematik qiymətləndirilməsi xidmətidir. Audit zamanı illərin təcrübəsinə əsaslanan tətbiq, dizayn və prinsiplər, eləcə də “CIS Critical Security Controls” standartı əsas götürülür.", "Audit zamanı müəssisənin informasiya sistemlərinin müəyyən edilmiş təhlükəsizlik tələblərinə uyğunluğunu qiymətləndiririk. Bu zaman illərin təcrübəsinə əsaslanan tətbiq, dizayn və prinsiplər, eləcə də CIS Controls toplusunda göstərilən təhlükəsizlik tədbirləri əsas götürülür."],
  ["Auditlərimiz “CIS Critical Security Controls” standartına və illərin praktik təcrübəsinə əsaslanır.", "Auditi CIS Controls toplusunda göstərilən təhlükəsizlik tədbirləri və illərin praktik təcrübəsi əsasında aparırıq."],
  ["Risk reyestri və boşluq analizi", "Risklərin reyestri və tələblərə uyğunsuzluqların təhlili"],
  ["bəzilərinin həlli ətraflı araşdırma, yüksək analitika və ekspertiza tələb edir. Yüksək ixtisaslı mütəxəssislərimizin konsultasiya xidmətləri problemlərin qısa zamanda həllini təklif edir.", "bəzi problemlərin həlli dərin təhlil və ixtisaslaşmış mütəxəssislərin iştirakını tələb edir. Mütəxəssislərimiz problemin səbəblərini araşdırır və uyğun həll yolları təklif edirlər."],
  ["Statik tətbiq təhlükəsizliyi testi kodu işə salmadan, hazırlanma mərhələsində zəiflikləri tapır.", "SAST vasitəsilə proqramı işə salmadan onun mənbə kodunu təhlil etmək və zəiflikləri hazırlanma mərhələsində tapmaq mümkündür."],
  ["İşlək tətbiqlərin hücumçu baxışından sınağı", "İşlək tətbiqlərin hücumçunun baxış bucağından sınaqdan keçirilməsi"],
  ["Dinamik test işlək tətbiqi kənardan, hücumçu baxışından yoxlayır və konfiqurasiya, autentifikasiya və injection kimi zəiflikləri aşkarlayır.", "Dinamik sınaq işlək tətbiqi kənardan, hücumçunun baxış bucağından yoxlayır; sazlama və autentifikasiya ilə bağlı qüsurları, eləcə də inyeksiya tipli zəiflikləri üzə çıxara bilər."],
  ["Veb tətbiq firewall-u veb saytları", "Veb tətbiqlər üçün təhlükəsizlik divarı (WAF) veb-saytları"],
  ["Son nöqtələrdə hücumların aşkarlanması və dayandırılması", "Kompüter və serverlərdə hücumların aşkarlanması və dayandırılması"],
  ["Bütün qatlarda vahid aşkarlama və cavab", "Müxtəlif sistemlərdə hücumların aşkarlanması və cavab tədbirlərinin vahid platformadan idarə olunması"],
  ["Yeni nəsil firewall tətbiq səviyyəsində", "Yeni nəsil şəbəkə təhlükəsizlik divarı (NGFW) tətbiq səviyyəsində"],
  ["Sistem adı səviyyəsində təhdidlərin bloklanması", "DNS sorğuları zamanı zərərli domenlərə müraciətlərin bloklanması"],
  ["DNS təhlükəsizliyi zərərli domenlərə müraciətləri ad həlli mərhələsində bloklayır,", "DNS mühafizəsi sorğuların emalı zamanı zərərli domenlərə müraciətləri bloklayır,"],
  ["İmtiyazlı hesablara və idarəetmə girişinə nəzarət", "İmtiyazlı hesablara girişə və inzibatçı səlahiyyətlərindən istifadəyə nəzarət"],
  ["və parolları qoruyur, beləliklə ən kritik sistemlərə nəzarəti təmin edir.", "və parolları qoruyur. Beləliklə, mühüm sistemlərə girişə nəzarət güclənir."],
  ["DLP həssas məlumatların e-poçt, veb, USB və bulud kanalları ilə təşkilatdan kənara sızmasının qarşısını alır.", "DLP elektron poçt, veb-saytlar, USB yaddaş qurğuları və bulud xidmətləri vasitəsilə həssas məlumatların təşkilatdan kənara sızmasının qarşısını almağa kömək edir."],
  ["Logların mərkəzləşdirilmiş monitorinqi və təhlili", "Hadisə qeydlərinin (loqların) mərkəzləşdirilmiş monitorinqi və təhlili"],
  ["SIEM bütün sistemlərdən logları toplayır, korrelyasiya edir və təhlükəsizlik hadisələrini real vaxtda aşkarlayır.", "SIEM müxtəlif sistemlərin hadisə qeydlərini toplayır, hadisələr arasındakı əlaqələri təhlil edir və təhlükəsizlik insidentlərini real vaxtda aşkarlayır."],
  ["SOAR təkrarlanan təhlükəsizlik əməliyyatlarını playbook-lar vasitəsilə avtomatlaşdırır", "SOAR əvvəlcədən hazırlanmış ssenarilər üzrə təkrarlanan əməliyyatları avtomatlaşdırır"],
  ["hücumçu taktikalarını təqdim edərək müdafiəni proaktiv etməyə kömək edir.", "hücumçu taktikalarını təqdim edir. Kibertəhdidlər barədə məlumatların təhlili riskləri erkən müəyyən etməyə və qabaqlayıcı tədbirlər görməyə kömək edir."],
  ["Aktual təhdid kəşfiyyatı ilə proaktiv müdafiə", "Təhdid kəşfiyyatı ilə risklərin erkən müəyyən edilməsi"],
  ["rəsmi CVE: R&D tapıntıları", "aşkarladığımız zəifliklər üzrə CVE qeydi"],
  ["R&D komandamız Windows kernel drayverlərində doqquz zəiflik aşkarlayıb. Hər biri rəsmi CVE identifikatoru ilə qeydiyyata alınıb.", "R&D komandamız Windows əməliyyat sisteminin nüvəsi səviyyəsində işləyən drayverlərdə doqquz zəiflik aşkarlayıb. Hər birinə rəsmi CVE identifikatoru verilib."],
  ["Bəli. R&D komandamız Windows kernel drayverlərində üç yeni zəiflik aşkarlayıb və onlar rəsmi CVE identifikatorları ilə qeydiyyata alınıb: CVE-2026-19380, CVE-2026-19381 və CVE-2026-19382.", "Bəli. “Tədqiqat və inkişaf” bölməsində Windows nüvəsi səviyyəsində işləyən drayverlərdə aşkarladığımız zəifliklər üzrə doqquz CVE qeydi təqdim olunur. Onların ilk üçü (CVE-2026-19380, CVE-2026-19381 və CVE-2026-19382) 2026-cı ilin oktyabrında, digər altısı (CVE-2026-140076 – CVE-2026-140081) dekabrında dərc olunub."],
  ["R&D Mərkəzində kernel səviyyəsində tədqiqatlar və CVE tapıntıları.", "R&D Mərkəzində əməliyyat sisteminin nüvəsi səviyyəsində tədqiqatlar və CVE qeydləri ilə təsdiqlənən nəticələr."],
  ["Windows əməliyyat sistemində istifadə olunan üç fərqli kernel drayverində təhlükəsizlik boşluqları aşkar edilib.", "Windows əməliyyat sisteminin nüvəsi səviyyəsində işləyən üç fərqli drayverdə təhlükəsizlik zəiflikləri aşkar edilib."],
  ["kompüterin temperaturuna və fan sürətinə nəzarət", "kompüterin temperaturuna və ventilyatorun fırlanma sürətinə nəzarət"],
  ["üç fərqli proqram təminatının Windows kernel drayverlərinə aiddir", "üç fərqli proqram təminatının Windows əməliyyat sisteminin nüvəsi səviyyəsində işləyən drayverlərinə aiddir"],
  ["Aşkar edilmiş təhlükəsizlik boşluqları VPN", "Aşkar edilmiş təhlükəsizlik zəiflikləri VPN"],
  ["CVE-2026-19380 - Mullvad", "CVE-2026-19380 — Mullvad"],
  ["CVE-2026-19381- Kingston", "CVE-2026-19381 — Kingston"],
  ["CVE-2026-19382 - Almico", "CVE-2026-19382 — Almico"],
  ["proqram təminatının nüvə səviyyəsində işləyən komponentləri üzrə, o cümlədən Windows kernel səviyyəsində aktiv tədqiqatlar", "əməliyyat sisteminin nüvəsi səviyyəsində işləyən proqram komponentləri üzrə, o cümlədən Windows nüvəsi səviyyəsində aktiv tədqiqatlar"],
  ["Giriş-çıxış (I/O) portlarına icazəsiz oxuma və yazma əməliyyatları vasitəsilə", "Giriş-çıxış (I/O) portlarından icazəsiz məlumat oxuma və portlara icazəsiz məlumat yazma əməliyyatları vasitəsilə"],
  ["CYBERPOINT-dən kibertəhlükəsizlik sahəsində daha bir uğur: 3 yeni CVE!", "Cyberpoint komandasının aşkarladığı üç zəifliyin hər birinə CVE identifikatoru verilib"],
  ["Cyberpoint-dən kibertəhlükəsizlik sahəsində növbəti uğur: 6 yeni CVE!", "Cyberpoint komandasının aşkarladığı altı zəifliyin hər birinə CVE identifikatoru verilib"],
  ["Komandamız tərəfindən videokartların iş parametrlərinin idarə olunması, məhsuldarlığının optimallaşdırılması və monitorinqi üçün istifadə olunan EVGA Precision X1 proqram təminatının Windows əməliyyat sisteminin nüvə səviyyəsində işləyən drayverində (driver-x64.sys) altı fərqli təhlükəsizlik zəifliyi aşkar edilib.", "Komandamız EVGA Precision X1 proqramının Windows əməliyyat sisteminin nüvəsi səviyyəsində işləyən drayverində (driver-x64.sys) altı təhlükəsizlik zəifliyi aşkarlayıb. Proqram videokartların iş parametrlərini idarə etmək, məhsuldarlığını optimallaşdırmaq və izləmək üçün istifadə olunur."],
  ["fasiləsiz izləyir, mətni təmizləyir, tonu və mövzunu müəyyən edir və sizə", "fasiləsiz izləyir, reklamları və digər kənar elementləri ayırır, xəbərin mövzusunu və tonunu müəyyənləşdirir və sizə"],
  ["Xəbəri ilk kimin verdiyi və necə yayıldığı", "Xəbərin ilk mənbəyinin və yayılma ardıcıllığının müəyyənləşdirilməsi"],
  ["Videodan mətn və kampaniyaların aşkarlanması", "Videolardakı nitqin mətnə çevrilməsi və həştəq kampaniyalarının aşkarlanması"],
  ["Sistem fərqli mənbələri davamlı olaraq oxuyur.", "Sistem müxtəlif mənbələrdə yayımlanan məlumatları fasiləsiz emal edir."],
  ["Reklamlar, «abunə olun» çağırışları, sayt vidcetləri və emoji yığınları avtomatik silinir və geriyə yalnız xəbərin özü qalır.", "Mətn emal edilərkən reklamlar, «abunə olun» çağırışları, sayt vidcetləri və artıq emojilər avtomatik çıxarılır və yalnız xəbərin özü qalır."],
  ["Müxtəlif mənbələrdə çıxan eyni hekayəni tanıyıb bir yerdə birləşdirir.", "Müxtəlif mənbələrdə yayımlanan eyni xəbərin versiyalarını da müəyyən edir və qruplaşdırır."],
  ["heşteq", "həştəq"],
  ["ölkənin milli kibertəhlükəsizlik ekosisteminin gücləndirilməsinə", "Azərbaycanın kibertəhlükəsizlik ekosisteminin gücləndirilməsinə"],
  ["Korporativ şirkətlər üçün kibertəhlükəsizlik təlimləri tezliklə başlayır.", "Şirkətlərin əməkdaşları üçün kibertəhlükəsizlik təlimləri tezliklə başlayacaq."],
  ["Hər əməkdaşın inkişafını dəstəkləyir, təlimlər və komfortlu iş mühiti yaradırıq.", "Hər əməkdaşın inkişafını dəstəkləyir, əməkdaşlarımız üçün təlimlər təşkil edir və rahat iş mühiti yaradırıq."],
  ["Hazırda açıq vakansiya elan olunmayıb, lakin güclü mütəxəssisləri hər zaman gözləyirik. CV-nizi göndərin.", "Hazırda vakansiya elan etməmişik, lakin güclü mütəxəssisləri hər zaman gözləyirik. Gələcək iş imkanları üçün CV-nizi göndərə bilərsiniz."],
  ["“Karyera” səhifəsində qısa formu doldurun, CV-nizi (PDF və ya DOCX) əlavə edin və “Göndər” düyməsini sıxın.", "“Karyera” səhifəsindəki qısa formanı doldurun, CV-nizi PDF, DOC və ya DOCX formatında əlavə edin (faylın həcmi 5 MB-dan çox olmamalıdır) və “Göndər” düyməsini sıxın."],
  ["Hədəfləriniz və ya təhlükəsizlik narahatlıqlarınız barədə qısa yazın", "Hədəfləriniz və sizi narahat edən təhlükəsizlik məsələləri barədə qısa məlumat verin"],
  ["Məlumatlarımın sorğunu cavablandırmaq üçün emal olunmasına razıyam.", "Sorğunun cavablandırılması üçün fərdi məlumatlarımın işlənilməsinə razıyam."],
  ["topladığı şəxsi məlumatların necə emal olunduğunu izah edir.", "topladığı fərdi məlumatların işlənilməsi qaydasını izah edir."],
  ["## Hansı məlumatları toplayırıq\n", "## Hansı məlumatları toplayırıq?\n"],
  ["## Məlumatlardan necə istifadə edirik\n", "## Məlumatlardan necə istifadə edirik?\n"],
  ["- Saytdakı AI köməkçi ilə yazışmalarınız (suallar və cavablar). Bu söhbətlər xidmət keyfiyyətini artırmaq üçün saxlanılır", "- Saytdakı süni intellekt köməkçisi ilə yazışmalarınız (suallar və cavablar). Bu yazışmalar xidmətin keyfiyyətini artırmaq üçün saxlanılır"],
  ["bizə yalnız tanınmış mətn çatır.", "bizə yalnız nitqdən əldə olunan mətn ötürülür."],
  ["karyera müraciətləri və AI köməkçi söhbətləri isə", "karyera müraciətləri və süni intellekt köməkçisi ilə yazışmalar isə"],
  ["Məlumatlarınıza çıxış, onların düzəldilməsi və ya silinməsini tələb etmək üçün", "Fərdi məlumatlarınıza çıxış əldə etmək, onların düzəldilməsini və ya silinməsini tələb etmək üçün"],
  ["Bizə yazın və ya saytdakı AI köməkçidən soruşun.", "Bizə yazın və ya saytdakı süni intellekt köməkçisinə sual verin."],
  ["və ya saytdakı AI köməkçiyə müraciət edin.", "və ya saytdakı süni intellekt köməkçisinə müraciət edin."],
  ["AI köməkçini aç", "Süni intellekt köməkçisi ilə söhbətə başlayın"],
  ["Söhbət xidmət keyfiyyəti üçün saxlanılır. Məxfilik siyasəti", "Xidmətin keyfiyyətini artırmaq üçün yazışma saxlanılır. Məxfilik siyasəti"],
  ["Cyberpoint-in layihələri, tədbirləri və tədqiqatları haqqında son yeniliklər.", "Cyberpoint-in layihələri, tədbirləri və tədqiqatları barədə xəbərlər."],
  ["20-yə yaxın şirkətin nümayəndəsinin qatıldığı görüşdə Azərbaycanın", "Görüşdə 20-yə yaxın şirkət təmsil olunub. Tədbirdə Azərbaycanın"],
  ["21 sentyabr tarixində Saatlı rayonunda", "Sentyabrın 21-də Saatlı rayonunda"],
  ["“Cyberpoint” şirkətinin dəstəyi ilə “III Zirvə Toplantısı” keçirildi", "İT rəhbərlərinin III Zirvə Toplantısı “Cyberpoint” şirkətinin sponsorluğu ilə keçirilib"],
  ["Şirkətimizin sponsor olaraq dəstək verdiyi “Dövlət Qurumlarının İT rəhbərlərinin III Zirvə Toplantısı” 2 fevral tarixində baş tutdu.", "Şirkətimizin sponsorluğu ilə keçirilən “Dövlət Qurumlarının İT rəhbərlərinin III Zirvə Toplantısı” fevralın 2-də baş tutub."],
  ["73 dövlət qurumundan 100-dən artıq nümayəndə iştirak edirdi.", "73 dövlət qurumundan 100-dən çox nümayəndə iştirak edib."],
  ["qurumlararası kommunikasiyanın gücləndirilməsi idi.", "qurumlararası kommunikasiyanın gücləndirilməsi olub."],
  ["şirkətinin nümayəndə heyəti, \"Kibertəhlükəsizlik", "şirkətinin nümayəndə heyəti \"Kibertəhlükəsizlik"],
  ["Rumıniya Respublikasına işgüzar səfərə çıxmışdır. Bu səfər, Avropa", "Rumıniya Respublikasına işgüzar səfərə gedib. Bu səfər Avropa"],
  ["Səfərin ilk günündə, nümayəndə heyəti", "Səfərin ilk günündə nümayəndə heyəti"],
  ["rəhbəri və əməkdaşları ilə görüşüblər. Bu görüşdə, hər iki", "rəhbəri və əməkdaşları ilə görüşüb. Bu görüşdə hər iki"],
  ["Bundan əlavə, AKTA nümayəndə heyəti Rumıniyada", "Bundan əlavə, AKTA-nın nümayəndə heyətinin üzvləri Rumıniyada"],
  ["Bu səfərdə, \"Bitdefender\"", "Bu səfərdə \"Bitdefender\""],
  ["Elvin Balacanov, \"Bitdefender\"", "Elvin Balacanov \"Bitdefender\""],
  ["Görüş zamanı, hər iki tərəf", "Görüş zamanı hər iki tərəf"],
  ["\"Bitdefender\" şirkəti, sahibkarlıq", "\"Bitdefender\" şirkəti sahibkarlıq"],
  ["tədbirdə kiber sahədən olan, eləcə də bu sahəyə maraq göstərən tərəflər bir yerə toplanmışdı. Qeyd etməliyik ki, xidmət və məhsullarımıza maraq yüksək olduğu üçün kiberfestival şirkətimiz üçün çox produktiv keçdi.", "tədbir kibertəhlükəsizlik mütəxəssislərini və bu sahə ilə maraqlanan şəxsləri bir araya gətirib. Festival iştirakçıları şirkətimizin məhsul və xidmətlərinə böyük maraq göstəriblər."],
  ["Özbəkistanda Daşkənd şəhərində", "Özbəkistanın Daşkənd şəhərində"],
  ["3-4 oktyabrda baş tutan tədbirdə nümayəndələrimiz Aydın Qurbanlı və Mehman İsgəndərov şirkətimizi təmsil edib.", "Oktyabrın 3–4-də keçirilən tədbirdə şirkətimizi Aydın Qurbanlı və Mehman İsgəndərov təmsil ediblər."],
  ["“Cyberpoint”in təşkilatçılığı ilə AzTU tələbələri üçün 4 günlük “Açıq Qapı” günləri təşkil edildi", "“Cyberpoint” AzTU tələbələri üçün açıq qapı günləri keçirib"],
  ["Öyrədilən informasiyalar onlara həm şəxsi məlumatlarını qorumaqda, həm texniki infrastruktur və informasiya təhlükələrini daha yaxşı anlamaqda, həmçinin potensial təhlükələrdə peşəkar müdafiə mexanizmi təşkil etməkdə kömək edəcək.", "Təlimlər tələbələrə şəxsi məlumatlarını qorumaq, təhlükələri tanımaq və uyğun müdafiə tədbirləri seçmək üçün lazım olan bilikləri qazandırıb."],
  ["işitirakçılarının", "iştirakçılarının"],
  ["müvəfəqiyyətlə", "müvəffəqiyyətlə"],
  ["Daha sonra, araşdırmaçı", "Daha sonra araşdırmaçı"],
  ["tövsiyələri ehtiva edən təqdimatla çıxış edib.", "tövsiyələri ehtiva edən təqdimatla çıxış ediblər."],
  ["memomrandumunun", "memorandumunun"],
  ["lazımı şəraitin", "lazımi şəraitin"],
  ["Memorandumun məqsədi tərəflər arasında öz nizamnamələri çərçivəsində kibertəhlükəsizlik sahəsində milli, elmi-texniki və insan resursları potensialının gücləndirilməsi məqsədilə əlaqələrin və işgüzar münasibətlərin qurulmasının, birgə layihələrin həyata keçirilməsinin, səmərəli məlumat mübadiləsinin təşkil olunmasının təşviq edilməsidir.", "Memorandumun məqsədi kibertəhlükəsizlik sahəsində elmi-texniki və kadr potensialını gücləndirməkdir. Tərəflər öz nizamnamələri çərçivəsində işgüzar əlaqələr qurmağı, birgə layihələr həyata keçirməyi və məlumat mübadiləsi aparmağı planlaşdırırlar."],
  ["“Cyberpoint” MMC-nin direktoru Fuad Niftəliyev imzalayıb.", "“Cyberpoint” MMC-nin direktoru Fuad Niftəliyev imzalayıblar."],
  ["kibertəhlükəsizlik ekosisteminin gücləndirilməsi üçün ortaq məhsul və həllərin hazırlanmasını, müştərilərə birgə xidmət göstərməyi hədəfləyir.", "kibertəhlükəsizlik ekosistemini gücləndirmək üçün birgə məhsul və həllər hazırlamağı, eləcə də müştərilərə birlikdə xidmət göstərməyi planlaşdırır."],
  ["təminatçısı “Kron”la arasında", "təminatçısı “Kron” şirkəti arasında"],
  ["olan “Kron”, “Gartner” hesabatında", "olan “Kron” “Gartner” hesabatında"],
  ["dövlət qurumlarına və eləcə də özəl şirkətlərə", "dövlət qurumlarına və özəl şirkətlərə"],
  ["Dünyanın aparıcı kibertəhlükəsizlik vendorları ilə", "Dünyanın aparıcı kibertəhlükəsizlik şirkətləri ilə"],
  ["Mən Cyberpoint-in AI köməkçisiyəm.", "Mən Cyberpoint-in süni intellekt köməkçisiyəm."],
];

/** Whole-value replacements for short admin-editable texts (buttons, labels). */
export const AZ_EXACT: [string, string][] = [
  ["Konsultasiya al", "Məsləhət alın"],
  ["Qiymətləndir", "Qiymətləndirmə"],
  ["Qoru", "Mühafizə"],
  ["Aşkarla və cavab ver", "Aşkarlama və cavab tədbirləri"],
  ["7/24", "24/7"],
  ["Vizyon", "Gələcəyə baxış"],
  ["Niyə Cyberpoint", "Niyə bizimlə işləməlisiniz?"],
  ["9 CVE", "9 CVE qeydi"],
];

const EN_RU_EDITS: [string, string][] = [
  ["Yes. Our R&D team discovered three new vulnerabilities in Windows kernel drivers, registered with official CVE identifiers: CVE-2026-19380, CVE-2026-19381 and CVE-2026-19382.",
   "Yes. The Research and Development section lists nine CVE records for vulnerabilities we found in Windows kernel-mode drivers. The first three (CVE-2026-19380, CVE-2026-19381 and CVE-2026-19382) were published in October 2026 and the other six (CVE-2026-140076 to CVE-2026-140081) in December."],
  ["Да. Наша R&D-команда обнаружила три новые уязвимости в драйверах ядра Windows, зарегистрированные с официальными идентификаторами CVE-2026-19380, CVE-2026-19381 и CVE-2026-19382.",
   "Да. В разделе «Исследования и разработки» представлены девять записей CVE об уязвимостях, найденных нами в драйверах уровня ядра Windows. Первые три (CVE-2026-19380, CVE-2026-19381 и CVE-2026-19382) опубликованы в октябре 2026 года, остальные шесть (CVE-2026-140076 – CVE-2026-140081) — в декабре."],
];

const AZ_COLUMNS: [string, string[]][] = [
  ["services", ["title_az", "short_az", "body_az", "features_az"]],
  ["products", ["desc_az", "body_az"]],
  ["news", ["title_az", "body_az"]],
  ["own_products", ["tagline_az", "description_az", "features_az"]],
  ["cves", ["impact_az"]],
  ["faqs", ["question_az", "answer_az"]],
];

const NEW_CVE_LABEL = "aşkarladığımız zəifliklər üzrə CVE qeydi";

export function fixAz(text: string): string {
  let t = text;
  for (const [from, to] of AZ_EDITS) if (t.includes(from)) t = t.split(from).join(to);
  return t;
}

function fixValue(v: unknown): unknown {
  if (typeof v === "string") {
    const exact = AZ_EXACT.find(([from]) => from === v);
    return exact ? exact[1] : fixAz(v);
  }
  if (Array.isArray(v)) return v.map(fixValue);
  if (v && typeof v === "object") {
    const o = Object.fromEntries(Object.entries(v).map(([k, x]) => [k, fixValue(x)]));
    if (o.label === NEW_CVE_LABEL && o.value === "3") o.value = "9"; // the home counter now covers all nine CVE records
    return o;
  }
  return v;
}

function rewrite(db: DatabaseSync, table: string, cols: string[], fix: (s: string) => string) {
  const rows = db.prepare(`SELECT rowid AS rid, ${cols.join(", ")} FROM ${table}`).all() as Record<string, unknown>[];
  for (const r of rows) {
    const next = cols.map((c) => fix(String(r[c] ?? "")));
    if (next.every((v, i) => v === String(r[cols[i]] ?? ""))) continue;
    db.prepare(`UPDATE ${table} SET ${cols.map((c) => `${c} = ?`).join(", ")} WHERE rowid = ?`).run(...next, r.rid as number);
  }
}

export function applyAzEditsOnce(db: DatabaseSync) {
  if (db.prepare("SELECT 1 FROM settings WHERE key = 'az_language_edits_2026_12'").get()) return;
  db.exec("BEGIN");
  try {
    for (const [table, cols] of AZ_COLUMNS) rewrite(db, table, cols, fixAz);
    rewrite(db, "faqs", ["answer_en", "answer_ru"], (s) => EN_RU_EDITS.reduce((t, [from, to]) => (t === from ? to : t), s));

    let textsChanged = false;
    for (const r of db.prepare("SELECT rowid AS rid, value FROM texts WHERE locale = 'az'").all() as { rid: number; value: string }[]) {
      let parsed: unknown;
      try {
        parsed = JSON.parse(r.value);
      } catch {
        continue;
      }
      const next = JSON.stringify(fixValue(parsed));
      if (next !== JSON.stringify(parsed)) {
        db.prepare("UPDATE texts SET value = ? WHERE rowid = ?").run(next, r.rid);
        textsChanged = true;
      }
    }
    for (const loc of ["en", "ru"]) {
      for (const r of db.prepare("SELECT rowid AS rid, value FROM texts WHERE locale = ? AND path = 'home.stats'").all(loc) as { rid: number; value: string }[]) {
        const next = r.value.replace(/"value":"3"/, '"value":"9"');
        if (next !== r.value) {
          db.prepare("UPDATE texts SET value = ? WHERE rowid = ?").run(next, r.rid);
          textsChanged = true;
        }
      }
    }
    if (textsChanged) db.prepare("INSERT INTO settings (key, value) VALUES ('texts_rev', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value").run(String(Date.now()));
    db.prepare("UPDATE settings SET value = '24/7' WHERE key = 'hours' AND value = '7/24'").run();
    db.prepare("INSERT INTO settings (key, value) VALUES ('az_language_edits_2026_12', '1') ON CONFLICT(key) DO NOTHING").run();
    db.exec("COMMIT");
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
}

/** Follow-up (December 2026): the digital forensics service is presented as proactive and reactive cybersecurity research. */
const AZ_EDITS_2: [string, string][] = [
  ["Rəqəmsal kriminalistika (Digital Forensics) kiberinsidentlərin texniki araşdırılmasıdır.", "Proaktiv və reaktiv kibertəhlükəsizlik tədqiqatı (Digital Forensics) kibertəhdidlərin erkən aşkarlanması və qarşısının alınması, habelə kiberhücumların və kiberinsidentlərin araşdırılması məqsədilə onların mənbələri, yaranma və başvermə səbəbləri, istifadə olunan vasitə və üsullar, əhatə dairəsi və nəticələri barədə məlumatların müvafiq qaydada toplanması və təhlilidir."],
  ["Rəqəmsal kriminalistika və kiberinsidentlərin texniki araşdırılması", "Proaktiv və reaktiv kibertəhlükəsizlik tədqiqatı"],
  ["Bəli. Rəqəmsal kriminalistika xidmətimiz çərçivəsində", "Bəli. Proaktiv və reaktiv kibertəhlükəsizlik tədqiqatı xidmətimiz çərçivəsində"],
  ["kibertəhlükəsizlik şirkətidir. fasiləsiz işləyən Təhlükəsizlik Əməliyyatları Mərkəzi (SOC), nüfuzetmə sınaqları, mənbə kodunun təhlükəsizlik baxımından təhlili, rəqəmsal kriminalistika, audit,", "kibertəhlükəsizlik şirkətidir. Şirkət fasiləsiz işləyən Təhlükəsizlik Əməliyyatları Mərkəzi (SOC), nüfuzetmə sınaqları, mənbə kodunun təhlükəsizlik baxımından təhlili, proaktiv və reaktiv kibertəhlükəsizlik tədqiqatı, audit,"],
  ["nüfuzetmə sınaqları, rəqəmsal kriminalistika, audit və", "nüfuzetmə sınaqları, kibertəhlükəsizlik tədqiqatı, audit və"],
  ["nüfuzetmə sınağından rəqəmsal kriminalistikaya qədər", "nüfuzetmə sınağından kiberinsidentlərin araşdırılmasına qədər"],
];

export function applyAzEditsV2Once(db: DatabaseSync) {
  if (db.prepare("SELECT 1 FROM settings WHERE key = 'az_language_edits_2026_12_v2'").get()) return;
  const fix = (s: string) => AZ_EDITS_2.reduce((t, [from, to]) => (t.includes(from) ? t.split(from).join(to) : t), s);
  db.exec("BEGIN");
  try {
    for (const [table, cols] of AZ_COLUMNS) rewrite(db, table, cols, fix);
    db.prepare("INSERT INTO settings (key, value) VALUES ('az_language_edits_2026_12_v2', '1') ON CONFLICT(key) DO NOTHING").run();
    db.exec("COMMIT");
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
}

/** Follow-up (December 2026): the same rename in English and Russian, and the new short description in all languages. */
const FORENSICS_EDITS: [string, string][] = [
  [
    "Digital forensics is the investigation of cybersecurity incidents. We investigate attacks and security breaches in your organisation and establish the causes of data loss.",
    "Proactive and reactive cybersecurity investigation (Digital Forensics) is the proper collection and analysis of information on the sources of cyber threats, cyberattacks and cyber incidents, the reasons they arise and occur, the tools and techniques used, their scope and consequences, for the early detection and prevention of cyber threats and the investigation of cyberattacks and cyber incidents. Within this service we investigate attacks and security breaches in your organisation and establish the causes of data loss."
  ],
  [
    "Цифровая криминалистика (Digital Forensics) — расследование инцидентов кибербезопасности. Мы расследуем атаки и нарушения безопасности в вашей организации и выясняем причины утечек данных.",
    "Проактивное и реактивное исследование в сфере кибербезопасности (Digital Forensics) — сбор и анализ в установленном порядке сведений об источниках киберугроз, кибератак и киберинцидентов, причинах их возникновения и совершения, используемых средствах и методах, масштабах и последствиях в целях раннего выявления и предотвращения киберугроз, а также расследования кибератак и киберинцидентов. В рамках этой услуги мы расследуем атаки и нарушения безопасности в вашей организации и выясняем причины утечек данных."
  ],
  [
    "Yes. With our digital forensics service",
    "Yes. With our proactive and reactive cybersecurity investigation service"
  ],
  [
    "secure code review, digital forensics, audits",
    "secure code review, proactive and reactive cybersecurity investigation, audits"
  ],
  [
    "Да. В рамках цифровой криминалистики",
    "Да. В рамках проактивного и реактивного исследования в сфере кибербезопасности"
  ],
  [
    "анализ безопасности кода, цифровую криминалистику, аудит",
    "анализ безопасности кода, проактивное и реактивное исследование в сфере кибербезопасности, аудит"
  ],
  [
    "penetration testing, digital forensics, audit and",
    "penetration testing, cybersecurity investigation, audit and"
  ],
  [
    "тестирование на проникновение, цифровая криминалистика, аудит",
    "тестирование на проникновение, исследование в сфере кибербезопасности, аудит"
  ],
  [
    "from penetration testing to forensics.",
    "from penetration testing to incident investigation."
  ],
  [
    "от пентеста до криминалистики.",
    "от пентеста до расследования киберинцидентов."
  ]
];
const FORENSICS_EXACT: [string, string, string][] = [
  [
    "title_en",
    "Digital forensics",
    "Proactive and reactive cybersecurity investigation"
  ],
  [
    "title_ru",
    "Цифровая криминалистика",
    "Проактивное и реактивное исследование в сфере кибербезопасности"
  ],
  [
    "short_az",
    "Kiberhücumların və məlumat itkilərinin araşdırılması",
    "Kibertəhdidlərin erkən aşkarlanması və kiberinsidentlərin araşdırılması"
  ],
  [
    "short_en",
    "Investigating attacks and data breaches",
    "Early detection of cyber threats and investigation of cyber incidents"
  ],
  [
    "short_ru",
    "Расследование атак и утечек данных",
    "Раннее выявление киберугроз и расследование киберинцидентов"
  ]
];

export function applyForensicsRenameOnce(db: DatabaseSync) {
  if (db.prepare("SELECT 1 FROM settings WHERE key = 'forensics_rename_2026_12'").get()) return;
  const fix = (s: string) => FORENSICS_EDITS.reduce((t, [from, to]) => (t.includes(from) ? t.split(from).join(to) : t), s);
  const deep = (v: unknown): unknown =>
    typeof v === "string" ? fix(v) : Array.isArray(v) ? v.map(deep) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, deep(x)])) : v;
  db.exec("BEGIN");
  try {
    // Only values still equal to the old default are replaced, so admin edits are kept.
    for (const [col, from, to] of FORENSICS_EXACT) db.prepare(`UPDATE services SET ${col} = ? WHERE slug = 'digital-forensics' AND ${col} = ?`).run(to, from);
    rewrite(db, "services", ["body_en", "body_ru"], fix);
    rewrite(db, "faqs", ["answer_en", "answer_ru"], fix);
    let textsChanged = false;
    for (const r of db.prepare("SELECT rowid AS rid, value FROM texts WHERE locale IN ('en', 'ru')").all() as { rid: number; value: string }[]) {
      let parsed: unknown;
      try {
        parsed = JSON.parse(r.value);
      } catch {
        continue;
      }
      const next = JSON.stringify(deep(parsed));
      if (next !== JSON.stringify(parsed)) {
        db.prepare("UPDATE texts SET value = ? WHERE rowid = ?").run(next, r.rid);
        textsChanged = true;
      }
    }
    if (textsChanged) db.prepare("INSERT INTO settings (key, value) VALUES ('texts_rev', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value").run(String(Date.now()));
    db.prepare("INSERT INTO settings (key, value) VALUES ('forensics_rename_2026_12', '1') ON CONFLICT(key) DO NOTHING").run();
    db.exec("COMMIT");
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
}

/** December 2026: new About page introduction (admin overrides of the old default are updated too). */
const ABOUT_LEDE: [string, string, string][] = [
  [
    "az",
    "Cyberpoint dövlət qurumlarına və özəl şirkətlərə kritik infrastrukturun mühafizəsi üzrə xidmətlər göstərir.",
    "Cyberpoint 2022-ci ildə Azərbaycanda təsis edilmişdir. Cyberpoint dövlət qurumlarına və özəl təşkilatlara kritik infrastrukturun mühafizəsi üzrə xidmətlər göstərən aparıcı şirkətlərdən biridir."
  ],
  [
    "en",
    "Cyberpoint is a professional, certified provider of cybersecurity services to critical infrastructure in the private and public sector.",
    "Cyberpoint was founded in Azerbaijan in 2022. Cyberpoint is one of the leading companies providing critical infrastructure protection services to government bodies and private organisations."
  ],
  [
    "ru",
    "Cyberpoint — профессиональный сертифицированный поставщик услуг кибербезопасности для критической инфраструктуры частного и государственного сектора.",
    "Cyberpoint основана в Азербайджане в 2022 году. Cyberpoint — одна из ведущих компаний, оказывающих услуги по защите критической инфраструктуры государственным учреждениям и частным организациям."
  ]
];

/** Replaces whole text values (default texts the admin saved unchanged) in the texts table, once per flag. */
function replaceTextsOnce(db: DatabaseSync, flag: string, pairs: [string, string, string][]) {
  if (db.prepare("SELECT 1 FROM settings WHERE key = ?").get(flag)) return;
  db.exec("BEGIN");
  try {
    let changed = false;
    for (const [locale, from, to] of pairs) {
      const deep = (v: unknown): unknown =>
        v === from ? to : Array.isArray(v) ? v.map(deep) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, deep(x)])) : v;
      for (const r of db.prepare("SELECT rowid AS rid, value FROM texts WHERE locale = ?").all(locale) as { rid: number; value: string }[]) {
        let parsed: unknown;
        try {
          parsed = JSON.parse(r.value);
        } catch {
          continue;
        }
        const next = JSON.stringify(deep(parsed));
        if (next !== JSON.stringify(parsed)) {
          db.prepare("UPDATE texts SET value = ? WHERE rowid = ?").run(next, r.rid);
          changed = true;
        }
      }
    }
    if (changed) db.prepare("INSERT INTO settings (key, value) VALUES ('texts_rev', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value").run(String(Date.now()));
    db.prepare("INSERT INTO settings (key, value) VALUES (?, '1') ON CONFLICT(key) DO NOTHING").run(flag);
    db.exec("COMMIT");
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
}

export function applyAboutLedeOnce(db: DatabaseSync) {
  replaceTextsOnce(db, "about_lede_2026_12", ABOUT_LEDE);
}

/** December 2026: the vision reads "one of the global cybersecurity leaders ... quality standards" (older defaults and the interim wording). */
const VISION: [string, string, string][] = [
  [
    "az",
    "İnnovasiya, sübut olunmuş standartlar və etibarlı xidmət vasitəsilə qlobal kibertəhlükəsizlik lideri olmaq.",
    "İnnovasiya, keyfiyyət standartları və etibarlı xidmət vasitəsilə qlobal kibertəhlükəsizlik liderlərindən biri olmaq."
  ],
  [
    "en",
    "Become a global cybersecurity leader through innovation, proven standards and reliable service.",
    "Become one of the global cybersecurity leaders through innovation, quality standards and reliable service."
  ],
  [
    "ru",
    "Стать глобальным лидером в кибербезопасности благодаря инновациям, проверенным стандартам и надёжному сервису.",
    "Стать одним из глобальных лидеров в кибербезопасности благодаря инновациям, стандартам качества и надёжному сервису."
  ],
  [
    "az",
    "İnnovasiya, sübut olunmuş standartlar və etibarlı xidmət vasitəsilə qlobal kibertəhlükəsizlik liderlərindən biri olmaq.",
    "İnnovasiya, keyfiyyət standartları və etibarlı xidmət vasitəsilə qlobal kibertəhlükəsizlik liderlərindən biri olmaq."
  ],
  [
    "en",
    "Become one of the global cybersecurity leaders through innovation, proven standards and reliable service.",
    "Become one of the global cybersecurity leaders through innovation, quality standards and reliable service."
  ],
  [
    "ru",
    "Стать одним из глобальных лидеров в кибербезопасности благодаря инновациям, проверенным стандартам и надёжному сервису.",
    "Стать одним из глобальных лидеров в кибербезопасности благодаря инновациям, стандартам качества и надёжному сервису."
  ]
];

export function applyVisionOnce(db: DatabaseSync) {
  replaceTextsOnce(db, "vision_2026_12_v2", VISION);
}

/** December 2026: the hero SOC panel was replaced by the Origin animation; its saved texts are no longer used. */
export function removeSocPanelTextsOnce(db: DatabaseSync) {
  if (db.prepare("SELECT 1 FROM settings WHERE key = 'soc_panel_removed_2026_12'").get()) return;
  db.exec("BEGIN");
  try {
    const n = db.prepare("DELETE FROM texts WHERE path = 'soc' OR path LIKE 'soc.%'").run().changes;
    if (n) db.prepare("INSERT INTO settings (key, value) VALUES ('texts_rev', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value").run(String(Date.now()));
    db.prepare("INSERT INTO settings (key, value) VALUES ('soc_panel_removed_2026_12', '1') ON CONFLICT(key) DO NOTHING").run();
    db.exec("COMMIT");
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
}

/**
 * The AI assistant was renamed from Sibel to Aidan (December 2026): update any admin-saved texts once.
 */
export function renameAssistantOnce(db: DatabaseSync) {
  if (db.prepare("SELECT 1 FROM settings WHERE key = 'assistant_aidan_2026_12'").get()) return;
  db.exec("BEGIN");
  try {
    const n = db.prepare("UPDATE texts SET value = REPLACE(value, 'Sibel', 'Aidan') WHERE value LIKE '%Sibel%'").run().changes;
    if (n) db.prepare("INSERT INTO settings (key, value) VALUES ('texts_rev', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value").run(String(Date.now()));
    db.prepare("INSERT INTO settings (key, value) VALUES ('assistant_aidan_2026_12', '1') ON CONFLICT(key) DO NOTHING").run();
    db.exec("COMMIT");
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
}
