# KASSA — layihə qeydləri

**Ad: KASSA** (v0.17.0-dan daxili adlar da): `KASSA.exe`, məlumat `%APPDATA%\KASSA\data\kassa-data.json`,
ehtiyat faylları `kassa-...json`, ehtiyatda `app:"KASSA"`. Sahibi proqramı gələcəkdə başqalarına satmaq istəyir —
"emgraphic" sözü alıcıya görünməməlidir.

**Köhnə ad (EMGRAPHIC ERP) — v0.21.1-də təmizləndi:**
- Depoda `EMGRAPHIC ERP.exe` yoxdur, `files.txt`-də də yoxdur; `index.html`-də "EMGRAPHIC" sözü qalmayıb (yenile.ps1 "KASSA" yoxlayır).
- `yenile.ps1` **hər işə düşəndə** (versiya eyni olsa da): köhnə `EMGRAPHIC ERP.exe(.evvelki)`-ni silir, `ehtiyat\emgraphic-*.json` → `kassa-*.json`
  adlandırır, `KASSA.lnk` qısayollarını (qovluqda və iş masasında varsa) `KASSA.exe`-yə + `app\kassa.ico`-ya yönəldir.
- Başladıcıda hələ qalır (zərərsiz, satış paketində silinəcək): köhnə `%APPDATA%\EMGRAPHIC ERP` məlumatını köçürmə, `emgraphic-` ehtiyatlarını tanıma,
  köhnə adla açılanda KASSA.exe-ni açma. go.mod modul adı `emgraphic-erp/launcher`.
- **GitHub adı `signmasterezcad/kassa`** (istifadəçi adı dəyişdi; köhnə `emgraphic-erp` ünvanı GitHub tərəfindən yönləndirilir).
  `yenile.ps1` (v0.21.1-dən) `kassa` ünvanından yükləyir. İş qovluğu: `/home/user/kassa`.
  GitHub səhifəsindəki "About" təsviri və köhnə commit mesajlarında hələ "EMGRAPHIC" var (tarixçə dəyişdirilmir; satışdan əvvəl depo Private olmalıdır).
- Qısayol: `KASSA.exe` bir dəfə proqram qovluğunda və iş masasında `KASSA.lnk` yaradır/yönəldir (işarə: `%APPDATA%\KASSA\qisayol-kassa-ikon`).

Foto, çap və xırda promo işləri üçün kassa/anbar proqramı (Windows). Sahibi proqramçı deyil:
**həmişə Azərbaycan dilində, sadə və addım-addım yaz**, texniki termini izah et.

## Biznes məntiqi (əsas fikir)
- **Material** (anbarda: A4 80 qr, foto kağız 10x15, vizit kağızı…) ilə **satılan düymə/xidmət** ayrıdır.
- Hər düymənin **resepti** var: 1 ədəd satışda anbardan hansı materialdan neçə silinir
  (məs. 3x4 paket = 1 foto kağız 10x15; vizit 100 əd = 10 vərəq vizit kağızı).
- Eyni kağız fərqli düymələrdə fərqli qiymətə satılır (boş A4 0.05, A4 rəngli çap 1.00).
- **Qiymət pillələri**: say artdıqca 1 ədədin qiyməti dəyişir (1+, 11+, 51+…).
- **Zay** ayrıca qeyd olunur (səbəb, işçi). **Sayım fərqi** = qeydə alınmayan itki.
- **Qrup düyməsi** (`group:1`): basanda içində düymələr açılır, öz qiyməti/resepti yoxdur.
  İçindəki düymələrdə `parent: <qrup id>` olur. Yalnız bir səviyyə (qrupun içində qrup yoxdur).
- **ÇAP bölməsi** (id `cap`): 5 qrup — A4 Sadə (`g_a4`), A3 Sadə (`g_a3`), Sertifikat Kağızı (`g_sert`), Foto Kağızlar (`g_foto`),
  Sənəd Surəti (Kserokopiya) (`g_kser`; `S.mig.kserQrup`).
  - A4 Sadə (`S.mig.a4Sade`, hər biri 1 vərəq A4 80 qr): Sadə yazı ağ-qara 0.10 (`a4s_bw`; v0.62.0 `S.mig.a4bwPille`: 101+ 0.05 pilləsi ləğv — sahibi Endirimlə edir),
    30% rəngli çap 0.20 (`a4s_30`), 40% rəngli çap 0.30 (`a4s_40`),
    60% rəngli çap 0.40 (`a4s_60`), 100% rəngli çap 0.50 (`a4s_100`; `S.mig.a4Sade2`). "Qismən" sözü çıxarılıb (`S.mig.qismenYox`).
    İki tərəfli çap 0.15 (`a4s_2t`), Elan hazırlanması 0.50 (`a4s_elan`; `S.mig.a4Sade3`).
    İki tərəfli rəngli çap 0.25 (`a4s_2tr`; `S.mig.a4Sade4`).
    v0.75.0 `S.mig.a4Recipe`: sahibi "A4 Sadə 80 qram" aldı (20 paçka × 500, 110 ₼) — adında A4 və 80 olan material A4 Sadə düymələrinə + `ks_a4bw`, `ks_tel` reseptinə [mat,1] (iki tərəfli də 1 vərəq); material yoxdursa bayraq qoyulmur.
    v0.78.0: bundan əlavə **hər açılışda** `g_a4`-ün bütün düymələri (sonradan əlavə olunanlar da) + `ks_a4bw`, `ks_tel` yoxlanır — reseptində bu şöbənin A4 materialı yoxdursa [A4 80, 1] əlavə olunur.
    Sertifikat Kağızı-na sahibi özü "Sertifikat Kağızı 250 qram" (150 vərəq, 22 ₼) materialını "Olduğu kimi satıram" ilə qoşub.
  - Sənəd Surəti (`S.mig.kserIci`): A4 ağ-qara surət 0.20 / 51+ 0.15 (`ks_a4bw`, 1 vərəq A4), A3 ağ-qara surət 0.50 (`ks_a3bw`),
    A3 ağ-qara surət (2 üzlü) 1.00 (`ks_a3bw2`) — A3 materialı hələ yoxdur, resept boşdur;
    Telefondan sənəd surəti 0.30 (`ks_tel`, 1 vərəq A4; `S.mig.telQiymet`).
  - Sertifikat Kağızı (1.00) birbaşa satış düyməsidir (`S.mig.a3Sert`).
    v0.82.0 (`S.mig.sertPick`, sahibinin istəyi): `g_sert.pick="sertifikat"` — basanda `#ovSrc`-də (rejim `pickFor`, `data-pk`, klaviatura 1/2…) bu şöbənin adında
    "sertifikat" olan materialları soruşur (Sertifikat Kağızı 250 qram / 300 qram (qalın)); seçilən silinir. Ümumi qayda: düymədə `pick` (redaktorda `#e_pick`),
    `pickMats(it)`, sifariş sətri `{id,q,mat}` (`okey` … `#mat`), `lineRecipe(o)` / `lineCost(o)` (seçimdəki materiallar reseptdən çıxarılıb seçilən qoyulur, `pickQ||1`),
    satış sətrində `mat` + ad "… — material adı"; qaytarmada `ret.mat`. Material 1 dənədirsə soruşmur. **A3 Sadə** v0.61.0-dan qrupdur (`S.mig.a3Qrup`, `g_a3`):
    A3 sadə 0.50 (`a3s_bw`), A3 50% rəngli 0.70 (`a3s_50`), A3 100% rəngli 1.00 (`a3s_100`); köhnə resept birinciyə keçir.
  - Foto Kağızlar (`S.mig.fotoIci`, id `fk_1015`…): 10x15 0.40 (1 foto kağız 10x15), 13x18 0.80, 15x21 1, 20x25 3, 21x30 3,
    25x38 8, 30x40 12, 30x42 12, 30x45 15 (10x15-dən başqalarının materialı yoxdur).
    v0.66.0 (`S.mig.fotoA4`): + A4 120 qram 2 (`fk_a4_120`), A4 Sticker 3 (`fk_a4_stk`).
    v0.77.0 (`S.mig.polaroid`): 📸 Polaroid şəkil 0.50 (`fk_polaroid`, 10x15-dən sonra; 1 vərəq 10x15 = 1 polaroid). Resept hər açılışda yoxlanır: bu şöbənin
    10x15 materialı (fk_1015-in reseptindən və ya adında 10x15 olan) yoxdursa əlavə olunur — Mida və Hövsanın materialı ayrıdır, ikisi də reseptə düşür.
    v0.82.1: `fk_1015` də hər açılışda bu şöbənin 10x15 materialına qoşulur (reseptində öz materialı yoxdursa); tədarükçü (Samir Foto) seçiləndə silinmir.
    v0.85.0: ümumi qayda — `g_foto`-dakı hər ölçü düyməsi (adında NxM) bu şöbənin adında **eyni ölçü** olan materialına (çərçivə/plaket yox) 1 vərəq qoşulur.
    v0.81.0 (`S.mig.polPoli`, sahibinin istəyi): Polaroid **Poliqrafiya Xidmətləri**-nə köçdü (qrupsuz, `parent` yoxdur), resept qaydası eyni.
- **Poliqrafiya Xidmətləri** (id `poli`, ÇAP-ın yanında; `S.mig.poliBolme`): 4 qrup — Skan Etmə (`g_skan`), Spiral Cildləmə (`g_spiral`),
  Laminasiya A4 (`g_lamA4`), Laminasiya A3 (`g_lamA3`). İçi (`S.mig.poliIci`):
  - Skan Etmə: A4 skan 0.50 (`sk_a4`), A3 skan 0.50 (`sk_a3`). Spiral: 50/100/200/300 vərəqə qədər — 3/5/7/10 (`sp_50`…`sp_300`).
  - Laminasiya A4 (1.00, 1 Laminasiya A4 plyonka) və A3 (2.00, material yoxdur) qrup deyil, birbaşa satış düyməsidir (id-ləri `g_` ilə qalıb).
  - v0.95.0: adında "lamin" olan material **hər açılışda** Laminasiya düyməsinə 1 ədəd qoşulur (adda A3 → `g_lamA3`, başqa ölçü yoxdursa → `g_lamA4`), reseptdə bu şöbənin laminasiya materialı yoxdursa
    (sahibi plyonkanı Mal alışı yox, birbaşa Anbar → Alış(+) ilə yeni material kimi yazdı).
  - v1.3.0 (`S.mig.xidmet`, sahibinin istəyi): 💼 **Xidmət** `pq_xidmet` — material/çap yoxdur, yalnız əmək (məs. Excel cədvəli doldurub telefona göndərmək); `free:1` + `noteReq:1`,
    `noteLabel` "Hansı xidmət göstərildi?" — ad və qiymət satanda yazılır (Vitrin malı ilə eyni qayda); işçi faizi Poliqrafiya bölməsinin faizi ilə (5%).
  - v0.64.0 (`S.mig.vizitKonfet`): Vizit Kart 0.10 (`pq_vizit`) + 🍬 Konfet Kartı qrupu `g_konfet`: 0.50 / 0.40 / 0.80 (`kk_050`, `kk_040`, `kk_080`;
    adlar "Konfet Kartı 0.50"… — sahibi növlərini deməyib, dəqiqləşdirə bilər).
  - v0.87.0 (`S.mig.vizitPick`, sahibinin istəyi): Vizit Kart `pick="sertifikat"`, `pickQ=0.1` — satanda 250/300 qram soruşulur, 1 A4 vərəqə 10 vizit.
  - v0.79.0 (`S.mig.kelagayi`): birbaşa düymələr 🧣 Kəlağayı 10 ₼ / 15 ₼ (`pq_kel10`, `pq_kel15`), 🎗️ Əklil lenti 10 ₼ / 15 ₼ (`pq_ekl10`, `pq_ekl15`); material yoxdur.
  - v0.80.0 (`S.mig.koynekFleks`): 👕 Köynəyə tək ad (müştərinin köynəyi) 10 (`pq_kf10`), Köynəyə ad + nömrə 15 (`pq_kf15`).
    **Fleks** (sahibi 10 metr 7 ₼-dan aldı, qiyməti dəyişir — orta maya alışda özü hesablanır; rulon eni 50 sm, orta sifariş 50×50 sm):
    adında "fleks/flex" olan material hər açılışda Kəlağayı, Əklil lenti və bu iki köynək düyməsinin reseptinə **0.5 metr** (vahid m² isə 0.25) əlavə olunur.
    v0.83.0: **Əklil lenti parçası** (adında "eklil/əklil" + "lent"; metrlə, 1 m = 1 ₼) hər açılışda `pq_ekl10`-a **1 metr**, `pq_ekl15`-ə **1.5 metr** (fleksdən əlavə).
- **Sublim** bölməsini istifadəçi özü yaradıb (id təsadüfi, adla tapılır; `S.mig.sublimFincan`): Fincan Sadə (`fc_sade`), Fincan Termo (`fc_termo`),
  Fincan rəngli (`fc_reng`), Fincan toplu (`fc_toplu`). Qiymətlər (`S.mig.fincanQiymet`): Sadə 8 / 11+ 6, Termo 10, rəngli 10, toplu 13 (11+ pilləsi ləğv edilib; `S.mig.topluPille`).
  Açarlıq 8 (`sb_acar`), Köynək 15 / 6+ 12 (`sb_koynek`; `S.mig.acarKoynek`).
  Yaxa kartı — qrup (`g_yaxa`; `S.mig.yaxaQrup`), içindəki növləri istifadəçi yazacaq.
  Qruplar (`S.mig.sublimQruplar`, hamısı boş, istifadəçi zamanla yazacaq): Plaket (`g_plaket`), Suvenir (`g_suvenir`),
  Bayraq təkli/ikili/üçlü (`g_bayraq1/2/3`), Medal (`g_medal`), Alışqan (`g_alisqan`), Body (`g_body`).
  Plaket içi (v0.51.0, `S.mig.plaketIci`): Plaket 10x15 16 (`pk_1015`), 13x18 16 (`pk_1318`), 15x21 25 (`pk_1521`).
- Qiyməti 0 olan düymə "⚠ qiymət yoxdur" göstərir və satılmır.
- **Başlıq quruluşu** (v0.38.0, sahibinin seçimi): **📦 Anbar** (`#btnStock`, `mode="stock"`, `RT_STOCK`: Qalıq / Sayım `anbar`, Materiallar `mat`,
  ⚠ Az qalanlar `low`; icazə `stock`) — Hesabatdan "Anbar / Sayım", Ayarlardan "Materiallar" bura köçdü. **💳 Borclar** (`#btnCust`, pəncərə `#ovCDebt`):
  🏢 Bizə borclular (`debt`, custDebt) / 🚚 Bizim borclarımız (`sdebt`, suppDebt — `suppDebtHtml()`, Tədarükçü pəncərəsindəki Borclar tabı silindi) /
  Müəssisələr (admin); həmişə birinci tabla açılır; başlıqda iki nişan: `#custBadge` "bizə …", `#suppBadge` (qırmızı) "biz …". `data-s` düymələri
  `#ovCDebt` içində də işləyir. **📊 Hesabat** (adı "Hesabat / Anbar" idi) → yeni **💳 Borclar** tabı (`borc`, yalnız baxış, dövrlə: indiki borclar,
  dövrdə nisyə satış/alınan, nisyə alış/ödənən; mal alışı nisyəsi `purchDebt()` də sayılır).
- **Sol menyu** (v0.55.0, sahibinin istəyi): başlıqdakı düymələr `<nav class="side" id="sideNav">`-də — kompüterdə (>860px) solda sabit 200px zolaq
  (`body{padding-left:200px}`), hər düymə öz rəngi ilə (`--c`: Zay qırmızı, Anbar narıncı, Hesabat göy, Xərclər bənövşəyi, Borclar firuzəyi, Tədarükçü yaşıl,
  Ayarlar boz — aşağıda, `.sgap`); telefonda (≤860px) başlığın altında 2 sütunlu rəngli düymələr. Düymə içi: `.ic` + `.lb` (id-lər eyni qalıb).
  `.side .hbtn[hidden]{display:none}` vacibdir (display:flex hidden-i üstələyir).
  v0.60.0: menyunun boş yerində (`.sgap`) sahibinin göndərdiyi akvarel fotoaparat şəkli `app/kamera.png` (`.cam`; fonu Python ilə şəffaf edilib —
  damalı ağ/boz fon kənardan doldurulub, kənarlar yumşaq; files.txt və sw.js-də var; yalnız kompüterdə, ekran hündürlüyü ≤640px olanda gizli). v0.59.0-dakı SVG silindi.
- **✏️ Düzəliş** (v0.37.0): başlıqda yoxdur (`#btnEdit` gizli), **⚙️ Ayarlar**-ın yuxarısında "✏️ Düzəliş rejimini aç" (`data-act="goedit"`, `can("edit")`) —
  Ayarlar bağlanır, `setEdit(true)`; çıxış əvvəlki kimi "Hazır" (`editdone`).
- **Kəsim Plotter** və **Fiber Lazer** — v0.53.0-dan (`S.mig.plotLazPoli`, sahibinin istəyi) ayrıca bölmə deyil, **Poliqrafiya Xidmətləri**-nin içində qrup:
  `g_plotter` ✂️, `g_lazer` ⚡ (köhnə bölmələrdəki düymələr bu qruplara köçür, bölmələr silinir; köhnə id-lər `plotter`/`lazer` (`S.mig.plotterLazer`)). Lazerdə (v0.50.0, `S.mig.lazerM2`) `lz_m2` "Lazer işi" ⚡ — eyni qayda. Plotterdə (v0.49.0, `S.mig.plotterM2`)
  `pl_m2` "Plotter kəsimi" ✂️ — `area:1`, tədarükçüsüz (banner/vinil kimi m² + sərbəst qiymət, alış dəyəri yoxdur).
  v1.4.0 (`S.mig.lazerYazi`, sahibinin istəyi; `upgrade()`-in sonunda, `lz_m2` yaranandan sonra): `lz_m2` → **"Lazer yazı (müştərinin məhsulu)"** — `area` silindi, `free:1`+`noteReq:1`
  ("Nəyin üzərinə nə yazıldı?"), id eyni (köhnə satışlar qalır); + `lz_bizim` 🎁 "Lazer — bizim məhsul" (free+noteReq, nadir hallar). Sahibinin öz satdığı lazer məhsullarının
  ayrıca sabit qiymətli düymələrini (anbarla) sonra deyəcək.
- **🔍 Axtarış** (v0.13.0; v0.56.0-dan **tab yoxdur**, sahibinin istəyi): axtarış çubuğu `#searchbar` həmişə bölmə düymələrinin altında görünür.
  `cat` açılışda birinci bölmə (`refreshCats`: "search" → `S.cats[0]`); yazı varsa (`q.trim()`) qrupsuz rejimdə bütün bölmələrdən nəticə (`S_`),
  nəticədəki qrupa basanda qrup açılır (geri = "🔍 Axtarış", yazı qalır); yazmağa başlayanda `grp=null`; bölmə tabına basanda axtarış təmizlənir;
  hər yerdə hərf yazanda xana özü seçilir (düzəliş rejimi və pəncərə açıq olmasa).
  Bütün bölmə və qruplarda düymə adı + qrup + bölmə adına görə axtarır; ə/ş/ç/ğ/ı/ö/ü hərfsiz yazmaq olar; Enter birinci nəticəni əlavə edir.
  Düymələrdəki köhnə `fav` sahəsi artıq işlənmir.
- İndi bölmələr: ÇAP, Poliqrafiya Xidmətləri (içində Kəsim Plotter, Fiber Lazer qrupları), Sublim, Banner / Vinil, **Studiya** (v0.41.0, id `studiya`, `S.mig.studiya`;
  içində `st_sened` "Sənəd Şəkli" — qiyməti hələ 0, sahibi yazacaq; v0.42.0 `S.mig.studiya2`: sahibinin özü yaratdığı "Sənəd şəkili Kostyum montaj" → 🤵, "Digər" → 🖼️ + `free:1`).
  **💬 Qiyməti razılaşma ilə** (`free:1`, redaktorda `#e_free`): basanda `#ovM2` "free" rejimi — "Nə çəkildi" qeydi (`m2_note`, istəyə görə), Ədəd,
  1 ədədin qiyməti ⇄ cəmi. Sifariş sətri `{uid,id,q,cp,note}`; satış sətri ad "Digər — qeyd", `plain` (hesabatda düymənin adı ilə qruplaşır), `note`. Sahibi sıranı özü dəyişib (ekranda: ÇAP, Banner / Vinil, Sublim, Fiber Lazer, Kəsim Plotter, Poliqrafiya…).
  **Studiya paketləri** (v0.46.0, `S.mig.studiya3`): 3 qrup — 📸 Fotosessiya `g_sessiya` (`ss_1..4`: 1–4 dekor 20/30/35/45, kadr sayı adda),
  📔 Albomlu `g_albomlu` (`sa_1..4` 45/55/60/70, `sa_tek` Tək Albom free), 🎥 Videolu `g_videolu` (`sv_1..4` 40/50/65/70, `sv_tek` Tək Video free; "30 ₼-dən" adda).
  🖼️ Ədədlə şəkillər `g_ededle` (v0.47.0, `S.mig.studiya4`): 15x21 6, 21x30 8, 25x38 10, 30x40 12 (`se_1521`, `se_2130`, `se_2538`, `se_3040`).
  **🖼️ Çərçivə** (v0.45.0, id `cerceve`, ikon 🖼️, `S.mig.cerceve`): boş bölmə, düymələri sahibi özü əlavə edir (sonda, Studiyadan sonra).
  v0.48.0 `S.mig.cerceve2`: 📂 Standart çərçivələr `g_cer_std` (`cs_6_9`…: 6x9 2, 10x15 3, 13x18 4, 15x21 5, 21x30 6, 20x25 6, 25x30 10, 25x38 12,
  30x40 13, 30x42 13, 30x45 15; ad "Çərçivə 6x9") + ✨ Digər çərçivə `cer_diger` (free). Sahibinin planı: başqa növlər (taxta, dekorativ…) ayrıca qrup kimi.
  v0.99.0: adında "çərçivə" + ölçü olan material (laser/lazer yox) **hər açılışda** `g_cer_std`-dəki eyni ölçülü düyməyə 1 ədəd qoşulur (sahibinin vitrindəki köhnə çərçivələri —
  Mal alışı yox, Anbar → Materiallar-a qalıq + maya ilə yazılır, çünki pul bu gün ödənmir). Diqqət: `norm("Çərçivə")` = "cercive" (regex `cercive|cerceve`).
  v0.68.0 `S.mig.laserCer`: 🔆 Laser Çərçivələr qrupu `g_cer_laser` (CO2 lazerlə kəsilmiş; təklif: adda kod L01…, şəkilli düymə).
  İçi: v0.69.0 `S.mig.laserCanim` — ❤️ Canım 13x18 (`lc_canim_1318`, qiyməti hələ 0 — sahibi deməyib); v0.70.0 `S.mig.laserBurc` — ♈ Bürclü 10x15 (`lc_burc_1015`, qiyməti hələ 0).
  Bölmə düymələri (`.tabs`, v0.28.1) sığmayanda ikinci sıraya düşür — sürüşdürmə çubuğu olmamalıdır (sahibinin istəyi).
  v0.58.0: axtarış çubuğu bölmələrin **üstündə**; bölmələr sol menyu kimi rəngli (`TAB_COLORS`, sıraya görə), bərabər enli grid;
  `tabCols()` sütun sayını sıralar bərabər dolsun deyə seçir (simmetriya: 6 → 3+3) — sahibinin istəyi "simmetriyanı pozma".
- **🎨 İkon seçimi** (v0.43.0): `pickIcon(cur,title,cb)` → `#ovIcon` (`ICONS`: Foto/Studiya, Çap/Ofis, Reklam, Hədiyyə/Sublim, Texnika, Rəng/Digər;
  "özünüz yazın" `#ic_own` (Win + .), "İkonsuz"). Düymə redaktorunda `data-act="eicon"` (+ köhnə `#e_icon` xanası, maxlength 8);
  Ayarlar → Bölmələr: "İkon" sütunu (`cicon`, yeni bölmə üçün `ncicon`/`ncIcon`). Bölmədə `S.cats[].icon` (istəyə görə) — tabda adın qabağında (`catIcon()`).
- **Klaviatura ilə nağd ödəniş** (v0.14.0): sifarişdə məhsul varsa, Space və ya Enter 1.5 saniyə ərzində iki dəfə → nağd satış.
  Birinci basış "Ödənildi" düyməsini sarı edir. Pəncərə açıq, düzəliş rejimi və ya yazı xanasında işləmir.
  Axtarışda: hərf yaz → Enter (birinci nəticə əlavə olunur) → Enter Enter (ödə). Yazı dəyişməyibsə (`qAdded===q`),
  xanadakı Enter də ödəniş sayılır — fokus xanada qalsa belə məhsul ikinci dəfə əlavə olunmur.
- **🧾 Satış Tarixçəsi** (v0.15.0, "Cari sifariş" başlığının sağında): **tarix aralığı** (v0.35.0: `hFrom`/`hTo` "Tarixdən – Tarixədək", boş = həddsiz;
  Bu gün / Dünən / Bu həftə (bazar ertəsindən) / Bu ay / Keçən ay / Bütün günlər; tərs yazılsa özü dəyişir; bir neçə gündə "📅 Günlər üzrə" cədvəli,
  günə basanda o gün açılır), Nağd/Kart/Nisyə filtri,
  tarix gg.aa.iiii, saat ss:dd, cəmlər. Admin istənilən satışı silə bilər (təsdiqlə); silmədən əvvəl ehtiyat nüsxə,
  satışın `used` sahəsindəki material anbara qaytarılır (v0.15.0-dan əvvəlki satışlarda `used` yoxdur).
  **✏️ Ödənişi dəyiş** (v0.65.0): tarixçədə "✏️ Karta/Nağda dəyiş" (`data-h=payask` → `payok`, `changeSalePay`; icazə `delSale`), nağd ⇄ kart,
  satışda `payEdits=[{from,to,ts,by}]` qeydi tarixçədə görünür. Nisyə satışda düymə yoxdur (müştəri borcuna toxunur).
  **↩️ Qaytar / Əvəzlə** (v0.67.0, icazə `refund` — kassirə standart **bağlı**): tarixçədə `data-h=ret` → `#ovRet` (sətir üzrə qaytarılan say, `retAvail`,
  1-in qiyməti endirim nisbətində `retUnit`) → sifarişə mənfi sətir `{uid,id,q,cp:-u,ret:{sale,li,name,plain,cost1,scost1,m21,from,base}}` (`data-rx` ilə silinir).
  Yeni mal əlavə olunsa fərq ödənir; yalnız qaytarmada düymə "↩️ Pulu qaytar: X ₼" (cəmi mənfi; nağd/kart, nisyə olmaz).
  Satış sətri `q<0, sum<0, cost<0, ret:{sale,li}`; reseptdəki material anbara qayıdır (`used` mənfi); əsl satışda `returned={li:say}`.
  Qaytarması olan satış silinmir (əvvəl qaytarma satışı); qaytarma satışı silinəndə `returned` geri azalır. Nisyə satışda düymə yoxdur.
- **💸 Xərclər** (v0.18.0, başlıqda): 1-ci mərhələ hazırdır — **📦 Mal alışı** (`S.purchases`): təchizatçı, ödəniş nağd/kart/nisyə,
  bir qəbzdə bir neçə mal; "Say × 1 paçkada" = anbara düşən say; yeni mal yerindəcə yaradılır (vahid: ədəd/vərəq/…);
  "Olduğu kimi satıram" seçilən düymənin reseptinə [mal, 1] əlavə edir. Anbar artır, maya **orta qiymətlə** yenilənir:
  (köhnə qalıq × köhnə maya + alış məbləği) / (köhnə qalıq + alınan say). Alış silinəndə anbar və maya geri hesablanır.
  **📋 Alış tarixçəsi** (bu ay cəmləri), **💳 Borclar** (nisyə, təchizatçı üzrə, "Ödədim: nağd/kart"), başlıqda borc nişanı.
  Mal alışı mənfəətdən çıxılmır (anbardır); maya satışda reseptlə çıxılır.
  2-ci mərhələ (v0.19.0): **🧾 Digər xərclər** (`S.expenses`, növlər `S.expCats` — əlavə etmək olur), ay seçimi və növ üzrə cəmlər;
  **🔁 aylıq təkrarlanan** (`S.recurring`; xərcdə `rec` = şablon id; "bu ay ödənilib" monKey ilə yoxlanır).
  **Hesabat dövrü** (v0.36.0): "📆 Gün / Dövr" (əvvəl "Bu gün"), "Məhsul + mənfəət" və "Zay" tablarında `rFrom`/`rTo` "Tarixdən – Tarixədək"
  (`rrPreset`: Bu gün / Dünən / Bu həftə / Bu ay / Keçən ay / Bütün dövr; Hesabat açılanda bu gün). Bir neçə gündə "📅 Günlər üzrə" cədvəli (`data-rd`),
  kassa bloku yalnız bir gün seçiləndə (o günün `cashDay`; k_open/k_cnt o günə yazılır).
  **💰 Kassa** (Hesabat → Gün / Dövr, `cashDay()`): səhər kassada (`S.cash[gün].open`) + nağd satış − nağd alış − nağd ödənmiş borc − nağd xərc
  = kassada olmalıdır; "saydım" (`counted`) ilə fərq. "Xalis qazanc" adı "Satışdan qazanc" oldu (xərclər aylıq hesabatda çıxılacaq).
  3-cü mərhələ (v0.20.0): **📅 Aylıq** tab (Hesabat / Anbar; `monthStats()`, `renderMonthly()`): xalis = satış − satış sətirlərinin `cost`-u
  − zay `cost` − digər xərclər (mal alışı çıxılmır). Ay seçimi, əvvəlki ayla ▲/▼ % (xərclərdə azalma yaşıl), son 12 ayın SVG sütun
  qrafiki (Satış `--series-1`, Xalis `--series-2`, validator hər iki mövzuda keçib), 24 aylıq cədvəl, ayın xərc növləri və ən çox satılanlar.
- **📊 Hesabat — 8 tab** (v0.89.0, sahibinin istəyi "çox qarışıqdır"; köhnə Gün / Dövr, Aylıq, Mənfəət, Məhsul + mənfəət, Zay, Borclar tabları silindi, məlumatları paylandı):
  `RT_REP`: 💰 Kassadakı Pul `kassa` (kassa bloku bir gün — dövrdə `rTo`; `k_open/k_cnt` həmin günə yazılır; dövrdə "Günü seçin" siyahısı), 💵 Nağd `nagd` / 💳 Kart `kart` / 📝 Nisyə `nisye`
  (`payTab(p)`: `payPart` ilə cəm, günlər, kassirlər, nə satılıb (qarışıqsız), satışlar; nisyədə + borclar baxışı), 🗑️ Zay olan pul `zay` (₼), 🧾 Xərclər `xerc` (növlər, bir-bir, mal alışları, `srcSection`),
  📦 Anbarda qalan pul `anbarpul` (qalıq × maya, dövrsüz), 📈 Mənfəət `menfeet` (yalnız gəlir: satış − maya − zay − xərclər; günlər + cəmi; bir neçə ay olanda aylar + qrafik).
  İcazə: ilk 5 `reports`, son 3 `cost`. Açılanda `kassa`, bu gün. Tablar 4+4 (`#rtabs.g4`, telefonda 2 sütun). `renderMonthly/renderProfit` kodda qalır (işlənmir).
- **🚚 Tədarükçü satışı → avtomatik borc** (v0.92.0, sahibinin istəyi: Samir Foto-ya borc yığılır, sonra ödəyir): `finishSale` → `suppAutoDebt(sale)` — `from` sətirləri
  (qaytarma yox, `scost>0`) tədarükçü üzrə toplanır, `autoDebt(sp)` açıqdırsa `S.expenses`-ə `{pay:"nisyə",auto:1,sale,amount:Σscost,lines,note:"🧾 Satışdan: …"}`.
  `autoDebt`: `sp.autoDebt` (admin ⚙️ Tədarükçülər-də "📝 Satışda borca yaz", `data-sad`), təyin edilməyibsə yalnız `sp1` (Samir Foto) açıq. Satış silinəndə bağlı auto borc da silinir.
  Ödəmə köhnə qayda ilə (💳 Borclar → Bizim borclarımız). Hesabatda yeni tab **🚚 Bizim borclarımız** `suppdebt` (icazə `suppDebt`; Nisyə tabından tədarükçü hissəsi bura köçdü):
  indiki borc (+mal alışı nisyəsi), dövrdə yazılan / satışdan / ödənən, hərəkətlər. 9 tab → `#rtabs.g3` (3×3). Sahibinə: Samir Foto-dan alışı artıq əl ilə yazmasın (iki dəfə olar).
- **🚚 Tədarükçülər Ayarlarda** (v0.93.0, sahibinin istəyi): soldakı `#btnSupp` həmişə gizli; ⚙️ Ayarlar → 🚚 Tədarükçülər (`rtab="supp"`, `suppListHtml()`, yalnız admin;
  `data-s` işləyicisi bu tabda da işləyir, `renderSupp()` sonra `renderRep()`). `#ovSupp` (Alışı yaz / Aylıq hesabat) kodda qalır, menyudan açılmır (testlər `openSupp()` çağırır).
  Kassir alışı yalnız 💸 Xərclər-ə yazır. `autoMode(sp)`: `sp.auto` = "nisyə" | "nağd" | "" (select `data-sad`); standart sp1 Samir Foto və sp4 Samir Banner — nisyə, sp2 Vəfa Foto — nağd
  (nağd = `pay:"nağd"` auto xərc, kassa hesabından çıxılır). `S.mig.vefaFoto`: Şamil Vinetka (sp3) silindi; Vəfa-ya Samirin mal adları ilə qiymət 0 (`pv_<samir item id>`) —
  **sahibi qiymətləri yazmalıdır**; `g_foto` düymələrinə `it.src2=[{supp:"sp2",item}]`. Çox tədarükçü: `srcList(it)`, `srcFind(it,sid)`; `#ovSrc` 1 = Özümüz, 2… = tədarükçülər.
- **👛 Öz cibimdən** (v0.94.0, sahibinin dediyi: Samir Banner və Vəfa Foto uzaqdadır, malı yerindəcə öz cibindən ödəyib gətirir): `autoMode` "cib" → auto xərc `pay:"cib"`
  (mənfəətdən çıxılır, `cashDay` yalnız "nağd"-ı çıxdığı üçün kassaya toxunmur, borc deyil). Standart: sp1 nisyə, sp2/sp4 cib (`S.mig.cibPay` v0.93-ün auto qeydlərini də "cib" edir, ödəniş yoxdursa).
  Ayarlar select: Borca yaz / Öz cibimdən / Kassadan nağd / heç nə. v1.2.1: 💸 Xərclər → Mal alışı və Digər xərclər formalarında da ödəniş "👛 Öz cibimdən" (`pay:"cib"`, `payPill`) — kassaya toxunmur. Göstərmə: `pill`/`payTag` "👛 Öz cibimdən", Xərclər KPI 4 növ.
- **v0.96.0 (sahibinin 4 istəyi):** (1) ÇAP → 🧇 Vafli 2 ₼ `cap_vafli` (`S.mig.vafli`, material yoxdur — vaflini müştəri gətirir).
  (2) **☕ Çay pulu**: "Cari sifariş" başlığında `#btnTip` → `#ovTip` ("Müştəri verdi" `#tp_g`, artığı `ordTip`), `#tipRow` (✕ `data-tp=x`); satışda `sale.tip` (yalnız `total>0`) —
  satış/mənfəət sayılmır, `cashDay().tips` kassaya əlavə olunur ("+ ☕ Çay pulu"); Hesabat → Kassadakı Pul-da dövr üzrə ☕ bölməsi (kassirlər üzrə), `salePill` "☕ +x".
  (3) Laminasiya: `pickMats` çox sözlü (`"lamin !a3"` — hamısı olmalı, `!` olmamalı); `S.mig.lamPick`: `g_lamA4.pick="lamin !a3"`, `g_lamA3.pick="lamin a3"` — 2+ plyonka (məs. 80/125 mikron) olanda satanda soruşur.
  (4) Pəncərələr kənara basanda **bağlanmır** (`.ov` backdrop və `#ovIcon` işləyiciləri silindi) — yalnız Bağla/Ləğv və Esc.
- **v0.97.0 (sahibinin istəyi): satış ekranı düymələri icazə ilə** — yeni `PERMS`: `tip` ☕, `payCard` 💳, `paySplit` 💵+💳, `clearOrder` ✕ (KASSIR_DEFAULT-da açıq, `S.mig.payPerms` mövcud kassirlərə verdi).
  Əvvəldən: `disc` 🏷️ Endirim, `hist` 🧾 Tarixçə, `custSale` 📝 Nisyə. 💵 Nağd və Ödənildi həmişə var. `renderOrder` gizlədir (+ CSS `[hidden]{display:none!important}`, Kart yoxsa Nağd tam en), klik işləyiciləri də yoxlayır.
- **v0.98.0 (sahibinin istəyi):** (1) **Pəncərəni sürüşdürmək** — hər `.ov .mh` başlığından siçanla tutub (düymə/xana yox), `m._dx/_dy` + `transform`, ekrandan çıxmasın deyə sərhəd;
  böyüdülmüş (`.max`) sürüşmür, `applyMax` transform-u götürür/qaytarır; `body.dragging`. (2) "Çay pulu" → **🪙 Artıq ödəmə** (ekranda; daxili ad `tip`/`sale.tip`/`ordTip` qalır).
  Kassa tabındakı bölmə silindi → Hesabatda yeni tab **🪙 Artıq ödəmə** `artiq` (icazə `reports`, Nisyə-dən sonra): KPI, kassirlər üzrə (növbə), günlər, aylar, xidmət üzrə
  (bir satışda bir neçə xidmət — məbləğə görə bölünür), hamısı bir-bir. Admin 10 tab → `#rtabs.g5` (5+5).
- **🛍️ Vitrin** (v1.0.0, sahibinin istəyi: vitrində/anbarda çoxdan qalan, adı və alışı proqramda olmayan, qiyməti/görünüşü fərqli mallar): bölmə `vitrin` (sonda),
  düymə `vit_mal` "Vitrin malı" — `free:1` + `noteReq:1`, `noteLabel` "Nə satıldı?", `notePh` (`#ovM2` free rejimi bunları oxuyur; qeyd yazılmasa əlavə olunmur).
  Maya yoxdur → satış tam qazanc sayılır (pulu çoxdan, sistemdən əvvəl ödənib). Hesabatda "Vitrin malı" bir sətir (`plain`), satış sətri adında qeyd.
- **👥 İşçi faizi** (v1.1.0, sahibinin istəyi, Mida: 2 işçi maaş + faiz alır — fotosessiya 10%, çap və satış 5%): Hesabatda tab `faiz` — **yalnız admin** (`TAB_PERM` "_admin", heç bir kassirdə yoxdur).
  `S.comm={users:[id], rates:{catId:%}}` (şöbəyə görə ayrı; standart `studiya` 10, qalan bölmələr 5). Faiz = satış sətri `sum` × (`total/sub` endirim nisbəti) × bölmə faizi; qaytarma mənfi;
  `from` (Samir/Vəfa/Banner hazır alınan) sayılmır. Şöbənin ümumi faizi seçilmiş işçilərə **bərabər** bölünür (sahibinin seçimi). "Ödə" (`data-cp` = uid|nağd/cib/kart, `data-amt`) →
  `S.expenses` `{cat:"İşçi faizi", comm:{u,from,to}}` (dövr üzrə ödənilən çıxılır). Maaş əvvəlki kimi Xərclər-də "Maaş" (burada yalnız məbləği göstərilir — iki dəfə sayılmır).
  Ayarlar tabın içindədir (`data-cu` işçi, `data-cr` bölmə faizi). Admin 11 tab → `#rtabs.g4c` (4+4+3, ortada).
- **v1.5.0 Hesabat sadələşdi (sahibinin istəyi):** (1) bütün bölmələr (h4 + altındakı) `repCollapse()` ilə `<details class="rsec">` — bağlı gəlir, ▸ ilə açılır; KPI qutuları
  həmişə görünür; əl ilə açılan bölmə yadda qalır (`localStorage["kassa.repOpen"]`, açar `rtab:sıra`, yalnız summary klikində); Playwright-da (`navigator.webdriver`) hamısı açıq,
  `window.REP_FORCE_CLOSED` testdə bağlı saxlayır. (2) Dövr: yalnız **Bu gün / Dünən / 📅 Gün seç** (`#r_day`) / **Tarix aralığı** (`#r_from`–`#r_to`); həftə/ay/bütün dövr düymələri
  silindi (`rrPreset` qalır, testlər `rrSet(k)` çağırır). (3) Tab adları: `kassa` → **📊 Ümumi Satış** (başda ümumi satış + nağd/kart/nisyə KPI, sonra kassa), `menfeet` → **📈 Xalis Gəlir**.
- **v1.6.0 (sahibinin istəyi):** Hesabatda 💵 Nağd / 💳 Kart / 📝 Nisyə **tabları silindi** (admin 8 tab → `g4` 4+4; kassir reports ilə: Ümumi Satış, Artıq ödəmə, Zay).
  📊 Ümumi Satış-dakı Nağd/Kart/Nisyə KPI qutuları düymədir (`data-ks` = nağd|kart|borc, `kSub`, yenidən basanda bağlanır; Hesabat açılanda sıfırlanır) — altında `.ksub` çərçivədə
  `payTab(...)` (Nisyədə + "🏢 Bizə borclular"); `%%KSUB%%` yer tutucusu; `repCollapse(box,pre)` `.ksub` içində də (açar `kassa-<növ>:i`).
- **v1.7.0 (sahibinin istəyi): Hesabatda tab yoxdur** (`#rtabs` rep rejimində gizli, `rtab="kassa"` həmişə). Bir səhifə: dövr çubuğu → Ümumi satış + Nağd/Kart/Nisyə qutuları →
  `.kboxes` (4 sütun, son sıra ortada): Artıq ödəmə, Bizim borclarımız, Zay, Xərclər, Anbarda qalan pul, Xalis Gəlir, İşçi faizi — icazəyə görə (`repTabs()`/`TAB_PERM` hələ işləyir), qutuda əsas rəqəm.
  Qutuya basanda (`data-ks`=bölmə açarı, `kSub`) köhnə tab kodu `rt=kSub` ilə işləyir (`if(rt==="xerc")`…), nəticə `.ksub`-a qoyulur (`hk` + `%%KSUB%%`). `reports` icazəsi yoxdursa yalnız qutular.
  Testlər: `[data-ks=xerc]` ilə; "kassa"-ya qayıtmaq `kSub="";renderRep()`.
- **v1.8.0 (sahibinin istəyi: "aşağı sürüşdürməyim, bölmə açılan kimi tam səhifə olsun"):** qutuya basanda (`repGo(k)`, `data-ks`) Hesabat **tam səhifə** — yalnız o bölmə
  (`rt=kSub`), yuxarıda `.kback` "← Geri" (`data-ks=""`) + ad + dövr çubuğu (anbarpul-da yox); Esc əsas səhifəyə qaytarır (Hesabat bağlanmır); səhifə yuxarıdan açılır.
  Əsas səhifədə yalnız qutular (bir ekrana sığır): kassa hissəsi ayrıca qutu **💰 Kassadakı pul** `kassapul` (icazə `reports`; dəyər `cashDay(gün).should`). Admin 4+4+4.
  Testlər `repGo('xerc')` / `repGo('')` çağırır. `.ksub`, `%%KSUB%%` artıq yoxdur.
- **v1.8.1 (sahibinin şikayəti: "Kassa açılışı məcburidir" söndürülüb, amma kassirdə yenə açılış pəncərəsi çıxır):** səbəb — kassir kompüteri açılanda `kzAuto` köhnə yerli məlumatla
  (buluddan `S.kzReq=false` hələ gəlməmiş) işləyirdi. İndi: bulud qoşuludursa `kzAuto` ilk pull-u (`CL.pulled`, `cloudTick`-də) 20 san.-ə qədər gözləyir; pəncərə özü açılıbsa (`kzAutoShown`)
  və sonra `kzReq()` false olubsa, kassir heç nə yazmayıbsa `renderKzBtn` pəncərəni bağlayır. Ayar **şöbəyə görədir** — Mida-da ayrıca söndürülməlidir.
- **v1.8.2 (sahibinin istəyi):** Hesabat qutularında solğun yazılar oxunaqlı — `#rbody .kpi span` `--fg` 14px 600, alt yazı 13px opacity .8, qutuya çərçivə; dövr çubuğu yazıları da tünd.
- **v1.9.0 (sahibinin istəyi: "bütün funksiyaları kassir üçün qutu ilə aç/bağla"):** `PERMS` qruplara bölündü (`["#",başlıq]` → `.permh`). Yeni açarlar:
  `free` (free/area düymələri, `tapItem`), `kassa` (Kassa düyməsi; yoxdursa `kzLocked/kzAuto/kzWatch` işləmir), `upd` (`renderUpd`), `payEdit` (Karta/Nağda dəyiş — əvvəl `delSale`-də idi),
  Hesabat qutuları `rb_nagd/rb_kart/rb_nisye/rb_kassapul/rb_artiq/rb_zay/rb_xerc/rb_anbarpul/rb_menfeet` (`PK`, `TAB_PERM`; `reports` = yalnız Ümumi satış hero + başlıqdakı cəm; `cost` = maya sütunları;
  kassa pəncərəsində "olmalıdır" `rb_kassapul`), `repAny()`; Xərclər `expBuy/expOther/expDebt/expDel` (`EXP_PERM` tablar; `can("exp")` = üçündən biri; `canDelRec` `expDel` istəyir),
  Anbar `stock` + `stockMat` (Materiallar tabı, sayım cədvəlində maya/Alış(+) xanaları). Silindi: `supp`, `suppRep` (köhnə #ovSupp-da `expOther`/`rb_xerc`).
  Köçürmə `upgrade()`-də hər kassirə bir dəfə (`perms._v2`, bayraqsız — şöbələr ayrı): reports→6 rb_, cost→3 rb_, delSale→payEdit, exp→4 exp*, stock→stockMat, free/kassa/upd=1.
- **v1.10.0 (sahibinin istəyi: rənglər gözə girir → pastel, əvvəl nümunə göstərildi, sahibi BAŞLA dedi):** sol menyu (`.side .hbtn`), bölmələr (`#tabs .tab`) və məhsul düymələri (`.svc`, inline `--c:` — əvvəl `background:`)
  fonu `color-mix(--c, --pmix, --pbase)`, yazı `color-mix(--c, --ptmix, --ptext)` (`!important`, köhnə `color:#fff`-i üstələsin); dəyişənlər üç `:root` blokunda (qara: 30%/#1e2733/ağ 45%, ağ: 24%/#fff/qara 62%). Ödəniş düymələri dəyişmədi.
- **🔍 Audit 3 (v1.10.1, sahibinin istəyi "başdan ayağa audit")** — yoxlandı: sintaksis, təkrarlanan funksiya/const/id (yoxdur), TypeScript `--checkJs` (elan olunmamış ad yoxdur; qalan xəbərdarlıqlar tip səs-küyüdür),
  `$("id")` → HTML-də olmayan id yoxdur (dinamik `sl_n_0`, `t_p_0` istisna), `esc` (tək dırnaqlı atribut yoxdur, toast `textContent`), Playwright ilə admin + 14 təsadüfi icazə dəsti ilə bütün pəncərə/tab/qutu/düymə — xəta yoxdur; Go `vet`/`test` OK.
  Düzəldilən: (1) "Sifarişi ləğv et" `pay`/`ordCust`/`ordSplit`-i sıfırlamırdı → növbəti satış əvvəlki müştərinin nisyəsinə / Karta düşə bilirdi; (2) borcu ödənmiş nisyə mal alışını kassir silə bilirdi (kassa hesabı pozulurdu) → yalnız admin;
  (3) köhnə alışda `prevCost` yoxdursa silinəndə maya `undefined` → `??M.cost`; (4) Xərclər əməliyyatlarında icazə yoxlaması (psave/xsave/rpay/rdel/paydebt); (5) `finishSale` boş sifarişdə çıxır.
  Qeyd (dəyişdirilmədi, sahibi deyəndə): kassa açılışı yalnız **bu gün** sayılır — sahibi təsdiqlədi (23.11.2026): kassirlər 00:00-dan sonra işləmir, dəyişmək lazım deyil; 🪙 Artıq ödəmə həmişə nağd sayılır — sahibi təsdiqlədi (23.11.2026): kartla ödəyəndə artıq ödəmə olmur, dəyişmək lazım deyil.
- **v1.10.2 (sahibinin istəyi):** 🧾 Digər xərclər — yeni xərc növü əvvəl səhifənin ən aşağısında idi (xana görünmürdü); indi "Növ" siyahısının altında **＋ Yeni növ** (`data-x=xcatnew` → `catNew`, sətir `#x_newcat` + `xcat` ✓ Əlavə et / `xcatx` Ləğv, Enter işləyir); əlavə olunan növ seçilir. Aşağıda yalnız növlərin siyahısı qalıb. Sahibi sifarişlə alınan standart olmayan çərçivəni "Sifarişli çərçivə" xərci + ✨ Digər çərçivə (free) satışı ilə yazır (anbara düşmür).
- **v1.10.3 (sahibi səhvən növ adı kimi "50x70 Sadə Yastı Qara" yazdı):** Növ siyahısının altında (yalnız admin) **✏️ Adını dəyiş** (`xcatren` → `catNew="ren"`, köhnə xərclərin və aylıq təkrarlananların `cat`-ı da dəyişir) və **🗑 Sil** (`xcatdel`, iki klik `catDelAsk`; xərc yazılmış növ silinmir). `CAT_LOCK` = Digər, Maaş, İşçi faizi (proqram adla tanıyır) — dəyişmək/silmək olmaz.
- **v1.10.4 (sahibinin istəyi):** 🧾 Digər xərclər-də "Xərclər bir-bir" cədvəli və "Xərc növləri" `<details class="rsec" data-eo=xlist|xcats>` — bağlı gəlir, ▸ ilə açılır; açıq qalan `localStorage["kassa.expOpen"]`-da (`expOpenAttr`, `toggle` dinləyicisi); Playwright-da açıq (`REP_FORCE_CLOSED` ilə bağlı). Ay seçimi və KPI-lar görünür qalır.
- **v1.10.5 (sahibinin şikayəti: Növ siyahısında seçim "Maaş"a qayıdır):** v1.10.3-də `x_cat` change → `renderExp()` bütün formu (select də daxil) yenidən çəkirdi — Windows WebView-da açıq siyahıda seçim itirdi, klaviaturada fokus gedirdi. İndi change yalnız `ed.cat` yazır və `#x_catlinks`-i (`catLinks()`) yeniləyir; select dəyişdirilmir. **Qayda: select-in öz change-ində onu əvəz edən render etmə.**
- **v1.10.6 (sahibinin videosu: "50x70 Çərçivə…" seçilir, 🗑 Sil basanda siyahı "Maaş"a qayıdır, "Bəli, sil?" çıxır):** səbəb — növ adında artıq boşluq (iki boşluq/sonda boşluq); `value`-suz `<option>`-un dəyəri brauzerdə boşluqları sıxır, `ed.cat` ilə uyğun gəlmir → `selected` heç birinə düşmür. Düzəliş: `x_cat` option-larda `value="${esc(c)}"`; yeni/dəyişən ad `replace(/\s+/g," ").trim()`; `S.mig.expCatWs` — `expCats`, `expenses[].cat`, `recurring[].cat` bir dəfə təmizlənir. **Qayda: istifadəçi mətnli `<option>`-lara həmişə `value` yaz.**
- **v1.11.0 (sahibinin istəyi: "xərcləri cibimdən yox, alverdən edim; ay sonu görüm 5000 alverdən hara pul vermişəm"):** "👛 Öz cibimdən" ləğv edildi → **🏪 Ümumi alverdən** (`pay:"alver"`; satışdan yığılıb sahibə verilmiş pul — `cashDay` yalnız "nağd"-ı çıxdığı üçün kassaya toxunmur).
  `S.mig.cibToAlver`: expenses/purchases/recurring `pay` və suppliers `auto` "cib" → "alver" (`S.mig.cibPay` köhnə köçürmə qalır, sonra bu işləyir). Mal alışı və Digər xərclərdə birinci düymə, **admin üçün standart** (`newEd/newPd`: admin "alver", kassir "nağd").
  Borc ödəmələrinə "🏪 Alverdən" (`paydebt`, `rpay`, `dpay` `data-by="alver"`), İşçi faizi "🏪 Alverdən" (`data-cp=uid|alver`), tədarükçü avtomatik yazma "🏪 Ümumi alverdən ödəyirəm".
  Hesabatda yeni qutu **🏪 Alver və xərclər** `alver` (icazə `rb_alver`; köhnə kassirə `cost` varsa bir dəfə, `perms._alv`): `ALV()` — alver = nağd + kart satış (`payPart`) + borclulardan alınan + artıq ödəmə;
  xərclənib = nağd/kart/alver ilə ödənən xərclər + mal alışı (nisyə alış ödənən gün, `paidTs/paidBy`) + tədarükçü borc ödənişi; qalıb = fərq. Təfərrüat: nədən yığılıb, hara verilib (növ üzrə, % alverin), necə ödənilib, hamısı bir-bir.
  Bu **pul hərəkətidir** (mal alışı da çıxılır); xalis qazanc yenə 📈 Xalis Gəlir-dədir. Admin: kassapul + 8 qutu = 9 → `.kboxes.k3` (3+3+3, sayı 3-ə bölünüb 4-ə bölünmürsə).
- **v1.11.1 (sahibi Vəfa Foto qiymətlərini göndərdi):** `S.mig.vefaQiymet` (sp2 tapılmasa bayraq qoyulmur) — 10x15 0.40, 13x18 0.50, 15x21 0.60, 20x25 2, 21x30 2, 25x38 3, 30x40 4, 30x42 4.5, 30x45 5
  (ölçü adla tapılır; yoxdursa `pv_<ölçü>` "Foto NxM" əlavə olunur və `g_foto`-dakı eyni ölçülü düyməyə `src2`). v1.11.2 `S.mig.vefa2530`: 25x30 — 3 ₼. v1.11.3 `S.mig.foto2530`: Foto Kağızlar-a **25x30 — 6 ₼** (`fk_2530`, 21x30-dan sonra; src Samir pi6 4 ₼, src2 Vəfa 3 ₼).
  Qeyd: sahibi istəmədi — Xərclərdə Nağd/Kart düymələri qalır (nə adminə, nə kassirə dəyişiklik).
- **v1.12.0 (sahibinin istəyi, Mida kassirləri faiz alır):** başlıqda `#today`-də yaşıl nişan **"👥 % Faizim · <Ay>: X ₼"** (`myCommMonth()`, `.myfz`) — bu ayın 1-indən indiyədək öz payı, hər satışda artır.
  Hesab Hesabat → İşçi faizi ilə eyni (sətir sum × endirim nisbəti × bölmə faizi, `from` yox, qaytarma azaldır, `S.comm.users` arasında bərabər; ödənilən çıxılmır).
  Görünür: kassir `S.comm.users`-dədirsə **və** icazə `myComm` (🛒 Satış ekranı qrupunda; KASSIR_DEFAULT-da yox — admin özü açır). `#today` indi `reports || myCommMonth()` ilə görünür; "Bu gün: … satış" hissəsi yalnız `reports`.
- **v1.13.0 (sahibinin istəyi):** Poliqrafiya Xidmətləri-nə (qrupsuz) **📄 Sadə CV 3 ₼** `pq_cv_sade` və **✨ Müasir CV 5 ₼** `pq_cv_muasir` (`S.mig.cvDuyme`); hər biri **1 vərəq A4 80 qram** —
  v0.78.0-ın hər açılış A4 blokuna əlavə olundu (hər şöbənin öz A4 80 materialı). Çox vərəqli CV üçün sahibi sayı artırır (və ya reseptdə dəyişir).
- **v1.14.0 (sahibinin istəyi; anbardakı malın adı "A3 Sadə"):** hər açılışda adında "A3" olan kağız (lamin/stick/foto/plyon yox) `g_a3`-ün bütün düymələrinə + `ks_a3bw`, `ks_a3bw2` reseptinə **1 vərəq**
  (reseptdə bu şöbənin A3 kağızı yoxdursa; A4 qaydası kimi, şöbəyə görə). Əvvəl A3 düymələrinin resepti boş idi — anbardan silmirdi.
- **v1.14.1 (sahibinin şəkli: 2 qutu ekran boyu uzanırdı, boşluq çox):** Hesabatın üst sırası (Ümumi satış + Nağd/Kart/Nisyə) `grid 1fr` əvəzinə `.kpis.kboxes.ktop` — hər qutu 25% (telefonda 50%), ortada; az qutu olanda uzanmır.
- **v1.15.0 (sahibinin istəyi, əvvəl nümunə şəkli göstərildi, adlar razılaşdırıldı, BAŞLA dedi):** sol menyuda fotoaparatın yerində **yalnız admin** üçün göstərici çarx `#wheel` (button, `renderWheel()` — `renderHeader`-dən; kassir/telefon/REMOTE-da `#camImg` qalır).
  Bu ayın 1-indən (`wheelStats()`): yuxarı sol 🟧 **Satış** (sales.total), yuxarı sağ 🟩 **Xərclər** (satış sətirlərinin `cost` + zay `cost` + `S.expenses`), ortada 🟪 **Xalis mənfəət** = Satış − Xərclər
  (📈 Xalis Gəlir qutusu ilə eyni; mənfidə qırmızı), aşağı sol 🟨 **Kassa** (`cashDay(bu gün).should`), aşağı sağ 🟦 **Anbar** (qalıq × maya). `wFmt`: ≥1000 tam + boşluq, yoxsa 2 rəqəm.
  Basanda Hesabat ayın 1-i – bu gün aralığı ilə açılır. Ekran hündürlüyü ≤640px-də gizli (fotoaparat kimi). "Gəlir" yox "Xalis mənfəət" — sahibinə izah olundu (gəlir = satış).
- **v1.15.1 (sahibinin şəkli: çarx Borclar nişanının və bulud düyməsinin üstünə düşürdü):** çarx görünəndə `#sideNav.wheelOn` — kompüterdə düymələr yığcam (padding 7px, 14px, gap 5px, nişan sətirdə sağda/aşağıda),
  `.sgap` `overflow:hidden`, çarxın hündürlüyü `min(184px, 100vh − 480px)` — heç vaxt başqa düymənin üstünə düşmür.
- **v1.16.0 (sahibinin istəyi):** Sublim → 🧲 **Maqnit** qrupu `g_maqnit` (`S.mig.maqnit`), içində **Maqnit Sublim 75x75 — 3 ₼** `mq_7575`. Anbardakı maqnit malı (adında maqnit/magnit, "75" olan üstün)
  hər açılışda qrupun bütün düymələrinə 1 ədəd qoşulur (şöbəyə görə). Başqa ölçülər sonra bu qrupa əlavə oluna bilər — qayda onlara da işləyir.
- **v1.16.1 (sahibinin istəyi):** Maqnit qrupunda 4 düymə (`S.mig.maqnit4`): **Ürək 95x100 3 ₼** `mq_urek`, **Yumru 75x75 2.50** `mq_yumru`, **Kvadrat 75x75 2.50** (`mq_7575`, köhnə "Maqnit Sublim 75x75" — ad/qiymət dəyişdi),
  **Düzbucaq 55x90 3** `mq_duz`. v1.16.0-ın ümumi maqnit qaydası əvəzləndi: hər açılışda hər düymə adında "maqnit" + **öz formasının sözü** (ürək / yumru / kvadrat / düzbucaq) olan mala 1 ədəd qoşulur,
  başqa formanın maqnit malı reseptdən çıxarılır. Sahibinin anbarındakı "Maqnit Sublim Urek" → Ürək düyməsinə.
- **v1.16.2 (sahibinin istəyi):** + **Maqnit Sublim Ürək 75x75 — 2.50 ₼** `mq_urek75` (`S.mig.maqnitUrek75`). Qoşma qaydası indi **forma + ölçü** ilə (`SH`: mq_urek 95x100, mq_urek75/mq_yumru/mq_7575 75x75, mq_duz 55x90):
  adında maqnit + forma + eyni ölçü olan mal (ölçüsüz ad da olar); başqa ölçü/forma reseptdən çıxır. Sahibinin anbarında 5 mal da ölçü ilə yazılıb.
  Sual: ayarlarda qrupun içinə düymə — düymə redaktorunda **"Hansı qrupda"** seçimi (`#e_parent`) və ya düzəliş rejimində qrupu açıb **＋ Yeni düymə** (`qnew`) — artıq var idi, sahibinə izah olundu.
- **v1.17.0 (sahibinin istəyi: Hövsandan Midaya 2 ədəd mal aparır, zay sayılmasın):** **🔁 Şöbələrarası göndərmə.** `S.transfers` — **ortaq** KEYED siyahı (`isSharedUnit` "transfers~", bütün şöbələrə yazılır):
  `{id,ts,from,to,mat,name,unit,q,cost,by,done?}`. Göndərmə: 📦 Anbar → Qalıq/Sayım → **🔁 Göndər** (`xfCan()`: admin + bulud + 2+ şöbə; `data-xf` → sətir `xf_q`, `xf_to`, `data-xfgo` → `sendTransfer`) —
  bu şöbənin qalığı azalır, **zay yazılmır**. Alan şöbədə satış ekranında `#xfBar` (bölmələrin altında, hamıya) **"✓ Qəbul et"** (`data-xfok` → `acceptTransfer`): eyni adlı mal (norm) tapılır və ya yaranır,
  qalıq artır, maya orta qiymətlə, `t.done={ts,by}`. Qəbul **əl ilədir** — iki kompüter eyni anda avtomatik əlavə edib ikiqat saymasın deyə. Anbarın altında "🔁 Şöbələrarası göndərmələr" tarixçəsi (`xfHist`).
  Sınaq: `tests/cloud.js` 9-cu hissə (Hövsan → Mida, real bulud sınağı).
- **v1.17.1 (sahibinin sualı + razılığı):** 📋 Alış tarixçəsi KPI-larına **🏪 Alverdən** (pay "alver") əlavə olundu — əvvəl Nağd+Kart+Nisyə cəmi "Bu ay alış"a bərabər deyildi.
  `S.mig.unitFix`: vahidi "paçka" olan A3 (→ vərəq) və laminasiya (→ ədəd) malları + onların alış sətirləri (sahibi 500 / 100 ədədi səhvən "paçka" seçib yazmışdı; say dəyişmir).
- **v1.17.2 (sahibinin istəyi, yalnız göstərmə):** 📋 Alış tarixçəsində 💵 Nağd və 💳 Kart qutuları silindi (qalır: Bu ay alış, 🏪 Alverdən, 📝 Nisyə); ayda nağd/kart alış varsa bir kiçik "Nağd / Kart — köhnə qeydlər" qutusu çıxır ki cəm tutsun. Formalarda Nağd/Kart qalır.
- **v1.17.3 (sahibinin istəyi):** 📋 Alış tarixçəsi **günlərə bölündü** — hər gün `<details class="rsec" data-eo="pd:<gün>">` (bağlı gəlir; başlıqda tarix, alış sayı, günün cəmi; açılanı `kassa.expOpen` yadda saxlayır;
  silmə təsdiqi gözləyən alışın günü açıq). Cədvəldə "Saat" sütunu.
- **v1.18.0 (sahibinin istəyi: göndərilən malın pulu qəbul edən şöbənin xərcinə düşsün, ikiqat sayılmasın):** şöbələrarası göndərmədə iki alış qeydi `pay:"xfer"`, `xfer:<transfer id>`:
  göndərəndə **göndərən** şöbədə `total = −q×maya`, sətir `qty:−q` ("🔁 X şöbəsinə göndərildi"); qəbulda **alan** şöbədə `+q×maya` ("🔁 X şöbəsindən gəldi"). Anbara təsiri yoxdur (qalıq transfer kodu ilə dəyişir),
  **silinmir** (`pdel` bloku + Sil düyməsi yoxdur — səhvdə malı geri göndərmək). `cashDay` toxunmur (yalnız nağd); `ALV()` "xfer"-i xərc sayır ("🔁 Başqa şöbədən gələn / göndərilən mal" sətri);
  `payPill`/`pill`/`pp` "🔁 Şöbələrarası"; Alış tarixçəsində ayda varsa "🔁 Şöbələrarası" qutusu. Köhnə (v1.17.x) göndərmələrə tətbiq olunmur.
- **v1.19.0 (sahibinin istəyi; cihaz SUNLUX RW10 — klaviatura kimi yazır + Enter): 📷 barkodla mal qəbulu** (yalnız alış, satışda yox). Materialda `bar` (barkod) və `barQ` (1 oxutmada anbara neçə — paçka 100 vərəq → 100);
  📦 Anbar → Materiallar cədvəlində "📷 Barkod" / "1 barkodda" sütunları (`m_b_`, `m_bq_`; eyni barkod iki malda olanda xəbərdarlıq). 💸 Xərclər → Mal alışı: `#p_bar` xanası + **qlobal tutma**
  (Mal alışı açıqdırsa, ≥6 simvol orta <45 ms aralıqla + Enter → barkod; yazıldığı xananın əvvəlki dəyəri geri qaytarılır). `onBarcode(code)`: tanınırsa `barAddLine` (eyni mal sətri varsa say +1, yoxsa yeni sətir `perPack=barQ`);
  tanınmırsa `barAsk` qutusu (`.barask`): mövcud mala qoş (`barlink`, yalnız barkodsuz mallar) / ＋ yeni mal (`barnew`, vahid) / Ləğv. Barkod mal üstündədir → şöbəyə görə ayrı (hər şöbədə bir dəfə qoşulur).
- **v1.19.1 (sahibinin istəyi: "Satış Tarixçəsində tarix hissəsi Hesabatdakı kimi olsun"):** `#ovHist` dövr çubuğu `.frow.rrange` — **Bu gün / Dünən / 📅 Gün seç** (`#hDay`) / **Tarix aralığı:** Tarixdən–Tarixədək;
  Ödəniş süzgəci ayrıca sətirdə. Bu həftə / Bu ay / Keçən ay / Bütün günlər düymələri silindi (kod `data-h=week|month|pmonth|all` qalır; testlər `hFrom=hTo=""`).
- **v1.20.0 (sahibinin istəyi: kassir yalnız digər xərc əlavə etsin, siyahı/cəmləri görməsin):** yeni icazə **`expView`** "👀 Digər xərclərin siyahısını, cəmlərini və aylıq təkrarlananları görmək"
  (KASSIR_DEFAULT-da **yox**, köçürmə yoxdur → bütün kassirlərdə bağlı). Yoxdursa 🧾 Digər xərclər-də yalnız forma (tarix, növ, məbləğ, ödəniş, qeyd, ✓ Xərci yaz); "Hər ay təkrarlanır", 🔁 aylıq təkrarlananlar,
  ay seçimi + KPI-lar, Xərclər bir-bir, Xərc növləri gizli; `rpay`/`rdel` də `expView` istəyir. Mal alışı / Alış tarixçəsi / Borclar tablarını sahibi özü `expBuy`/`expDebt` qutuları ilə bağlayır (izah olundu).
- **v1.21.0 (sahibinin istəyi: kassir Satış tarixçəsində yalnız son 1 həftəni görsün):** yeni icazə **`histAll`** "📅 Satış tarixçəsində bütün günləri görmək" (KASSIR_DEFAULT-da yox → bütün kassirlərdə bağlı).
  Yoxdursa `histMin()` = bu gün − 6 gün: `renderHist` `hFrom/hTo`-nu bu həddə sıxır, `#hFrom/#hTo/#hDay` `min`, yuxarıda "son 7 gün" qeydi. Hesabat (rb_ qutuları) ayrıca icazədir — buna toxunmur.
  **v1.22.1 (sahibinin istəyi):** 7 gün → **3 gün** (`HIST_DAYS=3`: bu gün + əvvəlki 2 gün). Admin dəyişməyib.
- **v1.21.1 (sahibi Firebase parolunu dəyişdi → bütün kompüterlərdə "Giriş vaxtı bitib", parol yazmağa yer yox idi):** `CL.authErr` (cloudTick-də `e.auth`) olanda ☁️ Bulud bölməsində (kompüter + telefon, admin)
  `relogBox()` — **🔑 Yenidən daxil olun**: yalnız parol `#cf_rw` + `data-act=clrelog` (Enter da) → `cloudSignIn` mövcud apiKey/projectId/email ilə; `base/kursor/seen` qalır (Buluddan ayır + yenidən qoşulmaq lazım deyil),
  səhv parolda `CL.cfg` geri qoyulur. Sınaq: `tests/cloud.js` 10-cu hissə (`REFTOK`).
- **v1.22.0 (sahibinin istəyi: alış qiyməti hər dəfə fərqlidir; 12 ₼-lıq A3 paçkası Midaya göndəriləndə orta maya ilə 14.97 göründü):** göndərmə sətrində **Məbləğ ₼ (istəyə görə)** `#xf_amt` →
  `sendTransfer(mid,q,to,amt)`: boşdursa əvvəlki kimi `q × orta maya`; yazılıbsa `tc = amt`, transferdə `cost = amt/q`, `own:1`, göndərən şöbədə qalan malın mayası `(qalıq×maya − amt)/(qalan)` (≥0) —
  şöbənin anbar dəyəri dəqiq `amt` qədər azalır. Alış qeydi (`pay:"xfer"`) və qəbul edən şöbə də bu məbləğlə. Barkodla mal alışında qiymət həmişə əl ilə yazılırdı (izah olundu).
- **v1.23.0 (sahibinin istəyi):** Studiya → **Sənəd şəkli** (`st_sened`) və **Sənəd şəkili Kostyum montaj** (`st_kostyum` / sahibinin öz düyməsi — studiya bölməsində adı `norm` ilə "sened sek…" ilə başlayan hər düymə)
  10x15 foto kimi: `src` = `fk_1015`-in Samir (sp1) 10x15 malı (`S.mig.senedSrc`, bir dəfə; Vəfa `src2` qoşulmadı — sahibi yalnız Samir dedi) → basanda "Özümüz / Samir Foto" soruşulur;
  Samir seçiləndə `scost` = say × Samirin 10x15 qiyməti → `suppAutoDebt` ilə Samirə borc; Özümüz → **hər açılışda** reseptə bu şöbənin 10x15 materialı 1 vərəq (polaroid qaydası kimi).
- **v1.24.0 (sahibinin istəyi):** "Çərçivə və Satış" bölməsinə (id `cerceve`, sahibi adını dəyişib) qrupsuz ✉️ **Konvert A6 0.20** `kv_a6`, **A5 0.50** `kv_a5`, **A4 0.80** `kv_a4` (`S.mig.konvert`);
  hər açılışda anbarda adında "konvert/zərf" + eyni ölçü (a6/a5/a4) olan mal reseptə 1 ədəd qoşulur (şöbəyə görə).
- **v1.25.0 (sahibinin istəyi):** "Çərçivə və Satış" → 🖼️ **Çox şəkilli çərçivə** `cer_cox` (`S.mig.coxCer`): `free:1` (qiymət satanda yazılır), qeyd istəyə görə, resept/maya yoxdur → satış tam xalis gəlir sayılır.
  Sahibi sonra maya və sabit qiymət(lər) deyəcək.
- **v1.26.0 (sahibinin istəyi: "Ayarlarda TEMA olsun, proqramın abu-havasını dəyişim"):** ⚙️ Ayarlar → **🎨 Tema** (`rtab="tema"`, yalnız admin, `renderSkins()`): `SKINS` — klassik (pastel, standart), kart (ağ kart + rəngli dairə),
  lent (rəngli lent), app (tətbiq ikonları), parlaq, suse (şüşə, #grid rəngli fon), xett (çərçivəli). Seçim **hər kompüterdə ayrıca** `localStorage["kassa.skin"]`; `applySkin()` `data-skin`-i `#grid`, `#tabs`, `#sideNav`-a qoyur
  (pəncərədəki nümunələr `.skp[data-skin]` — qlobal tema onlara qarışmır). CSS birinci `<style>` blokunun sonunda, ağ/qara rejim dəyişənləri ilə (`--panel`, `--fg`, `--line`). Əvvəlcə 18 nümunə şəkli göstərilmişdi.
- **v1.27.0 (sahibinin istəyi):** A3 Sadə qrupuna (`g_a3`) **📑 A3 2 üzlü çap 0.80** `a3s_2t` (`S.mig.a3Iki`, A3 100% rəngli-dən sonra); resepti v1.14.0 qaydası ilə hər açılışda 1 vərəq A3.
- **v1.28.0 (sahibinin istəyi, `S.mig.dtfAlbom`):** Poliqrafiya → 🖨️ **DTF** `pq_dtf` (`free:1`, qiymət satanda, qeyd istəyə görə; maya yoxdur → tam xalis gəlir);
  Çərçivə və Satış → 📔 **Albom 10x15 — 6 ₼** `cer_albom1015`; anbarda adında "albom" + 10x15 olan mal hər açılışda reseptə 1 ədəd (şöbəyə görə).
- **v1.29.0 (sahibinin istəyi, `S.mig.hedefQutu`):** Çərçivə və Satış → 🎁 **Hədəf qutusu — 4 ₼** `cer_hedef`; anbarda adında "hədəf" + "qutu" olan mal hər açılışda reseptə 1 ədəd (şöbəyə görə).
- **v1.34.0 (sahibinin istəyi, `S.mig.vatman`):** Çərçivə və Satış → 📜 **Vatman — 0.80 ₼** `cer_vatman`; anbarda adında "vatman" olan mal hər açılışda reseptə 1 vərəq (şöbəyə görə).
- **v1.30.0 (sahibinin istəyi):** 🧾 Satış Tarixçəsində cəm qutuları (satış sayı, Cəmi, Nağd, Kart, Nisyə) və "📅 Günlər üzrə" cədvəli **yalnız admin**-ə görünür (`isAdmin()`); kassir yalnız satışların siyahısını görür.
- **🔍 Audit 4 (v1.31.0, sahibinin istəyi "başdan ayağa audit")** — yoxlandı: sintaksis, təkrar funksiya/const/id, `$("id")`, TypeScript `--checkJs` (elan olunmamış ad yoxdur), Playwright ilə 14 icazə dəsti (xəta yoxdur),
  v1.10.1-dən sonrakı bütün kod sətir-sətir, Go vet/test. Düzəldilən: (1) qaytarma anbara **indiki** reseptlə qaytarırdı — satışdan sonra düyməyə material qoşulubsa, heç vaxt silinməmiş mal anbara düşürdü →
  satış sətrində `u` (həqiqətən silinən [mat, 1 ədədə]), qaytarmada `ret.u` (`retU`: `l.u`, köhnə bir sətirli satışda `sale.used`, yoxdursa resept); (2) Samirə (auto nisyə) borc ödənəndən sonra satış silinəndə borc mənfi olurdu →
  `deleteSale` belə satışı silmir (əvvəl ödəniş silinməli); (3) şöbələrarası qəbulda iki şöbədə vahid fərqlidirsə (vərəq/paçka) say anbarı pozardı → `xfUnitBad`, qəbul olunmur, nişanda xəbərdarlıq;
  (4) avtomatik qoşulan materialı (A4, albom, konvert…) silmək olmurdu (reseptdən çıxarılsa da hər açılışda geri qoşulurdu) → `mdel` iki klikdə materialı reseptlərdən də çıxarır (qalıq varsa xəbərdarlıq).
- **v1.35.0 (sahibinin istəyi):** Standart çərçivələr (`g_cer_std`) → **Çərçivə Sertifikat Ağ 5 ₼** `cs_sert_ag`, **Çərçivə Sertifikat Qəhvəyi 5 ₼** `cs_sert_qh` (`S.mig.cerSert`).
  Hər açılışda adında çərçivə + "sertifika" + rəng (`ag` tam söz / `qehvey`) olan mal öz rənginin düyməsinə 1 ədəd (şöbəyə görə; başqa rəngin malı reseptdən çıxır). Şöbələrarası göndərmədə
  qəbul edən şöbədə eyni adla mal yaranır və `acceptTransfer` → `upgrade()` ilə özü qoşulur (xərc `pay:"xfer"` köhnə qayda ilə). v0.99.0 ölçü qaydası sertifikat çərçivəsini götürmür; `pickMats`
  pick sözündə çərçivə yoxdursa çərçivə mallarını göstərmir (Sertifikat Kağızı / Vizit seçiminə düşməsin). **📦 Anbar-da axtarış** `#stQ` (Qalıq/Sayım, Materiallar, Az qalanlar): `stQ`, `stFilter()` —
  sətirlər `tr[data-sq]` (norm ad) yalnız gizlədilir (yazılmış rəqəmlər və fokus qalır), Esc təmizləyir, Anbar açılanda sıfırlanır.
- **v1.36.0 (sahibinin ehtiyat faylının yoxlanışından sonra):** (1) `matKey(name)` — sözlərin yeri/böyük-kiçik/mötərizə fərqli olsa da eyni mal ("A4 Sadə 80 qram" = "Sadə A4 80 qram"); `matByName()` şöbələrarası qəbulda (`xfMat`),
  Mal alışında yeni mal, barkodla yeni mal və Materiallar → "+ Əlavə et"-də (artıq varsa yaratmır) işlənir. Hər açılışda eyni açar + eyni vahidli mallar **birləşdirilir** (qalıq toplanır, maya orta,
  reseptlər / alışlar / zay / satış `used`, `u`, `mat` köhnəyə yönəlir). A4 mal "paçka" vahidi ilə amma maya < 0.05 (1 vərəqin qiyməti) → vahid "vərəq" (say dəyişmir) — Midada belə yazılmışdı,
  Hövsanda ikinci mal yaranmışdı (Mida → Hövsan "25 paçka" = əslində 25 vərəq, 0.27 ₼). (2) Standart çərçivələr → **Çərçivə 50x70 (Qara hamar nazik) 15 ₼** `cs_50_70` (`S.mig.cer5070`, 30x45-dən sonra),
  anbardakı "50x70 Çərçivə…" ölçü qaydası ilə qoşulur. (3) **Konfet Kartı 0.40** `kk_040` → hər açılışda bu şöbənin 10x15 foto kağızından 1 vərəq (polaroid qaydası).
  Sahibinə: Leyla faizini görmək üçün Ayarlar → Kassirlər → Leyla → "👥 % Öz faizini görmək" (`myComm`) işarələnməlidir; Hövsanda 15x21 foto kağızı (−17, maya 0) və A3 (−16) sayılmalıdır.
- **v1.37.0 (sahibinin istəyi, `S.mig.vafliQrup`):** ÇAP → 🧇 **Vafli** (`cap_vafli`) qrupa çevrildi (id eyni, köhnə satışlar qalır): basanda **Yarım vafli 1 ₼** `vf_yarim` / **Tam vafli 2 ₼** `vf_tam`; resept yoxdur (vaflini müştəri gətirir, anbardan heç nə silinmir).
- **v1.38.0 (sahibinin istəyi):** (1) Açılışda **heç bir bölmə seçilmir** (`cat="search"` = seçilməyib; `refreshCats` artıq birinci bölməni seçmir), şəbəkədə "👆 Yuxarıdan bölmə seçin" (`.pickcat`). (2) 💼 **Xidmət** (`pq_xidmet`) Poliqrafiyadan çıxdı → ayrıca bölmə `xidmet` (`S.mig.xidmetTab`, sonda); bölmədə `tap:"pq_xidmet"` — tabına basanda (düzəliş rejimi xaricində) birbaşa `tapItem` → "Hansı xidmət göstərildi?" pəncərəsi, seçilmiş bölmə dəyişmir. İşçi faizi bölmə `xidmet` üzrə (standart 5%).
- **v1.39.0 (sahibinin istəyi):** (1) 🛍️ **Vitrin** bölməsi ləğv edildi (`S.mig.vitrinYox`: bölmə + `vit_mal` silinir; köhnə satışlar adı ilə qalır). (2) Satış ekranında düymələrin altındakı **boş yerə** (`#mainSec`, `#grid`, `.empty-grp` — düymə yox) basanda seçilmiş bölmə və açıq qrup ləğv olur (`cat="search"`), düzəliş rejimində yox.
- **v1.40.0 (sahibinin istəyi, telefon şəkli):** ≤640px ekranda "Cari sifariş"in ödəniş hissəsi bir az yığcam (`.foot` padding/gap, Cəmi 26px, Nağd/Kart/Nisyə 9px 14px, Ödənildi 17px, Ləğv 16px).
- **v1.41.0 (sahibinin istəyi):** A3 Sadə qrupuna (`g_a3`) **📢 A3 Elan hazırlanması 1.50 ₼** `a3s_elan` (`S.mig.a3Elan`, A3 2 üzlü çapdan sonra); resepti v1.14.0 qaydası ilə hər açılışda 1 vərəq A3.
- **v1.42.0 (sahibinin istəyi, `S.mig.hedef5`):** Çərçivə və Satış → 🎁 **Hədəf qutusu 5 ₼** `cer_hedef5` (köhnə `cer_hedef` 4 ₼-dan sonra); resept boşdur — hansı anbar malı silinəcəyini sahibi deməyib (v1.29.0 "hədəf qutu" qaydası yalnız `cer_hedef`-ə qoşur).
- **v1.43.0 (sahibinin istəyi: "temanı artır" + Yeni il):** `SKINS`-ə 10 tema (cəmi 17): 🎄 `qis` Yeni il (gecə fonu + statik qar nöqtələri, qırmızı/yaşıl bəzək; **düyməyə və ya bölməyə basanda narın qar yağır** —
  `snowFx()`, `.snowfx` (pointer-events:none, 6.5 san.-dən sonra silinir, eyni anda ən çox 3), qlobal `pointerdown` yalnız `curSkin()==="qis"`; temanı seçəndə də), `neon`, `taxta`, `bahar` (nth-child pastel), `flat`,
  `siyahi` (düymələr sətir-sətir), `iri` (1.5× böyük, telefonda 150px), `qizil` (qara-qızıl), `deniz`, `konfet`. Tünd fonlu temalarda `.empty-grp` və `addtile` ağ. Sahibi kassa açılışının sadələşdirilməsini (dözüm həddi, məcburi qeydsiz) **hələ istəmədi** — "deyəndə".
- **v1.44.0 (sahibinin şikayəti: PDF basanda çap pəncərəsi açılır, X-a basanda bütün proqram bağlanır):** səbəb — WebView2-də çap önizləməsi KASSA pəncərəsinin üstünü örtür, öz X-i yoxdur, yuxarıdakı X KASSA-nındır.
  (1) **Başladıcı: X / Alt+F4 → "KASSA proqramını bağlamaq istəyirsiniz?"** (`winui_windows.go` `guardClose`: pəncərə alt-sinifləşdirilir, `WM_CLOSE`-da MessageBox Bəli/Xeyr, standart **Xeyr** — Enter ödəniş üçün işlənir).
  Yeniləmə `Stop-Process -Force` ilə bağlayır — suala düşmür. (2) **PDF çap pəncərəsiz:** `erpPdf(id,html,name)` (`pdf.go` `buildPdf`) — kompüterdəki **Edge/Chrome headless** `--print-to-pdf` ilə, ayrıca profil
  `%APPDATA%\KASSA\pdf-profil` (açıq Edge-ə qarışmır), fayl **Sənədlər\KASSA-PDF\<ad>.pdf** (`documentsDir()` SHGetKnownFolderPath, eyni ad → "(2)"), sonra standart proqramla açılır; fonda işləyir, bitəndə `window.pdfDone(id,yol,xəta)`.
  JS `makePdf`: NATIVE + `erpPdf` → bütün `<style>` + `<base href>` + `#pdfArea` HTML-i göndərir (`@media print` qaydaları işləyir); xəta / Edge yoxdursa köhnə `window.print()` (toast: "Ləğv et" ilə bağlayın). Telefon/brauzer dəyişmədi.
  Sınaq: `go test` (`KASSA_PDF_BROWSER=<chrome>` ilə real PDF), `tests/native.js` 7-ci hissə. Windows-da real yoxlanmayıb (MessageBox, Edge yolu).
- **v1.45.0 (sahibinin istəyi):** 📄 **PDF yalnız admin** — Satış Tarixçəsindəki `#histPdf` (`renderHist`) və Hesabatdakı `#btnPdf` (`renderRep`) kassirdə gizli; `[data-pdf]` klik işləyicisi də `isAdmin()` yoxlayır.
- **v1.46.0 (sahibinin istəyi, `S.mig.konfetUzluk`):** Poliqrafiya → 🍬 **Konfet üzlüyü** qrupu `g_kuzluk` (Konfet Kartı qrupundan sonra): **10x7 sm 0.40** `ku_10x7`, **3x7 sm 0.30** `ku_3x7`, **3x3 sm 0.30** `ku_3x3`, **3x10 sm 0.30** `ku_3x10`.
  Hər birində `pick="a4 stick|a4 stik|a4 120"` — satanda **A4 Sticker / A4 120 qram** soruşulur (`pickMats` indi `|` ilə variantları qəbul edir). `pickQ` = 1 üzlüyə A4 payı: 10x7 → **1/8** (sahibi: A4-ə 8 ədəd);
  3x7 1/28, 3x3 1/63, 3x10 1/18 — **təxminidir** (A4 ölçüsünə görə), sahibi dəqiq sayı deyəcək → yeni köçürmə ilə `pickQ` dəyiş (redaktorda pickQ xanası yoxdur).
- **🔍 Audit 5 (v1.47.0, sahibinin ehtiyat faylı ilə "dərindən analiz")** — Playwright ilə real məlumatda (Admin, Müseyib, Leyla) bütün bölmə/qrup/hesabat/anbar/ayarlar/xərclər/tarixçə: xəta və NaN yoxdur;
  1404 satış, cəmlər, endirim, split, nisyə, auto borclar, təkrar id — düzdür. Düzəldilən: (1) `S.mig.fincanAlis` — Fincan Rəngli alışı (`pumxrjmqbi665`, 18 əd.) 2.50 ₼ yazılmışdı (1 ədədin qiyməti), cəmi 45 ₼ oldu
  (yalnız cəm 2.5 və say 18 olanda; mayanı sahibi özü 2.5 etmişdi); (2) 📦 Materiallar-da **Vahid** sütunu (`m_u_`, yeni mal `nm_unit`) — əvvəl "+ Əlavə et" vahidsiz mal yaradırdı.
  Sahibinə bildirildi (məlumat, kod deyil): 15x21 Foto Kağız −31 və maya 0, A3 Sadə −37 (sayılmalı), A4 min 1000, Leyla `myComm` bağlı.
- **v1.48.0 (sahibinin istəyi, `S.mig.badjik`):** Poliqrafiya (qrupsuz) → 🪪 **Badjik (isimlik) 4 ₼** `pq_badjik`; hər açılışda reseptdə bu şöbənin 10x15 foto kağızı yoxdursa 1 vərəq qoşulur
  (`fk_1015`-in öz materialı və ya adında 10x15 olan). Sahibi sonra boyun ipi və şəffaf badjik malını anbara əlavə edib deyəcək → hərəsindən 1 ədəd qoşulmalı.
- **v1.49.0 (sahibinin şikayəti: "Çərçivə Bürclü" 11 ədəd anbara yazılıb, satanda azalmır — `lc_burc_1015`-in resepti boş idi):** hər açılışda `g_cer_laser`-in hər düyməsinə adının ilk sözünün kökü
  (`LCK`: 4 hərf — Bürclü → "burc", Canım → "cani") olan mal 1 ədəd qoşulur (foto/kağız yox; ölçü hər ikisində varsa eyni olmalı). Belə mallar v0.99.0 Standart çərçivə ölçü qaydasından çıxarılıb, səhvən düşübsə reseptdən silinir.
- **v1.49.1 (sahibinin şikayəti: Standart çərçivələr satanda anbardan silinmir):** v1.49.0-da laser düyməsinin adı "Çərçivə …" ilə başlayanda açar "cerc" olurdu → bütün çərçivə malları
  laser malı sayılıb Standart düymələrin reseptindən çıxarılırdı. `LC_STOP` — ümumi sözlər (çərçivə, laser, standart, taxta, rəng…) açar olmur; standart reseptlər növbəti açılışda v0.99.0 qaydası ilə özü bərpa olunur.
- **v1.49.2 (sahibinin ehtiyat faylı 17.12 19:48):** v1.49.0 xətası Hövsanda `lc_canim_1318` ("Çərçivə Canım 13x18") reseptinə "13x18 Standart Çərçivə" qoymuşdu → hər açılışda laser düymələrinin reseptindən
  öz açarına uyğun olmayan **çərçivə** malları çıxarılır (başqa mallar qalır). 19:40-da (Bakı) satılan 1 standart 10x15 anbardan silinməyib — sahibinə sayı düzəltmək deyildi.
- **v1.50.0 (sahibinin təsdiqi: eyni çərçivədir):** "Çərçivə 15x21" (köhnə, 23) və "15x21 Standart Çərçivə" (18) — hər açılışda ikisi də varsa köhnənin adı yenisi kimi olur və v1.36.0 birləşdirmə qaydası
  bir mal edir (qalıq toplanır = 41, maya orta, köhnə id qalır). Sahibinə: rəfdə sayıb düzəltmək.
- **v1.51.0 (sahibinin istəyi):** Çərçivə Sertifikat Ağ və Qəhvəyi **ayrılmır** — hər açılışda adında çərçivə + "sertifika" olan mallar "Çərçivə Sertifikat" adını alır və v1.36.0 qaydası ilə bir mal olur (saylar cəmlənir; Hövsanda 8 + 5 = 13);
  `S.mig.sertBir`: `cs_sert_ag` → "Çərçivə Sertifikat", `cs_sert_qh` silindi (köhnə satışlar adı ilə qalır); v1.35.0 rəng qaydası əvəzləndi — düyməyə bu şöbənin sertifikat çərçivəsi 1 ədəd qoşulur.
- **v1.52.0 (sahibinin istəyi, `S.mig.soyuducuM`):** Sublim → Maqnit qrupunun sonunda 🧊 **Soyuducu M 1 ₼** `mq_soyuducu` (hazır alınan ucuz soyuducu maqniti, az sayda). Hər açılışda anbarda adında "soyuducu" olan mal
  yalnız bu düyməyə 1 ədəd qoşulur; v1.16.2 sublim maqnit qaydası (`isMq`) "soyuducu" adlı malları götürmür — qarışmır.
- **v1.53.0 (sahibinin istəyi):** Studiya kirayəsindən işçiyə **faiz gəlmir** — `noCommL(l)`: düymənin adı və ya satış sətrinin adı "kirayə" (norm `kiray|kirey`) olan sətir İşçi faizinə düşmür
  (başlıqdakı "% Faizim" nişanı, Hesabat qutusu, İşçi faizi bölməsi). Düyməni sahibi özü yaradıb (17.12 ehtiyatında yox idi); adında "kirayə" qalmalıdır.
- **v1.54.0 (sahibinin şikayəti: Hövsan → Mida göndərilən malı Midanın iki kassiri eyni anda qəbul etdi → anbara 2 dəfə düşdü):** səbəb — bulud 30 san.-dən bir yoxlanır, ikinci kompüter "qəbul edilib"i hələ görməmişdi.
  (1) `acceptTransferSafe` (`data-xfok`): düymə "⏳ yoxlanılır…", əvvəl `cloudPullNow()` (CL.busy kilidi ilə); artıq `done`-dursa "artıq qəbul edilib (kim)" — əlavə olunmur; qəbuldan sonra dərhal `cloudTick()`. İnternet yoxdursa qəbul olunmur.
  (2) Qəbul alışında `dev` (CL.dev). `upgrade()`-də hər açılış: eyni `xfer` üçün 1-dən çox gələn (`total≥0`) alış varsa, ən erkəni qalır, artıqları **yalnız onu yazan kompüter** (`p.dev`; köhnələrdə `worker` = bu kompüterdəki kassir və birincinin kassirindən fərqli) silir və anbardan say geri çıxır (maya tərs orta), `S.xfFixed` qeydi.
- **v1.55.0 (sahibinin istəyi, `S.mig.a3Stk`):** Poliqrafiya (qrupsuz) → 🏷️ **A3 Sticker 7 ₼** `pq_a3stk`; hər açılışda anbarda adında "A3" (tam söz) + "stick/stik" olan mal reseptə 1 vərəq (şöbəyə görə). v1.14.0 A3 qaydası sticker-i götürmür — A3 Sadə düymələrinə düşmür.
- **v1.56.0 (sahibinin istəyi):** 📦 Anbar cədvəllərində (Qalıq/Sayım, Materiallar, Az qalanlar) başlıq sətri sürüşdürəndə yerində qalır — `.tw.stk` (öz qutusunda sürüşür, `max-height:calc(90vh − 280px)`, böyüdülmüş pəncərədə `100vh − 240px`), `th` `position:sticky`. Çapda/PDF-də hamısı açıq.
- **v1.57.0 (sahibinin istəyi: "hansı kassir ayda nə qədər işləyib"):** Hesabatda yeni qutu **🧑‍💼 Kassirlər üzrə satış** `kassir` (yalnız admin, `TAB_PERM` "_admin", İşçi faizindən əvvəl): dövrdə hər kassir (`s.worker`) — satış sayı, 💵 Nağd / 💳 Kart / 📝 Nisyə (`payPart`), ↩️ Qaytarma, 🏷️ Endirim, 🪙 Artıq ödəmə (cəmə daxil deyil), **Cəmi** (`s.total`), pay %; ilk 3 KPI (🥇🥈🥉), bir neçə gündə "📅 Günlər üzrə" (gün × kassir). Admin 12 qutu (kassapul + 11 → 4+4+4).
- **💰 Kassa açılışı / təhvil-təslim** (v0.90.0, sahibinin istəyi): sol menyuda `#btnKassa` (`#kzState` "açıqdır · ad" / "bağlıdır"; hamıya, sahibinin telefonunda yox) → `#ovKassa`.
  `S.cash[gün].log=[{id,t:"open"|"close",ts,by,from,to,expected,counted,taken,left,diff,note}]`, `kzLog()/kzLast()/kzOpen()`.
  Açılış: gözlənilən = son təhvilin `left`; sayılan yazılır, fərq varsa qeyd məcburi; günün ilk açılışı `c.open` olur. Təhvil/bağlanış: sayılan, "sahibə verilən" `taken`,
  kimə (`to`: kassir və ya boş = gün sonu), `left = sayılan − taken` → `c.counted`; kassa hesabı ilə fərq varsa (`D.warn`) qeyd məcburi. `reports` icazəsi olmayan kassir
  "olmalıdır" məbləğini görmür (kor sayım). `cashDay()` `taken`-i çıxır. Girişdən sonra son qeyd təhvildirsə açılış özü açılır (`kzAuto`, "Sonra" = `kzSkip`).
  Hesabat → Kassadakı Pul: "📒 Təhvil-təslim" jurnalı (`kzTable`). Yazarkən yalnız `#kzLive` yenilənir. v0.91.0 (sahibinin istəyi): **kassir kassanı açmadan satış edə bilməz** — `kzLocked()` (admin və sahibin telefonu istisna); `kzOpen()` = son qeyd açılışdır və **bu gün**dür (dünən bağlanmayıbsa yenidən sayılır, gözlənilən yoxdur); `tapItem`/`addItem(d>0)`/`finishSale` bağlıdır → `kzLockMsg()`; satış ekranında `#kzLockBar` (`#btnKassa2`); girişdə kilidlidirsə açılış özü çıxır. v1.2.0 (sahibinin istəyi): admin ⚙️ Ayarlar → 👥 Kassirlər-in yuxarısında **"💰 Kassa açılışı məcburidir"** (`#kzReqChk`, `S.kzReq`, şöbəyə görə; standart açıq) — söndürüləndə `kzLocked()` false, `kzAuto`/`kzWatch` pəncərə açmır; 💰 Kassa düyməsi qalır. v0.90.3: başlıqda ⛶ Böyüt / 🗗 Kiçilt (`data-close`). v0.90.2: `kzWatch()` — buluddan başqa işçinin təhvili gələndə (girişdən sonra da) açılış pəncərəsi özü çıxır; `noModal` ovKassa-nı da sayır. v0.90.1: admin hər qeydi silə bilir (`data-kzd`, iki klik, `kzRemove` — `c.open`/`c.counted` qalanlara görə yenidən).
- **💰 Mənfəət** (v0.74.0, sahibinin istəyi "bu ay nə qədər qazanmışam"): Hesabatda Aylıq-dan sonra tab `pnl` (icazə `cost`), `renderProfit()` —
  ay seçimi (`mSel`, `monthStats()`), 3 KPI (satışdan gələn pul / 📋 bütün xərclərim = maya + zay + S.expenses / 🟢 qazancım = `net`),
  xərclər cədvəli (maya, zay, hər növ), ödənilməyən aylıq təkrarlananlar xəbərdarlığı, mal alışı qeydi (xərc sayılmır), "Xərclər bir-bir".
- **🏢 Şöbələr** (v0.76.0, sahibinin istəyi: iki atelye — **Hövsan** (`main`, indiki məlumat) və **Mida** (`mida1`); hər birində 2 kompüter, 2 kassir):
  `S.branches=[{id,name}]` (`S.mig.branches`), `S.shopId`; buludda `shops/<id>`; `let CLOUD_SHOP` (KV "shop", amma məlumat faylındakı `S.shopId` üstündür; "sync"-də `shop`).
  Ayrı: satış, alış, xərc, zay, ödənişlər, kassa, müştəri, **materiallar (anbar)**, təkrarlanan xərclər, kassirlər (`PERSHOP_LISTS`). **Eyni** (sahibinin seçimi "həmişə eyni"):
  düymələr, bölmələr, şöbə siyahısı — `isSharedUnit()` vahidləri `cloudPushNow` bütün şöbələrin yoluna da yazır. Reseptdə başqa şöbənin materialı görünmür,
  silinmir (redaktor gizli saxlayır, satışda `mat()` tapmadığını keçir). Başlıqda `#btnShop` (yalnız admin + bulud, telefonda da) → `#ovShop` (✓ seçim, ad dəyiş, + yeni şöbə).
  `switchShop(id)`: sifariş boş olmalı, internet lazımdır; göndər → `cache-<şöbə>` KV-yə → hədəf keşdən + pull; `users` yoxdursa `newShopData()` (düymələr, tədarükçülər,
  xərc növləri, mig, yalnız admin; satış/anbar boş). Ehtiyat nüsxədə `shopId` — başqa şöbənin nüsxəsi bərpa olunmur. Ümumi (iki şöbə birlikdə) hesabat istənmədi.
  Sınaq: `tests/cloud.js` 8-ci hissə (sınaq serveri artıq yol üzrə süzür).
  v0.84.0: avtomatik qoşmalar (A4, 10x15, fleks, əklil lenti) `upgrade()`-dədir və mal alışı / material əlavə / Materiallar yadda saxlananda da `upgrade()` çağırılır — Mida-da mal yazılan kimi işləyir.
- **🧹 Sistemi Sıfırla** (v0.71.0, sahibinin istəyi — sınaq bitəndə ciddi işə başlamaq üçün): Hesabat pəncərəsinin başlığında `#btnReset`
  (yalnız admin, yalnız `mode==="rep"`, telefonda yox) → `#ovReset`: sayları göstərir, **SIFIRLA** yazmaq məcburidir, əvvəl `erpBackup(...,"el")`.
  Silir: sales, purchases, expenses, waste, custPays, suppPays, cash; seçimlə (standart açıq) materials[].stock=0. Qalır: items, cats, users, suppliers,
  customers, expCats, recurring, materials siyahısı. `S.resetAt`.
  v0.72.0 (sahibinin istəyi): hər növ ayrıca işarə qutusu ilə seçilir (`data-rsk`: sales, purchases, expenses, waste, pays, cash — hamısı standart açıq); heç nə seçilməyibsə silmir. Bulud qoşuludursa silmə digər cihazlara da gedir.
- **☀️/🌙 Ağ / qara rejim** (v0.73.0, sahibinin istəyi): başlıqda Yenilə-nin yanında `#btnTheme` (qara rejimdə ☀️, ağda 🌙);
  `<html data-theme>` + `localStorage["kassa.theme"]` (hər cihazda ayrıca; `<head>`-dəki kiçik skript açılışda tətbiq edir), `curTheme()`, `renderTheme()`.
- **Pəncərəni böyüt / kiçilt** (v0.21.0): hər `.ov` pəncərənin başlığında "⛶ Böyüt / 🗗 Kiçilt" (və başlığa iki dəfə basmaq);
  seçim `localStorage["kassa.maxed"]`-də (pəncərə id-sinə görə).
- **Loqo** (v0.21.0): `launcher/icon/kassa.svg` (mavi kvadrat, qəbz, K) → PNG-lər → `app/kassa.ico` (öz Python skriptimizlə, PNG daxilli ICO)
  və `app/kassa.svg` (başlıq + favicon). Başladıcı pəncərə/tapşırıq zolağı ikonunu `LoadImageW`+`WM_SETICON` ilə qoyur;
  qısayollar `IconLocation = app\kassa.ico` (işarə `qisayol-kassa-ikon`). **exe faylının öz ikonu hələ yoxdur** — resurs
  (`.syso`) üçün go-winres işlətmək bu mühitdə icazəsiz oldu; istifadəçi icazə versə, `go-winres simply --icon` ilə edilər.
- **👥 Kassirlər və icazələr** (v0.22.0): `S.users=[{id,name,pin,role:"admin"|"kassir",perms:{}}]`; köhnə `S.workers` adlardan
  bir dəfə yaradılır (adı "Admin" olan və ya birinci → admin), `S.workers` adların siyahısı kimi saxlanır (`syncWorkers()`).
  PIN 4–6 rəqəm, faylda yalnız izi (`pinHash`, FNV — ciddi qoruma deyil, təsadüfi baxışa qarşıdır). Admin-in PIN-i yoxdursa
  proqram birbaşa admin kimi açılır (`startSession`), varsa giriş ekranı (`#ovLogin`, `.ov.lock` — kənara basanda bağlanmır).
  Başlıqda `#btnUser` = Çıxış. İcazələr `PERMS`: zay, hist, delSale, reports, cost, stock, exp, edit, backup;
  `can(p)` (admin hər şey), tablar `TAB_PERM` ilə süzülür (`repTabs()/setTabs()`), "👥 Kassirlər" tabı yalnız admin.
  Yeni kassir: `KASSIR_DEFAULT` = zay + hist (+ supp, custSale, disc, exp). Satış/zay/sayım `worker: curName()`.
  v0.61.0 (`S.mig.expPerm`, sahibinin istəyi): bütün kassirlərə `exp` (💸 Xərclər) verildi; admin Kassirlər bölməsində bağlaya bilər.
- **💵+💳 Nağd + Kart** (v0.86.0, sahibinin istəyi: Mida-da 55 ₼ = 50 nağd + 5 kart): `#paySplit` → `pay="qarış"`, `#splitSel` (nağd `#sp_cash`, kart = qalan, `ordSplit`);
  satışda `split={nağd,kart}`; bütün cəmlər `payPart(s,p)` ilə (kassa `cashDay` yalnız nağd hissə, tarixçə süzgəci hər iki növdə göstərir, Gün/Dövr, telefonun Nağd/Kart).
  Qaytarmada və 0-dan az cəmdə olmur; qarışıq satışda "Karta/Nağda dəyiş" yoxdur.
- **🏷️ Endirim** (v0.52.0): "Cari sifariş" başlığının yerində `#btnDisc` (icazə `disc`; kassirlərə standart, `S.mig.discPerm`). `#ovDisc`: ₼ məbləğ / % faiz,
  səbəb məcburi (`#d_r`, hazır səbəblər `DISC_REASONS`). Sifariş vəziyyəti `ordDisc={mode,v,reason}`, `discAmt(sub)` (cəmdən çox olmur), `#discRow` (✕ silir).
  Satış: `total` = sub − disc, `sub`, `disc`, `discReason`, `discPct`. Satış tarixçəsində sətir, Gün/Dövr hesabatında "🏷️ Endirimlər" KPI.
  Məhsul hesabatı sətir cəmləri ilə (endirimsiz) qalır; satış/mənfəət/kassa `s.total` ilə (endirim çıxılıb).
- **Hər əməliyyatdan sonra ehtiyat nüsxə** (v0.22.0): `save()` → `opBackupSoon()` (2 san. yığır) → `erpBackup(...,"emel")`,
  yalnız məlumat dəyişibsə (`dataSig()`, lastAuto/lastBackup nəzərə alınmır). exe-də `erpBackupKinds` yoxdursa (köhnə exe) işləmir.
  exe hər növü ayrıca saxlayır (`keepByKind`): emel 100, avto 60, el 30. Ehtiyat siyahısında növ süzgəci.
- **🚚 Tədarükçü** (v0.23.0, başlıqda `#btnSupp`, pəncərə `#ovSupp`): hazır mal alınan yerlər `S.suppliers=[{id,name}]`
  (ilkin: Samir Foto `sp1`, Vəfa Foto `sp2`, Şamil Vinetka `sp3`, Samir Banner `sp4`; admin adını dəyişir/əlavə edir/silir).
  Alış **`S.expenses`-ə** düşür: `{cat: tədarükçünün adı, supp: id, amount, pay: nağd|kart, note: nə alınıb, worker}` — ayın xalis
  mənfəətindən çıxılır, nağd olan kassa hesabından da. Ad dəyişəndə keçmiş qeydlərin `cat`-ı da dəyişir.
  **Nisyə** (v0.24.0): `pay:"nisyə"` — xərc alış günü sayılır, kassaya toxunmur. Ödənişlər `S.suppPays=[{id,supp,name,ts,amount,by:nağd|kart,worker}]`,
  hissə-hissə olar (borcdan çox yox). Borc = `suppOwed(id)` = nisyə cəmi − ödənişlər. Nağd ödəniş `cashDay()`-də "borc ödənişi" kimi çıxılır.
  "💳 Borclar" tabı + başlıqda `#suppBadge` — icazə `suppDebt` (kassirə standart bağlı). Ödənişi yalnız admin silir;
  üstünə ödəniş olunmuş nisyə alışı silmək olmur.
  İcazələr: `supp` (alışı yazmaq, nisyə daxil; kassirlərə standart, `S.mig.suppPerm` mövcud kassirlərə verdi), `suppRep` (aylıq hesabat).
  Kassir yalnız bu gün öz yazdığını silə bilər, admin hamısını; tarixi yalnız admin seçə bilir.
  **Mal-mal qeyd** (v0.25.0): alış formasında sətirlər (`sl_n_i` ad, `sl_q_i` say, `sl_s_i` məbləğ), cəmi özü; qeyddə `lines:[{name,qty,sum}]`,
  `note` = "Ad ×say, …". Əvvəlki adlar datalist ilə təklif olunur. Aylıq hesabatda "nə alınıb" cədvəli (tədarükçü + mal üzrə cəm).
  **Qiymət siyahısı** (v0.26.0): `S.suppliers[].items=[{id,name,price}]` (1 ədədin alış qiyməti). Formada düymə kimi (`data-s="pli"`):
  basanda sətir əlavə olunur / say +1, məbləğ = say × qiymət (sətirdə `price`). Admin "⚙️ Tədarükçülər → 💲 Qiymətlər"-də dəyişir.
  Samir Foto (`S.mig.samirQiymet`): Foto 10x15 0.30, 13x18 0.40, 15x21 0.45, 20x25 2, 21x30 2, 25x30 4, 25x38 4.
  Bu alış qiymətləri satış düymələrinin mayasına (resept) **qoşulmayıb** — alış artıq xərc kimi çıxılır, qoşsaq iki dəfə çıxılar.
  **Özümüz / Tədarükçü** (v0.27.0): düymədə `src:{supp,item}` (redaktorda "Tədarükçüdən hazır da alınır?" `#e_src`).
  `S.mig.fotoSrc`: Foto Kağızlar (`g_foto`) düymələri ölçüyə görə Samir Foto-ya qoşuldu (10x15, 13x18, 15x21, 20x25, 21x30, 25x38; 30x40+ yox).
  Basanda `#ovSrc` (1 = Özümüz, 2 = tədarükçü, Esc). Sifariş sətri `{id,q,from}`, açar `okey()` = "id@from"; satış qiyməti eynidir.
  Tədarükçü sətri: anbardan material silinmir, `cost:0` (alış xərclərdədir — iki dəfə çıxılmasın), `from`, `fromName`, `scost` = say × alış qiyməti.
  Hesabat: "Məhsul + mənfəət"də ayrı sətir (maya = scost); 📅 Aylıq-da `srcSection()`: özümüz satış, tədarükçü satışı / alış qiyməti ilə / qazanc, ölçü cədvəli.
- **📐 Banner / Vinil — m² ilə, sərbəst qiymət** (v0.28.0, `S.mig.bannerVinil`): yeni bölmə `banner` "Banner / Vinil" (plotterlə əlaqəsi yoxdur),
  düymələr `bv_banner`, `bv_vinil` — `area:1`, `src:{supp:"sp4",item:"pb1"|"pb2",only:1}` (həmişə Samir Banner-dən, "Özümüz" sualı yoxdur).
  Samir Banner qiymət siyahısı: Banner (1 m²) `pb1` 6 ₼, Vinil (1 m²) `pb2` 6 ₼. Satış qiyməti sabit deyil (sahibi m²-ə görə dəyişir):
  basanda `#ovM2` — En × Hündürlük (və ya m² birbaşa), Ədəd, "1 m² qiyməti" ⇄ "cəmi məbləğ" (biri yazılır, o biri hesablanır);
  `can("cost")` olana alış dəyəri və qazanc göstərilir. Sifariş sətri `{uid,id,q,area,w,h,cp,from}` (`okey` = uid, `lineUnit()` = cp).
  Satış sətri: ad "Banner 3 × 1,5 m (4,5 m²)", `base`, `m2` (= area × q), `scost` = m2 × alış qiyməti. Hesabatlarda "Banner (m²)" bir sətir, say = m².
  Redaktorda `#e_area` "📐 Kvadrat metrlə satılır". Axtarış: adında söz olan düymə birinci (`searchList` sıralayır).
- **🏢 Borclular — müəssisələrə nisyə satış** (v0.25.0; v0.27.1-də ekranda "Borca" → **"Nisyə"**, düymə "Nisyəyə yaz ✓"): "Cari sifariş"də `#payDebt` "📝 Nisyə" → `#ovCust` müəssisə seçimi
  (yenisini orada əlavə etmək olar) → `pay="borc"` (daxili ad dəyişmir), `ordCust`. Satış: `pay:"borc", cust, custName`.
  `S.customers=[{id,name}]`, pul alınanda `S.custPays=[{id,cust,name,ts,amount,by,worker}]` (hissə-hissə). Borc = `custOwed(id)`.
  Satış həmin gün satış/mənfəət sayılır; kassaya yalnız nağd alınan pul düşür (`cashDay().custIn`, "+ Borclulardan alınan nağd").
  Başlıqda `#btnCust` "🏢 Borclular" + `#custBadge`, pəncərə `#ovCDebt` (Borclar / Müəssisələr — admin). Tarixçədə "📝 Nisyə" süzgəci.
  İcazələr: `custSale` (kassirə standart, `S.mig.custPerm`), `custDebt` (borcları görmək və pulu almaq, standart bağlı).
  Üstünə pul alınmış borca satışı silmək olmur.

- **📱 Telefon — Wi-Fi ilə, kompüterlə tam sinxron** (v0.29.0; istifadəçi seçim etmədi, tövsiyə olunan "əvvəl Wi-Fi, sonra internet" yolu).
  `launcher/server.go`: `syncStore` (məlumat + versiya; `put(base,data)` yalnız versiya uyğundursa yazır, deyilsə ən son məlumatı qaytarır),
  `phoneServer` (port **8765**, bütün ünvanlarda; `/api/state|ver|save|backup|backups|kinds|paths`, başlıq `X-Kassa-Key` = 6 rəqəmli kod
  `%APPDATA%\KASSA\telefon-kodu`; `/` index.html-ə `<meta name="kassa-remote">` qoyur). Açıq/bağlı: `%APPDATA%\KASSA\telefon-acik`.
  exe bağlamaları: `erpLoadV`, `erpSaveV(base,data)`, `erpVer`, `erpPhoneInfo`, `erpPhone(on)`, `erpPhoneNewCode`. Köhnə `erpLoad/erpSave` qalır.
  `devserver_other.go` (yalnız Linux, sınaq): `go run . -app ../app -data DIR -addr 127.0.0.1:PORT -code 123456`.
  index.html: `REMOTE` (telefon) — exe funksiyaları `fetch` ilə; kod `localStorage["kassa.key"]`, `#ovKey`. `SYNC` (exe və telefon):
  `save()` → `schedulePush()` → `push()` (`erpSaveV`; toqquşmada `applyRemote()` → `merge3(base, S, remote)` və yenidən), `pollSync()` hər 2 san.
  `merge3`: obyektlər açar üzrə, id/ts olan siyahılar element üzrə (silinən/əlavə olunan nəzərə alınır), `stock` — hər iki tərəfin fərqi toplanır,
  `lastAuto/lastBackup` — max, qalan toqquşmada bu cihaz qalib. Telefon ehtiyat nüsxə yazmır — telefonun dəyişikliyinin nüsxəsini kompüter yazır.
  Ayarlar → "📱 Telefon" (yalnız admin): aç/bağla, ünvanlar (http://IP:8765), kod, qoşulan cihazlar, "Kodu dəyiş"; telefonda "bu telefonu ayır".
  Telefon ekranı: ≤640px kiçik düymələr, ≤860px aşağıda `#mobBar` ("Sifariş: n ədəd · cəmi · Ödənişə keç ↓"); əlaqə yoxdursa `#syncBar` (qırmızı).
  **Boş sifarişdə** (v0.33.0; v0.32.0-dakı göy `#dayCard` sahibinin istəyi ilə silindi): "Xidmət düyməsinə toxunun" yerinə iki düymə
  `.epay` — 💵 Nağd / 💳 Kart, bu günün cəmi (`can("reports")`); basanda Satış Tarixçəsi o ödəniş növü ilə (`openHist(p)`). **Yalnız telefonda** (`PHONE_CLOUD||REMOTE`, v0.36.1) — kompüterdə yoxdur.
  Windows Firewall ilk dəfə icazə soruşur ("Allow access"). Sonrakı mərhələ (istəsə): internet üzərindən (Firebase).

- **☁️ Bulud — Google Firebase (Firestore + Auth, REST, SDK yoxdur)** (v0.30.0; istifadəçinin seçimi: hər yerdən internetlə).
  Hər cihaz öz məlumatını saxlayır (kompüter: fayl; telefon: IndexedDB `kassa/kv` → "data"), internet olanda buludla mübadilə edir.
  Firestore: `shops/main/u/{vahid}` sənədləri: `d` (JSON), `del` (silinib), `t` (server vaxtı), `dev`, materiallarda `stock` (rəqəm, **increment** ilə).
  Vahidlər (`unitsOf/compose`): `KEYED` siyahıların hər elementi `K~rkey` (items, cats, users, materials, suppliers, customers, recurring,
  sales, expenses, purchases, waste, custPays, suppPays), sıralı olanlarda `@ord~K`; `cash.gün`; qalanı `@K`. `lastAuto/lastBackup` yalnız yerli.
  `cloudPushNow` (base-dən fərqlənənlər, 400-lük commit, updateMask), `cloudPullNow` (`t >= kursor−2 san`, 500-lük səhifə, `seen` ilə təkrar süzülür),
  `applyCloud` (yerli dəyişiklik yoxdursa buludunku, varsa `merge3`; `stock` fərqləri toplanır). `cloudTick`: al → göndər → al; kompüter 10 san, telefon 5 san (görünəndə).
  Vəziyyət: `KV` "cfg" (apiKey, projectId, email, refresh token — parol saxlanmır), "sync" (base, kursor, seen), "dev". Kompüterdə exe faylları
  `%APPDATA%\KASSA\data\bulud-*.json` (`erpKVGet/erpKVSet`), Google sorğuları exe-dən (`erpFetch`, yalnız *.googleapis.com; `launcher/cloud.go`).
  İlk yükləmədə (`CL.loading`) `upgrade()` işləmir — yarımçıq məlumatda köçürmələr (anbarSifir!) işə düşməsin.
  Telefon: `PAGES_URL` = https://signmasterezcad.github.io/kassa/app/ (GitHub Pages: main, kök; `.nojekyll`), link `#bulud=` (apiKey, projectId, email),
  yalnız parol soruşulur; `PHONE_CLOUD` (body `.phone`; v0.54.0-dan izah yazısı `.note` silinib və boş axtarışın ipucu `.srchint` hər yerdə gizlidir; giriş ekranında yalnız admin — `loginUsers()`, v0.34.0);
  `sw.js` + `manifest.webmanifest` (internetsiz açılır). Ayarlar → "☁️ Bulud" (admin): quraşdırma addımları,
  qoşul / indi sinxronlaşdır / ayır, telefon linki, Rules mətni (`request.auth.token.email == ...`). Başlıqda `#btnCloud` (✓ / n gözləyir / internet yoxdur).
  Sınaq: `node tests/cloud.js` (yaddaşda sınaq Firebase-i). GitHub Pages-i API ilə açmaq bu mühitdə qadağandır — istifadəçi Settings → Pages-dən açmalıdır.

- **📱 Android proqramı (APK)** (v0.31.0, `android/`): `MainActivity` — WebView, `https://signmasterezcad.github.io/kassa/app/` açır
  (məntiq səhifədədir → yeniliklər APK-sız gəlir), brauzer identifikatoruna ` KassaAndroid/1` əlavə edir; başqa saytlar brauzerdə; "geri" düyməsi.
  İlk açılışda link yoxdur → `askCloudLogin(null)`: kompüterdəki linki **yapışdırmaq** xanası (`#cllink`, `cloudLinkCfg(txt)`), sonra parol.
  Yığma: `android/build.sh <kod> <ad> <keystore.p12> <parol>` — Google SDK-sız: aapt2 + framework apktool-lib jar-dan, dx (jakewharton
  dalvik-dx), stub `com.google.android:android:4.1.1.4`, imza apksig 2.3.0 (yalnız **v2**, Java 21-də v1 işləmir; minSdk 24, targetSdk 34).
  **APK 1.1 (versionCode 2, 26.11.2026, sahibinin istəyi — köhnəni silib yenidən qurur):** `WebChromeClient.onShowFileChooser` (ehtiyat faylı seçmə işləyir; `ACTION_GET_CONTENT`);
  SDK stub-unda bu API yoxdur → `android/stubs/` yalnız kompilyasiya üçün (dex-ə düşmür, `build.sh`). Yeni imza açarı (köhnə ilə uyğun deyil); açar yenə depoda deyil.
  Hazır fayl: `android/KASSA.apk` (Pages-dən: https://signmasterezcad.github.io/kassa/android/KASSA.apk). **İmza açarı depoda deyil**
  (sessiyanın müvəqqəti qovluğunda idi) — yeni APK başqa açarla imzalansa, telefonda köhnəni silib yenisini qurmaq lazımdır (məlumat buluddan gəlir).

- **💿 Quraşdırma faylı `KASSA-Setup.exe`** (v0.39.0, depo kökündə; Pages: https://signmasterezcad.github.io/kassa/KASSA-Setup.exe):
  öz Go quraşdırıcımız `launcher/setup/` (NSIS yoxdur). İçində (`//go:embed payload`) KASSA.exe, YENILE.bat, yenile.ps1, files.txt-dəki `app/` faylları.
  Yığma: `cd launcher && ./build-setup.sh` (versiya APP_VERSION-dan, payload sonra təmizlənir; `setup/payload/` gitignore-dadır).
  Quraşdırır: `%LOCALAPPDATA%\Programs\KASSA` (admin icazəsi lazım deyil), qısayollar iş masası + Start menyusu, Windows "Proqramlar"
  siyahısında (HKCU Uninstall, `uninstall.exe /uninstall`). Silinəndə `ehtiyat\` və `%APPDATA%\KASSA` məlumatı qalır. KASSA açıqdırsa bağlamağı xahiş edir.
  Hər dəyişiklikdə Setup-ı yenidən yığmaq **vacib deyil** (quraşdırılandan sonra YENILE.bat yeniləyir), amma böyük versiyalarda yığmaq yaxşıdır.
  **Yeni kompüterdə buluda qoşulma** (`cloudAdopt()`): yerli məlumatda satış/xərc/alış/zay/ödəniş yoxdursa (`pristineLocal()`), nümunə (SEED) buluda
  qatılmır — buluddakı məlumat götürülür (bulud boşdursa yerli göndərilir). Sınaq: `tests/cloud.js` 7-ci hissə.

- **🧹 Təzə quraşdırma təmiz açılır** (v0.44.0; sahibi iş kompüterində nümunə bölmələri, Leyla/Rəşad, itmiş PIN/kassir görüb qarışdı):
  exe-də `firstRun` → `cleanStart()` (yalnız Admin, materiallar boş, reseptlər boş) + `upgrade()`-dən sonra `cleanStartLate()`: köhnə nümunə bölmələri
  (foto, viz, skan, lam, kag) silinir, sıra ÇAP, Banner / Vinil, Sublim, Fiber Lazer, Kəsim Plotter, Poliqrafiya, Studiya; Studiyaya `st_kostyum` 🤵, `st_diger` 🖼️ free.
  Sınaqlarda nümunə məlumat lazımdırsa: `window.KASSA_SAMPLE=1` (users.js, cloud.js). Brauzerdə (smoke) SEED dəyişmir.
  Bulud qoşulmayıb və məlumat təmizdirsə banner: "👋 … ☁️ Buluda qoşulun" (`bancl`). Bulud bölməsində **⬇️ Buluddakı məlumatı götür** (`cltake`, təsdiqlə):
  ehtiyat nüsxə → `cloudAdopt()` (bu kompüterdəkini buludla əvəz edir). Adopt-dan sonra admin tapılmasa `startSession()`.
  Kassirlər/PIN cihazlar arası yalnız bulud ilə gəlir (Setup-a şəxsi məlumat qoyulmur — depo açıqdır).

- **🔄 Yenilə düyməsi** (v0.40.0, sahibinin istəyi): başlıqda versiyanın yanında `#btnUpd` (yalnız exe-də, `CAN_UPD` = `erpUpdate`+`erpLatest` var; telefonda yox).
  exe `erpLatest()` (`launcher/update.go`) GitHub raw index.html-dən APP_VERSION-u oxuyur — açılışdan 4 san. sonra və hər 3 saatdan bir; yeni versiya varsa
  düymə sarı "🔄 Yenilə v0.x". Basanda: yoxlayır → "ən son versiya var" / təsdiq ("✓ Bəli, … yenilə", 6 san.) → cari sifariş varsa yeniləmir →
  məlumatı yazır (push / erpSave), əməliyyat nüsxəsi, bulud vəziyyəti → `erpUpdate()`: `powershell -Command updateCommand(yenile.ps1)` yeni konsolda
  (CREATE_NEW_CONSOLE); yenile.ps1 KASSA-nı bağlayır, yeniləyir, yenidən açır; səhvdə pəncərə açıq qalır. Köhnə exe-lərdə düymə görünmür — bir dəfə YENILE.bat lazımdır.
  Sınaq: `node tests/update.js`.

- **Anbar sıfırlanıb (v0.12.1, `S.mig.anbarSifir`):** bütün materiallar silinib, bütün reseptlər boşdur
  (yuxarıda yazılan "1 vərəq A4" kimi reseptlər artıq yoxdur). Silmədən əvvəl ehtiyat nüsxə yazılıb.
  İstifadəçi "deyəndə" anbarı yenidən dolduracağıq və materialları düymələrə qoşacağıq.
  Bu köçürmə `upgrade()`-in **sonunda** qalmalıdır. Yeni quraşdırmada (`firstRun`) tətbiq olunmur.

- **🔍 Audit (v0.88.0, sahibinin istəyi)** — düzəldilənlər: (1) id-siz zay qeydləri (`rkey` = ts) sayımda eyni ms-də yazılanda buludda bir-birini əzirdi →
  hər zay `id:newId("w")`, köhnələrə deterministik `w<ts>_<mat>` (hər cihazda eyni); (2) Zay pəncərəsi kəsr qəbul etmirdi (`parseInt`) → `parseFloat`, vahid toast-da;
  (3) kassir (v0.61-dən `exp` icazəsi) istənilən xərci/mal alışını silə bilirdi → `canDelRec()`: admin hamısını, kassir yalnız bu gün öz yazdığını
  (xərc və alışda indi `worker` yazılır); (4) mal adları / satış sətri adları (kassirin qeydi) bəzi yerlərdə `esc`-siz innerHTML-ə gedirdi (chips, düymə şəbəkəsi,
  zay siyahısı, məhsul hesabatı, sayım) → `esc`; (5) kəsr qalıqlar (0.1 vərəq, 0.5 metr) `roundStock()` ilə 6 rəqəmə yuvarlanır, ekranda `fmtN`.

- **🔍 Audit 2-ci mərhələ (v0.88.1)**: (1) telefon serveri (`server.go`) — 6 rəqəmli kodu təxminlə tapmağa limit yox idi → IP üzrə 10 dəq-də 10 səhv → 429,
  10 dəq blok (`blocked/addFail`, test `TestPhoneBruteForceLimit`); (2) `yenile.ps1` — faylları yazmaq yarıda kəsilsə yarımçıq versiya qalırdı → geri qaytarma
  (`app.evvelki` + `KASSA.exe.evvelki`) və KASSA yenidən açılır; files.txt-də `..`/`:` yolları qadağan (PowerShell bu mühitdə işə salına bilmədi — sintaksis əl ilə yoxlanıb);
  (3) Setup `/uninstall` olduğu qovluğun HƏR ŞEYİNİ silirdi → yalnız `isKassaDir()` olanda və yalnız `kassaFiles` siyahısı; (4) "Nümunə məlumata qaytar" (bütün məlumatı SEED-lə əvəz,
  bulud ilə bütün cihazlara yayılırdı) exe/bulud/telefonda gizlədildi (yalnız brauzer nümayişində); (5) ehtiyat nüsxədən bərpada bulud qoşuludursa xəbərdarlıq.
  Yoxlanıb, problem yoxdur: `writeAtomic`, ehtiyat adları/silinməsi, `erpFetch` yalnız *.googleapis.com, KV adları, `read()` yol qoruması, WebView-də xarici link yoxdur,
  APK yalnız öz host-u, sw.js.
  v0.88.2: Firebase Spark limiti (gündə 50K oxuma; sahibinin konsolunda 21K/gün, +475%) — `cloudTick` ikinci pull yalnız push yazanda, interval kompüter 30 san, telefon 15 san
  (dəyişiklik olanda `cloudSoon` 1.5 san-da göndərir). Sahibinə Google hesabında 2 addımlı yoxlama (MFA) 24.11.2026-dək açmaq deyildi. Qeyd (düzəldilməyib): PIN izi FNV-dir (zəif, ciddi qoruma deyil); APK-da fayl seçmə/yükləmə (ehtiyat faylı) işləmir — APK yenidən yığılmalıdır
  (imza açarı yoxdur → yenidən quraşdırma); depo açıqdır (sirr yoxdur, amma satışdan əvvəl Private); Firebase Rules sahibi tərəfindən göstərildi (18.11.2026): `request.auth != null && request.auth.token.email == <sahibin e-poçtu>` — düzdür; Google hesabında 2 addımlı doğrulama aktivdir.

## İstifadəçinin məlumatını dəyişmək
Düymələr istifadəçinin kompüterindəki faylda saxlanır, `SEED`-i dəyişmək ona təsir etmir.
Mövcud məlumatı dəyişmək lazımdırsa, `upgrade()`-də birdəfəlik köçürmə yaz və `S.mig.<ad>` bayrağı qoy
(nümunə: `S.mig.capQrup`). Satışlara, anbara toxunma.

## Quruluş
- `app/index.html` — bütün proqram (ekranlar + məntiq, bir fayl, kitabxanasız)
- `app/fonts/` — Noto Sans (oflayn). `app/files.txt` — yeniləmənin yüklədiyi fayllar
- `launcher/` — Go + WebView2 başladıcı. `main.go` (yalnız Windows), `storage.go` (məlumat faylı, ehtiyat nüsxə)
- `KASSA.exe` (depo kökündə) — hazır başladıcı; yeniləmə onu buradan yükləyir
- `windows/YENILE.bat` + `yenile.ps1` — istifadəçi iki klik edir, files.txt-dəki hər şeyi (exe daxil, `../` ilə) və özünü yeniləyir
- Məlumat: `%APPDATA%\KASSA\data\kassa-data.json`. Ehtiyat: proqram qovluğunda `ehtiyat\` (hər əməliyyatdan sonra + gündəlik + əl ilə, növ üzrə ayrıca saxlanır)
- exe içində `window.erpLoad/erpSave/erpBackup/...` var (`NATIVE`); brauzerdə localStorage işlədilir

## Hər dəyişiklikdə qaydalar
1. `app/index.html`-də `APP_VERSION`-u artır (yeniləmə skripti versiyanı müqayisə edir).
2. Yeni fayl əlavə edirsənsə, `app/files.txt`-ə yaz.
3. Launcher dəyişibsə: `cd launcher && go test ./... && GOOS=windows GOARCH=amd64 CGO_ENABLED=0 go build -trimpath -ldflags "-H windowsgui -s -w" -o ../KASSA.exe .`
4. Testlər: `node tests/smoke.js` (brauzer), `node tests/native.js` (exe simulyasiyası), `node tests/users.js` (kassirlər + əməliyyat nüsxəsi)
   , `node tests/sync.js` (Wi-Fi telefon serveri; Go lazımdır) `node tests/cloud.js` (bulud + APK ilk açılışı) və `node tests/update.js` (Yenilə düyməsi) — hamısı OK olmalıdır.
5. Push-dan sonra yoxla: `https://raw.githubusercontent.com/signmasterezcad/kassa/main/app/index.html` yeni versiyanı verir (GitHub 5 dəqiqəyə qədər köhnəni göstərə bilər; yeni versiya görünənə qədər gözlə, sonra istifadəçiyə "hazırdır" de).
6. İstifadəçiyə **tam ZIP göndərmə** — `YENILE.bat` ilə yeniləsin. (Keçmişdə iki dəfə söz verib ZIP göndərmişik, bu, etimadı sarsıdıb.)

- **📄 PDF** (v1.32.0, sahibinin istəyi): Satış Tarixçəsində (`[data-pdf=hist]`, ödəniş sətrində) və Hesabat başlığında (`#btnPdf`, yalnız `mode==="rep"`) düymə.
  `makePdf()` ekrandakı `#hBody` / `#rbody`-nin təmiz surətini (`pdfClone`: xanalar → mətn, düymələr silinir, `.kpi` düymələri qutu olur, `details` açılır, `.rrange`/`.kback` çıxır)
  `#pdfArea`-ya qoyur və `window.print()` çağırır; `@media print`-də yalnız `#pdfArea` görünür (ağ fon). Fayl adı `document.title`-dan (məs. `Satis-tarixcesi-2026-12-06`).
  Kitabxana yoxdur — "PDF kimi saxla" çap pəncərəsindən seçilir.
- **🔍 Satış Tarixçəsində xidmət axtarışı** (v1.33.0, sahibinin istəyi): ödəniş sətrində `#hQ` (`hQ`, `openHist` təmizləyir, Esc silir). Seçilmiş dövrdə + ödəniş süzgəci ilə;
  `norm` ilə (ə/ş… hərfsiz), bütün sözlər sətir adında/`plain`/`base`/`note`-da (və ya işçi, müəssisə, endirim səbəbində) olmalıdır. Uyğun sətirlər `<mark>`; yuxarıda "🔍 … N satış tapıldı" + xidmət üzrə say
  (admin üçün sətir məbləği, endirimsiz). PDF axtarışı da yazır.

## Açıq məsələlər
- `YENILE.bat` Windows-da işləyir (istifadəçi v0.8.4-ə yenilənib, ekran şəklində görünür).
- WebView2 başladıcısının açılış sürəti Windows-da ölçülməyib.
- Google Disk-ə nüsxə — istifadəçi istəmədi. Setup iş kompüterində quraşdırıldı və işləyir; iş kompüteri v0.44.1-də linklə buluda qoşuldu (☁️ ✓, sahibi təsdiqlədi).
- Bulud real Firebase ilə işləyir (layihə `kassa-7bad5`, istifadəçi təsdiqlədi: kompüter + telefon sinxron). GitHub Pages açıqdır. Depo Private olsa, Pages pulsuz işləmir.
- APK 1.1 sahibinin telefonunda quraşdırıldı və buluda qoşuldu (26.11.2026, sahibi təsdiqlədi; əvvəl Firebase parolunu Authentication → Users-dən yenilədi). **Diqqət:** Firebase-də parolu dəyişmək bütün cihazların girişini (refresh token) ləğv edir → hər kompüterdə "Giriş vaxtı bitib" (TOKEN_EXPIRED) → ☁️ Bulud-dan yeni parolla yenidən daxil olmaq lazımdır (sahibinə izah olundu).
- Telefon Windows-da real Wi-Fi ilə hələ yoxlanmayıb (Firewall icazəsi, IP ünvanı).

## Brauzer versiyası (nümayiş üçün)
https://claude.ai/artifact/5TkmNrGWJuyNTRNZoXi5vA — `app/index.html`-dən `<head>` və `<body>` teqləri çıxarılıb dərc olunur.
