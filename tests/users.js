// Kassirlər, PIN ilə giriş, icazələr və hər əməliyyatdan sonra ehtiyat nüsxə: node tests/users.js
// exe mühiti (erpLoad/erpSave/erpBackup/erpBackupKinds...) Node yaddaşında təqlid olunur.
const { chromium } = require('playwright');
const path = require('path');
const fs = { data: '', backups: [] };
let n = 0;
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1366, height: 768 } });
  const ok = (c, m) => { console.log((c ? 'OK   ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
  const errs = [];
  const open = async () => {
    const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
    await p.addInitScript(() => { window.KASSA_SAMPLE = 1; }); // nümunə kassirlərlə (Leyla, Rəşad)
    await p.exposeFunction('erpLoad', () => fs.data);
    await p.exposeFunction('erpSave', j => { fs.data = j; });
    await p.exposeFunction('erpBackup', (j, kind) => { const k = ['avto', 'emel'].includes(kind) ? kind : 'el'; const name = `kassa-2026-11-09_10-00-${String(n++).padStart(2, '0')}-${k}.json`; fs.backups.unshift({ name, size: j.length, time: Date.now(), j }); return name; });
    await p.exposeFunction('erpBackupList', () => fs.backups.map(({ name, size, time }) => ({ name, size, time })));
    await p.exposeFunction('erpBackupKinds', () => ['avto', 'el', 'emel']);
    await p.exposeFunction('erpBackupRead', nm => fs.backups.find(x => x.name === nm).j);
    await p.exposeFunction('erpPaths', () => ({ data: 'C:\\data.json', backup: 'C:\\ehtiyat' }));
    await p.exposeFunction('erpOpenFolder', () => null);
    await p.goto('file://' + path.resolve('app/index.html'));
    await p.waitForTimeout(400);
    return p;
  };
  const kinds = k => fs.backups.filter(x => x.name.endsWith(`-${k}.json`)).length;
  const sellOne = async p => { await p.fill('#q', 'fincan termo'); await p.press('#q', 'Enter'); await p.click('#btnDone'); };

  // 1) Yeni quraşdırma: Admin PIN-siz → birbaşa açılır, işçilər kassirə çevrilib
  let p = await open();
  ok(await p.isHidden('#ovLogin'), 'admin PIN-i yoxdursa giriş ekranı çıxmır');
  ok((await p.textContent('#userName')).includes('Admin (admin)'), 'başlıqda: Admin (admin)');
  const d0 = JSON.parse(fs.data);
  ok(d0.users.length === 3 && d0.users.filter(u => u.role === 'admin').length === 1 && d0.users.find(u => u.name === 'Leyla').role === 'kassir', 'işçilər istifadəçiyə çevrildi: 1 admin + 2 kassir');
  ok(await p.isVisible('#btnSet') && await p.isVisible('#btnExp') && await p.isHidden('#btnEdit'), 'admin bütün düymələri görür (Düzəliş Ayarların içində)');

  // 2) Hər əməliyyatdan sonra nüsxə; dəyişiklik yoxdursa, yazılmır
  const e0 = kinds('emel');
  await sellOne(p); await p.waitForTimeout(2600);
  ok(kinds('emel') === e0 + 1, 'satışdan sonra "əməliyyat" nüsxəsi yarandı');
  ok(JSON.parse(fs.backups.find(x => x.name.endsWith('-emel.json')).j).data.sales.length === 1, 'nüsxədə yeni satış var');
  await sellOne(p); await sellOne(p); await p.waitForTimeout(2600);
  ok(kinds('emel') === e0 + 2, 'ard-arda 2 satış bir nüsxəyə yığıldı');
  await p.evaluate(() => save()); await p.waitForTimeout(2600);
  ok(kinds('emel') === e0 + 2, 'heç nə dəyişməyibsə, nüsxə yazılmır');

  // 3) Admin Kassirlər bölməsi: PIN qoyur, kassir əlavə edir, icazə verir
  await p.click('#btnSet'); await p.click('[data-rt=users]');
  ok((await p.textContent('#rbody')).includes('Admin üçün PIN qoyulmayıb'), 'admin PIN-siz: xəbərdarlıq görünür');
  const adminId = d0.users.find(u => u.role === 'admin').id, leyla = d0.users.find(u => u.name === 'Leyla').id;
  await p.fill(`#u_p_${adminId}`, '12'); await p.click(`[data-act=upin][data-id=${adminId}]`);
  ok((await p.textContent('#toast')).includes('4–6 rəqəm'), 'qısa PIN qəbul olunmur');
  await p.fill(`#u_p_${adminId}`, '1111'); await p.click(`[data-act=upin][data-id=${adminId}]`);
  ok(!(await p.textContent('#rbody')).includes('Admin üçün PIN qoyulmayıb'), 'admin PIN qoydu, xəbərdarlıq getdi');
  ok(!fs.data.includes('"1111"'), 'PIN faylda açıq yazılmır');
  await p.fill(`#u_p_${leyla}`, '2222'); await p.click(`[data-act=upin][data-id=${leyla}]`);
  await p.fill('#nu_name', 'leyla'); await p.click('[data-act=uadd]');
  ok((await p.textContent('#toast')).includes('artıq var'), 'eyni adlı ikinci işçi olmur');
  await p.fill('#nu_name', 'Nigar'); await p.fill('#nu_pin', '3333'); await p.click('[data-act=uadd]');
  const nigar = JSON.parse(fs.data).users.find(u => u.name === 'Nigar');
  ok(nigar && nigar.role === 'kassir' && nigar.perms.zay && nigar.perms.hist && !nigar.perms.cost, 'Nigar əlavə olundu: standart icazələr (zay, tarixçə)');
  await p.check(`[data-up="${nigar.id}"][data-k=reports]`);
  ok(JSON.parse(fs.data).users.find(u => u.id === nigar.id).perms.reports === 1, 'Nigar-a "günlük hesabat" icazəsi verildi');
  ok(await p.evaluate(() => [...document.querySelectorAll('.permh')].map(x => x.textContent).join('|').startsWith('🛒 Satış ekranı|🧾 Satış tarixçəsi|🗑️ Zay|📊 Hesabat')) && !(await p.$('[data-k=supp]')) && !(await p.$('[data-k=suppRep]')), 'v1.9.0: icazələr qruplara bölünüb, işləməyən 2 tədarükçü qutusu yoxdur');
  for (const k of ['rb_nagd', 'rb_kart', 'rb_nisye', 'rb_kassapul', 'rb_artiq', 'rb_zay']) await p.check(`[data-up="${nigar.id}"][data-k=${k}]`);
  ok(await p.locator(`[data-ur="${adminId}"]`).isDisabled() && !(await p.locator(`[data-act=udel][data-id="${adminId}"]`).count()), 'admin özünü silə və vəzifəsini dəyişə bilməz');
  await p.click('#ovRep [data-close]');

  // 4) Çıxış → giriş ekranı; səhv və düz PIN
  await p.click('#btnUser');
  ok(await p.isVisible('#ovLogin') && await p.locator('.utile').count() === 4, 'çıxış: giriş ekranında 4 işçi');
  await p.click(`[data-login="${leyla}"]`);
  await p.keyboard.type('9999'); await p.keyboard.press('Enter');
  ok((await p.textContent('.pinerr')).includes('səhvdir') && await p.isVisible('#ovLogin'), 'səhv PIN: girmir');
  await p.click('[data-pin="2"]'); await p.click('[data-pin="2"]'); await p.keyboard.type('22'); await p.click('[data-pin=go]');
  ok(await p.isHidden('#ovLogin') && (await p.textContent('#userName')).trim() === 'Leyla', 'düz PIN (ekran + klaviatura): Leyla girdi');
  // v0.91.0: kassir kassanı açmadan satış edə bilməz
  await p.waitForTimeout(500);
  ok(await p.isVisible('#ovKassa') && (await p.textContent('#kzBody')).includes('əvvəl kassanı'), 'Leyla girən kimi kassa açılışı özü çıxır (kassa bağlıdır)');
  await p.click('#ovKassa [data-close]');
  ok(await p.isVisible('#kzLockBar'), 'kassa açılmayıb: satış ekranında 🔒 xəbərdarlıq');
  await p.fill('#q', 'fincan termo'); await p.press('#q', 'Enter');
  ok(await p.isVisible('#ovKassa') && await p.evaluate(() => !order.length), 'kassa açılmadan məhsul əlavə olunmur — kassa pəncərəsi açılır');
  await p.fill('#kz_cnt', '50'); await p.click('[data-kz=open]');
  ok(await p.isHidden('#kzLockBar') && await p.evaluate(() => kzOpen()), 'Leyla kassanı açdı (50 ₼) — satış açıldı');
  ok(await p.evaluate(() => { S.kzReq = false; const r1 = !kzLocked(); S.kzReq = true; const r2 = kzLocked() === !kzOpen(); return r1 && r2; }), 'v1.2.0: açılış tələbi söndürüləndə kassir kilidlənmir');
  {const r = await p.evaluate(async () => {
    const saved = JSON.stringify(S.cash), td = dayKey(Date.now()); S.cash[td].log = [];
    CL.on = true; CL.cfg = {}; CL.pulled = false; kzWait = 0; kzSkip = ''; $('ovKassa').hidden = true; kzAuto();
    await new Promise(r => setTimeout(r, 1500)); const waited = $('ovKassa').hidden;
    S.kzReq = false; CL.pulled = true; await new Promise(r => setTimeout(r, 1300)); const noOpen = $('ovKassa').hidden;
    S.kzReq = undefined; kzAuto(); const shown = !$('ovKassa').hidden;
    S.kzReq = false; renderKzBtn(); const closed = $('ovKassa').hidden;
    delete S.kzReq; CL.on = false; CL.cfg = null; S.cash = JSON.parse(saved); renderKzBtn();
    return [waited, noOpen, shown, closed];
  });
  ok(r[0] && r[1], 'v1.8.1: bulud qoşuludursa kassa pəncərəsi buluddan ayar gələnə qədər gözləyir; "məcburi deyil" gəlsə açılmır');
  ok(r[2] && r[3], 'v1.8.1: pəncərə özü açılıb, sonra admin söndürdüyü xəbəri gəlib → pəncərə özü bağlanır');}
  ok(await p.evaluate(() => ['tip', 'payCard', 'paySplit', 'clearOrder'].every(k => me.perms[k] === 1)) && await p.isVisible('#payCard') && await p.isVisible('#btnTip'), 'v0.97.0: yeni kassirə Çay pulu, Kart, Nağd+Kart, Ləğv et icazələri standart açıq');
  await p.evaluate(() => { ['tip', 'payCard', 'paySplit', 'clearOrder'].forEach(k => me.perms[k] = 0); renderOrder(); });
  ok(await p.isHidden('#payCard') && await p.isHidden('#paySplit') && await p.isHidden('#btnClear') && await p.isHidden('#btnTip') && await p.isVisible('#payCash'), 'icazə götürüləndə Kart, Nağd+Kart, Ləğv et, Çay pulu gizlənir (Nağd qalır)');
  await p.evaluate(() => { ['tip', 'payCard', 'paySplit', 'clearOrder'].forEach(k => me.perms[k] = 1); renderOrder(); });

  // 5) Kassir: yalnız icazəli düymələr
  ok(await p.isVisible('#btnZay') && await p.isVisible('#btnHist'), 'Leyla: Zay və Tarixçə görünür');
  ok(await p.evaluate(() => !can('refund')), 'Leyla: Qaytar / Əvəzlə icazəsi standart bağlıdır');
  ok(await p.isHidden('#btnRep') && await p.isHidden('#btnSet') && await p.isVisible('#btnExp') && await p.isHidden('#btnEdit') && await p.isHidden('#today'), 'Leyla: Hesabat, Ayarlar, Düzəliş, günün cəmi gizlidir; Xərclər görünür (v0.61.0)');
  await sellOne(p);
  ok(JSON.parse(fs.data).sales.at(-1).worker === 'Leyla', 'satış Leyla-nın adına yazıldı');
  await p.click('#btnHist');
  ok(await p.locator('#hBody [data-h=ask]').count() === 0, 'Leyla satışı silə bilmir (Sil düyməsi yoxdur)');
  await p.click('#ovHist [data-close]');

  // 6) Nigar: günlük hesabat var, maya/mənfəət yoxdur
  await p.click('#btnUser'); await p.click(`[data-login="${nigar.id}"]`); await p.keyboard.type('3333'); await p.keyboard.press('Enter');
  ok(await p.isVisible('#btnRep') && await p.isHidden('#btnSet'), 'Nigar: Hesabat görünür, Ayarlar yox');
  await p.click('#btnRep');
  const tabs = await p.locator('#rbody [data-ks]').evaluateAll(b => b.map(x => x.dataset.ks));
  ok(tabs.join('|') === 'nağd|kart|borc|kassapul|artiq|zay', 'Nigar: Nağd, Kart, Nisyə, Artıq ödəmə, Zay qutuları (Xərclər, Anbar pulu, Mənfəət yox)');
  const rb = await p.textContent('#rbody');
  ok(rb.includes('Kassa') && !rb.includes('Satışdan qazanc') && !rb.includes('mayası'), 'Nigar: kassa görünür, maya və qazanc gizlidir');
  await p.click('#ovRep [data-close]');

  // 7) Yenidən açılış: admin PIN-i var → giriş ekranı; admin girir
  await p.close(); p = await open();
  ok(await p.isVisible('#ovLogin'), 'yenidən açılış: giriş ekranı çıxır');
  await p.click('#ovLogin', { position: { x: 5, y: 5 } });
  ok(await p.isVisible('#ovLogin'), 'giriş ekranı kənara basmaqla bağlanmır');
  await p.keyboard.press('Space'); await p.keyboard.press('Space');
  ok(JSON.parse(fs.data).sales.length === 4, 'giriş ekranında Space ilə satış olmur');
  await p.click(`[data-login="${adminId}"]`); await p.keyboard.type('1111'); await p.keyboard.press('Enter');
  ok(await p.isHidden('#ovLogin') && await p.isVisible('#btnSet'), 'admin PIN ilə girdi, hər şey görünür');
  await p.click('#btnSet'); await p.click('[data-rt=users]');
  await p.click(`[data-act=udel][data-id="${nigar.id}"]`); await p.click(`[data-act=udel][data-id="${nigar.id}"]`);
  ok(!JSON.parse(fs.data).users.some(u => u.id === nigar.id), 'admin kassiri sildi (iki addımla)');
  await p.click('[data-rt=backup]'); await p.waitForSelector('#blist table');
  ok((await p.textContent('#rbody')).includes('hər əməliyyatdan sonra') && (await p.textContent('#blist')).includes('əməliyyatdan sonra'), 'ehtiyat bölməsi: yeni qayda izah olunur, növ göstərilir');
  await p.click('[data-act=bkind][data-k=avto]');
  ok(await p.locator('#blist tr').count() === kinds('avto') + 1, 'süzgəc: yalnız gündəlik nüsxələr');

  await p.click('#ovRep [data-close]');

  // 8) 🚚 Tədarükçü: kassir yazır, xərclərə düşür, admin aylıq hesabatı görür
  ok(JSON.parse(fs.data).suppliers.map(x => x.name).join('|') === 'Samir Foto|Vəfa Foto|Samir Banner', 'v0.93.0: 3 tədarükçü (Şamil Vinetka silindi)');
  await p.click('#btnUser'); await p.click(`[data-login="${leyla}"]`); await p.keyboard.type('2222'); await p.keyboard.press('Enter');
  ok(await p.isHidden('#btnSupp') && await p.isVisible('#btnExp'), 'v0.93.0: soldakı 🚚 Tədarükçü düyməsi yoxdur, 💸 Xərclər görünür');
  await p.evaluate(() => openSupp());
  ok(await p.locator('#stabs .tab').count() === 0 && await p.locator('.stile').count() === 3, 'Leyla: yalnız alış yazmaq (hesabat tabı yoxdur), 3 tədarükçü');
  await p.click('.stile:has-text("Samir Foto")'); await p.click('[data-s=save]');
  ok((await p.textContent('#toast')).includes('məbləği yazın'), 'məbləğsiz yazılmır');
  await p.fill('#sl_s_0', '45.5'); await p.click('[data-s=save]');
  ok((await p.textContent('#toast')).includes('Malın adını'), 'malın adı olmadan yazılmır');
  await p.fill('#sl_n_0', 'Foto kağız 10x15'); await p.fill('#sl_q_0', '100'); await p.fill('#sl_s_0', '40');
  await p.click('[data-s=ladd]'); await p.fill('#sl_n_1', 'Çərçivə'); await p.fill('#sl_q_1', '1'); await p.fill('#sl_s_1', '5.5');
  ok((await p.textContent('#s_tot')).startsWith('45.50') && (await p.textContent('#sl_u_0')).includes('0.40'), 'cəmi özü hesablanır (45.50), 1 ədədin qiyməti görünür (0.40)');
  await p.press('#sl_s_1', 'Enter');
  await p.click('.stile:has-text("Samir Banner")'); await p.fill('#sl_n_0', 'Vinetka'); await p.fill('#sl_s_0', '20'); await p.click('[data-s=pay][data-p=kart]'); await p.click('[data-s=save]');
  const ex = JSON.parse(fs.data).expenses.filter(x => x.supp);
  ok(ex.length === 2 && ex[0].cat === 'Samir Foto' && ex[0].amount === 45.5 && ex[0].pay === 'nağd' && ex[0].worker === 'Leyla' && ex[1].pay === 'kart' && ex[0].lines.length === 2 && ex[0].note.includes('Foto kağız 10x15 ×100'), 'alışlar xərclərə tədarükçünün adı ilə düşdü (kim yazıb, ödəniş)');
  ok((await p.textContent('#suppBody')).includes('Foto kağız 10x15 ×100') && await p.locator('#suppBody [data-s=ask]').count() === 2, 'bu günün siyahısı, Leyla öz yazdığını silə bilər');
  await p.click('#ovSupp [data-close]');
  await p.click('#btnUser'); await p.click(`[data-login="${adminId}"]`); await p.keyboard.type('1111'); await p.keyboard.press('Enter');
  await p.evaluate(() => openSupp()); await p.click('[data-s=tab][data-t=rep]');
  const sr = await p.textContent('#suppBody');
  ok(sr.includes('65.50') && sr.includes('45.50') && sr.includes('Samir Foto') && sr.includes('20.00'), 'admin: aylıq hesabat — cəmi 65.50, Samir Foto 45.50, Samir Banner 20.00');
  ok(sr.includes('nə alınıb') && sr.includes('Foto kağız 10x15') && sr.includes('Çərçivə'), 'aylıq hesabatda "nə alınıb" cədvəli (mal-mal)');
  await p.click('[data-s=tab][data-t=list]');
  await p.fill('[data-sn=sp1]', 'Samir Foto Studio'); await p.dispatchEvent('[data-sn=sp1]', 'change');
  ok(JSON.parse(fs.data).expenses.find(x => x.supp === 'sp1').cat === 'Samir Foto Studio', 'ad dəyişəndə keçmiş alış da yeni adla');
  await p.fill('#s_new', 'Kamran Kağız'); await p.click('[data-s=sadd]');
  ok(JSON.parse(fs.data).suppliers.length === 4, 'admin yeni tədarükçü əlavə etdi');
  await p.click('#ovSupp [data-close]');
  await p.click('#btnRep'); await p.evaluate(() => repGo('kassapul'));
  ok((await p.textContent('#rbody')).includes('45.50'), 'nağd alış kassa hesabından çıxılır (− Nağd digər xərclər 45.50)');
  await p.evaluate(() => repGo('xerc'));
  ok((await p.textContent('#rbody')).includes('Samir Foto Studio'), 'aylıq mənfəət hesabatında xərc növü kimi görünür');
  await p.click('#ovRep [data-close]');

  // 9) Nisyə: borc tədarükçünün adına yazılır, hissə-hissə ödənir
  await p.evaluate(() => openSupp()); await p.click('[data-s=tab][data-t=add]');
  await p.click('.stile:has-text("Vəfa Foto")'); await p.fill('#sl_n_0', 'Foto albom'); await p.fill('#sl_s_0', '100'); await p.click('[data-s=pay][data-p=nisyə]');
  ok((await p.textContent('#suppBody')).includes('borc Vəfa Foto adına'), 'nisyə seçiləndə izah çıxır');
  await p.click('[data-s=save]');
  await p.click('.stile:has-text("Vəfa Foto")'); await p.fill('#sl_n_0', 'Foto albom'); await p.fill('#sl_s_0', '50'); await p.click('[data-s=pay][data-p=nisyə]'); await p.click('[data-s=save]');
  ok((await p.textContent('#suppBadge')).includes('150.00') && await p.isVisible('#suppBadge'), 'başlıqda borc nişanı: 150.00 ₼');
  ok(!(await p.textContent('#stabs')).includes('Borclar'), 'Tədarükçü pəncərəsində Borclar tabı yoxdur (💳 Borclar-a köçüb)');
  await p.click('#ovSupp [data-close]'); await p.click('#btnCust'); await p.click('[data-c=tab][data-t=sdebt]');
  ok((await p.textContent('#cdBody')).includes('Borc: 150.00'), '💳 Borclar → Bizim borclarımız: Vəfa Foto 150.00');
  await p.fill('#dp_sp2', '200'); await p.click('[data-s=dpay][data-id=sp2][data-by=nağd]');
  ok((await p.textContent('#toast')).includes('Borcdan çox'), 'borcdan çox ödəmək olmur');
  await p.fill('#dp_sp2', '60'); await p.click('[data-s=dpay][data-id=sp2][data-by=nağd]');
  ok((await p.textContent('#toast')).includes('qalan borc 90.00') && (await p.textContent('#suppBadge')).includes('90.00'), 'hissəli ödəniş: 60 ödəndi, qalan 90');
  await p.click('[data-s=dpay][data-id=sp2][data-by=kart]');
  ok((await p.textContent('#toast')).includes('borc bağlandı') && await p.isHidden('#suppBadge'), 'qalanı kartla ödəndi: borc bağlandı, nişan getdi');
  await p.click('#ovCDebt [data-close]');
  await p.click('#btnRep'); await p.evaluate(() => repGo('suppdebt'));
  ok((await p.textContent('#rbody')).includes('Bizim borcumuz') && (await p.textContent('#rbody')).includes('Vəfa Foto'), 'Hesabat → 💳 Borclar: baxış (tədarükçü üzrə)');
  await p.click('#ovRep [data-close]');
  await p.click('#btnRep'); await p.evaluate(() => repGo('kassapul'));
  ok((await p.textContent('#rbody')).includes('60.00'), 'nağd borc ödənişi (60) kassadan çıxılır');
  await p.click('#ovRep [data-close]');
  const months = JSON.parse(fs.data).expenses.filter(x => x.supp === 'sp2' && x.pay === 'nisyə').reduce((a, x) => a + x.amount, 0);
  ok(months === 150, 'nisyə alışlar xərc kimi alış günündə sayılır (150)');
  await p.click('#btnUser'); await p.click(`[data-login="${leyla}"]`); await p.keyboard.type('2222'); await p.keyboard.press('Enter');
  await p.evaluate(() => openSupp());
  ok(!(await p.textContent('#stabs')).includes('Borclar') && await p.isHidden('#suppBadge'), 'Leyla: borc icazəsi yoxdur — Borclar tabı və nişan görünmür');
  await p.click('#ovSupp [data-close]');

  // 10) 🏢 Müəssisəyə borca satış (Leyla hələ girişdədir)
  await sellOne(p); // nağd satış kimi davam edir
  await p.fill('#q', 'fincan termo'); await p.press('#q', 'Enter');
  ok(await p.isVisible('#payDebt'), 'Leyla: "📝 Borca" düyməsi görünür');
  await p.click('#payDebt');
  ok(await p.isVisible('#ovCust'), 'Borca: müəssisə seçmə pəncərəsi açıldı');
  await p.fill('#c_new', '45 saylı məktəb'); await p.click('[data-c=new]');
  ok(await p.isHidden('#ovCust') && (await p.textContent('#custSel')).includes('45 saylı məktəb') && (await p.textContent('#btnDone')).includes('Nisyəyə yaz'), 'müəssisə seçildi, düymə "Borca yaz ✓"');
  await p.click('#btnDone');
  let sl = JSON.parse(fs.data).sales.at(-1);
  ok(sl.pay === 'borc' && sl.custName === '45 saylı məktəb' && sl.total === 10 && sl.worker === 'Leyla', 'satış məktəbin borcuna yazıldı (10 ₼)');
  ok((await p.textContent('#btnDone')).includes('Ödənildi') && await p.isHidden('#custSel'), 'satışdan sonra yenə nağd rejiminə qayıdır');
  await p.fill('#q', 'fincan sade'); await p.press('#q', 'Enter'); await p.click('#payDebt'); await p.click('.ctile:has-text("45 saylı məktəb")'); await p.click('#btnDone');
  ok(await p.isHidden('#btnCust'), 'Leyla: borclular bölməsi görünmür (icazə yoxdur)');
  await p.click('#btnUser'); await p.click(`[data-login="${adminId}"]`); await p.keyboard.type('1111'); await p.keyboard.press('Enter');
  ok((await p.textContent('#custBadge')).includes('18.00'), 'admin: başlıqda borclular nişanı 18.00 ₼');
  await p.click('#btnHist');
  ok((await p.textContent('#hBody')).includes('Nisyə: 45 saylı məktəb'), 'tarixçədə "📝 Borca: 45 saylı məktəb"');
  await p.click('#ovHist [data-hp=borc]');
  ok(await p.locator('#hBody tr').count() === 3, 'tarixçə süzgəci: yalnız borca satışlar (2)');
  await p.click('#ovHist [data-close]');
  await p.click('#btnCust');
  const cid = JSON.parse(fs.data).customers[0].id;
  ok((await p.textContent('#cdBody')).includes('Borc: 18.00'), 'Borclular: məktəbin borcu 18.00');
  await p.fill(`#cp_${cid}`, '10'); await p.click(`[data-c=cpay][data-id="${cid}"][data-by=nağd]`);
  ok((await p.textContent('#toast')).includes('qalan borc 8.00'), 'hissəli pul alındı: 10, qalan 8');
  await p.click('#ovCDebt [data-close]');
  await p.click('#btnRep'); await p.evaluate(() => repGo('kassapul'));
  const g = await p.textContent('#rbody');
  ok(g.includes('Borclulardan alınan nağd') && g.includes('10.00'), 'kassa: borcludan alınan 10 ₼ nağd əlavə olunur');
  await p.click('#ovRep [data-close]');
  await p.click('#btnHist'); await p.click('#ovHist [data-hp=borc]'); await p.click('#hBody [data-h=ask] >> nth=0'); await p.click('#hBody [data-h=del]');
  await p.waitForTimeout(400);
  ok(JSON.parse(fs.data).sales.filter(s => s.pay === 'borc').length === 1, 'admin borca satışı silə bilir (ödənişdən artıq deyilsə)');
  await p.click('#ovHist [data-close]');

  // 11) Samir Foto qiymət siyahısı: düyməyə bas → say → məbləğ özü
  await p.evaluate(() => openSupp()); await p.click('[data-s=tab][data-t=add]'); await p.click('.stile:has-text("Samir Foto")');
  ok(await p.locator('.plist button').count() === 7 && (await p.textContent('.plist')).includes('Foto 15x21') && (await p.textContent('.plist')).includes('0.45'), 'Samir Foto: 7 mallıq qiymət siyahısı (15x21 — 0.45)');
  await p.click('.plist button:has-text("Foto 10x15")'); await p.fill('#sl_q_0', '200'); await p.dispatchEvent('#sl_q_0', 'input');
  ok((await p.inputValue('#sl_s_0')) === '60.00', '10x15 × 200 = 60.00 (0.30-dan)');
  await p.click('.plist button:has-text("Foto 20x25")'); await p.click('.plist button:has-text("Foto 20x25")');
  ok((await p.inputValue('#sl_q_1')) === '2' && (await p.inputValue('#sl_s_1')) === '4.00' && (await p.textContent('#s_tot')).startsWith('64.00'), 'eyni mala iki dəfə basmaq sayı artırır: 20x25 × 2 = 4.00, cəmi 64.00');
  await p.click('[data-s=save]');
  ok(JSON.parse(fs.data).expenses.at(-1).note.startsWith('Foto 10x15 ×200, Foto 20x25 ×2'), 'alış mal-mal yazıldı');
  await p.click('[data-s=tab][data-t=list]'); await p.click('[data-s=pled][data-id=sp1]');
  await p.fill('[data-pp="sp1|pi1"]', '0.35'); await p.dispatchEvent('[data-pp="sp1|pi1"]', 'change');
  await p.fill('#pl_n', 'Foto 30x40'); await p.fill('#pl_p', '6'); await p.click('[data-s=pladd][data-id=sp1]');
  const sf = JSON.parse(fs.data).suppliers.find(x => x.id === 'sp1');
  ok(sf.items[0].price === 0.35 && sf.items.length === 8, 'admin qiyməti dəyişdi (0.35) və yeni mal əlavə etdi');
  await p.click('#ovSupp [data-close]');

  // 12) Foto: özümüz / Samir Foto — satış ayrı yazılır, aylıq hesabatda ayrılır
  await p.fill('#q', '15x21'); await p.press('#q', 'Enter');
  ok(await p.isVisible('#ovSrc'), 'axtarış + Enter: 15x21 üçün mənbə soruşulur');
  await p.keyboard.press('1');
  await p.fill('.line input', '10'); await p.dispatchEvent('.line input', 'change');
  await p.click('#qClear'); await p.fill('#q', '15x21'); await p.press('#q', 'Enter'); await p.keyboard.press('2');
  await p.fill('#lines .line:nth-child(2) input', '20'); await p.dispatchEvent('#lines .line:nth-child(2) input', 'change');
  await p.click('#btnDone');
  const ls = JSON.parse(fs.data).sales.at(-1).lines;
  ok(ls.length === 2 && !ls[0].from && ls[1].from === 'sp1' && ls[1].cost === 0 && Math.abs(ls[1].scost - 9) < 1e-9 && ls[1].sum === 20, 'satış: özümüz 10 əd + Samir 20 əd (alış 20×0.45=9, maya 0)');
  { const D = JSON.parse(fs.data), sid = D.sales.at(-1).id, ax = D.expenses.find(x => x.auto && x.sale === sid);
    ok(ax && ax.supp === 'sp1' && ax.pay === 'nisyə' && Math.abs(ax.amount - 9) < 1e-9 && ax.note.includes('×20'), 'v0.92.0: Samir Foto seçilən satış → Samir Foto-ya 9 ₼ nisyə borc avtomatik yazıldı'); }
  // v0.93.0: Vəfa Foto — ikinci tədarükçü, nağd ödənir
  ok(await p.evaluate(() => srcList(item('fk_1521')).map(x => x.sp.name).join('|') === 'Samir Foto Studio|Vəfa Foto'), '15x21: tədarükçülər Samir Foto və Vəfa Foto');
  await p.evaluate(() => { const v = S.suppliers.find(x => x.id === 'sp2'); v.items.find(y => y.name === 'Foto 15x21').price = 0.4; save(); });
  await p.click('#qClear'); await p.fill('#q', '15x21'); await p.press('#q', 'Enter');
  ok((await p.textContent('#srcBody')).includes('Vəfa Foto') && (await p.textContent('#srcBody')).includes('klaviatura: 3'), 'seçim pəncərəsində 3 düymə: Özümüz / Samir / Vəfa');
  await p.keyboard.press('3'); await p.click('#btnDone');
  { const D = JSON.parse(fs.data), sl = D.sales.at(-1), vx = D.expenses.find(x => x.auto && x.sale === sl.id);
    ok(sl.lines[0].from === 'sp2' && vx && vx.pay === 'alver' && Math.abs(vx.amount - 0.4) < 1e-9, 'Vəfa Foto satışı: alış 0.40 ₼ "öz cibimdən" xərc kimi yazıldı (borca da, kassaya da yox)'); }
  ok(await p.evaluate(() => { const d = dayKey(Date.now()), e1 = cashDay(d).exp; return S.expenses.some(x => x.pay === 'alver') && e1 === S.expenses.filter(x => dayKey(x.ts) === d && x.pay === 'nağd').reduce((a, x) => a + x.amount, 0); }), 'cibdən ödənən xərc kassa hesabından çıxılmır');
  await p.click('#btnRep'); await p.evaluate(() => repGo('suppdebt'));
  ok((await p.textContent('#rbody')).includes('Satışdan (avtomatik)'), 'Hesabat → 🚚 Bizim borclarımız: satışdan yazılan borc görünür');
  await p.click('#ovRep [data-close]');
  await p.click('#btnRep'); await p.evaluate(() => repGo('xerc'));
  const mr = await p.textContent('#rbody');
  ok(mr.includes('özümüz çap etdik') && mr.includes('Samir Foto Studio: satış') && mr.includes('11.00'), 'aylıq: Samir Foto-dan satış 20, alış qiyməti 9, qazanc 11');
  await p.evaluate(() => repGo('kassapul')); await p.evaluate(() => repGo('nağd'));
  ok((await p.textContent('#rbody')).includes('15x21 · 🚚 Samir Foto') && (await p.textContent('#rbody')).includes('15x21 · 🖨 özümüz'), 'Məhsul + mənfəət: 15x21 iki ayrı sətir');
  await p.click('#ovRep [data-close]');

  await p.evaluate(() => document.querySelectorAll('.ov').forEach(o => o.hidden = true));
  await p.click('#btnSet'); await p.click('[data-rt=supp]');
  ok((await p.textContent('#rbody')).includes('Samir Banner') && await p.locator('#rbody [data-sad=sp2]').inputValue() === 'alver' && await p.locator('#rbody [data-sad=sp4]').inputValue() === 'alver' && await p.locator('#rbody [data-sad=sp1]').inputValue() === 'nisyə', 'Ayarlar → 🚚 Tədarükçülər: Samir Foto borca, Vəfa və Samir Banner öz cibimdən');
  await p.click('#rbody [data-s=pled][data-id=sp2]');
  ok((await p.textContent('#rbody')).includes('alış qiymətləri'), 'Ayarlar-da 💲 Qiymətlər açılır');
  await p.click('#ovRep [data-close]');
  // 13) Banner / Vinil: m² ilə, qiymət hər sifarişdə; həmişə Samir Banner-dən
  const sb = JSON.parse(fs.data).suppliers.find(x => x.id === 'sp4');
  ok(sb.items.map(x => x.name + ':' + x.price).join('|') === 'Banner (1 m²):6|Vinil (1 m²):6', 'Samir Banner: Banner və Vinil 1 m² — 6 ₼');
  await p.fill('#q', 'banner'); await p.press('#q', 'Enter');
  ok(await p.isVisible('#ovM2') && await p.isHidden('#ovSrc'), 'Banner: ölçü/qiymət pəncərəsi açılır (Özümüz/Samir sualı yoxdur)');
  await p.click('[data-m2=add]');
  ok((await p.textContent('#toast')).includes('Ölçünü yazın'), 'ölçüsüz əlavə olunmur');
  await p.fill('#m2_w', '3'); await p.fill('#m2_h', '1,5');
  ok((await p.textContent('#m2_area')).includes('4,5 m²'), '3 × 1,5 = 4,5 m²');
  await p.fill('#m2_pm', '12');
  ok((await p.inputValue('#m2_tot')) === '54.00' && (await p.textContent('#m2_sum')).includes('27.00') && (await p.textContent('#m2_sum')).includes('27.00 ₼'), '1 m² 12 → cəmi 54; Samir: 4,5 × 6 = 27, qazanc 27');
  await p.fill('#m2_tot', '50');
  ok((await p.inputValue('#m2_pm')) === '11.11', 'cəmi 50 yazanda 1 m² qiyməti özü: 11.11');
  await p.keyboard.press('Enter');
  ok(await p.isHidden('#ovM2') && (await p.textContent('#lines')).includes('3 × 1,5 m (4,5 m²)') && (await p.textContent('#total')).startsWith('50.00'), 'sifarişdə: Banner 3 × 1,5 m (4,5 m²) — 50.00');
  await p.click('#qClear'); await p.fill('#q', 'vinil'); await p.press('#q', 'Enter');
  ok((await p.textContent('#m2t')).includes('Vinil'), 'axtarış "vinil" + Enter: Vinil açılır (Banner yox)');
  await p.click('[data-m2=mode][data-k=a]'); await p.fill('#m2_a', '2'); await p.fill('#m2_n', '3'); await p.fill('#m2_pm', '10'); await p.click('[data-m2=add]');
  ok((await p.textContent('#total')).startsWith('110.00'), 'Vinil 2 m² × 3 ədəd × 10 = 60; cəmi 110');
  await p.click('#btnDone');
  const bl = JSON.parse(fs.data).sales.at(-1).lines;
  ok(bl[0].from === 'sp4' && bl[0].cost === 0 && bl[0].scost === 27 && bl[0].sum === 50 && bl[1].m2 === 6 && bl[1].scost === 36, 'satış: Samir Banner işi, alış dəyəri (27 və 36), maya 0');
  await p.click('#btnRep'); await p.evaluate(() => repGo('xerc'));
  const br = await p.textContent('#rbody');
  ok(br.includes('Samir Banner: satış') && br.includes('110.00') && br.includes('47.00') && br.includes('Banner (m²)'), 'aylıq: Samir Banner satış 110, qazanc 47, Banner (m²) sətri');
  await p.click('#ovRep [data-close]');

  // v1.9.0: bütün funksiyalar ayrıca icazə ilə
  {const r = await p.evaluate(() => {
    const sv = me, out = {};
    S.users.push({ id: 'uMig', name: 'Köhnə Kassir', role: 'kassir', perms: { reports: 1, cost: 1, delSale: 1, exp: 1, stock: 1 } }); upgrade();
    const P = S.users.find(u => u.id === 'uMig').perms;
    out.mig = ['rb_nagd', 'rb_kart', 'rb_nisye', 'rb_kassapul', 'rb_artiq', 'rb_zay', 'rb_xerc', 'rb_anbarpul', 'rb_menfeet', 'payEdit', 'expBuy', 'expOther', 'expDebt', 'expDel', 'stockMat', 'free', 'kassa', 'upd'].every(k => P[k] === 1) && P._v2 === 1 && !P.exp;
    S.users = S.users.filter(u => u.id !== 'uMig');
    me = { id: 'kz', name: 'Boş Kassir', role: 'kassir', perms: {} }; applyPerms();
    order = []; tapItem('pq_xidmet'); out.free = !order.length && $('ovM2').hidden && $('toast').textContent.includes('icazəniz yoxdur');
    out.kassa = !kzLocked() && $('btnKassa').hidden;
    out.btns = $('btnExp').hidden && $('btnStock').hidden && $('btnRep').hidden;
    me = { id: 'kz', name: 'Boş Kassir', role: 'kassir', perms: { expOther: 1 } }; applyPerms(); openExp();
    out.exp = etab === 'other' && document.querySelectorAll('#etabs .tab').length === 1; $('ovExp').hidden = true;
    me.perms = { stock: 1 }; out.stock = stockTabs().map(x => x[0]).join() === 'anbar,low';
    me.perms = { rb_xerc: 1 }; applyPerms(); out.rep = !$('btnRep').hidden; mode = 'rep'; kSub = ''; renderRep();
    out.repBoxes = [...document.querySelectorAll('#rbody [data-ks]')].map(x => x.dataset.ks).join() === 'xerc' && !document.querySelector('#rbody .kpi.hero');
    me = sv; applyPerms(); return out;
  });
  ok(r.mig, 'v1.9.0: köhnə kassirin icazələri yeni qutulara köçür (heç nə itmir), köhnə "exp" silinir');
  ok(r.free && r.kassa && r.btns, 'v1.9.0: icazəsi olmayan kassir: sərbəst qiymətli düymə satılmır, Kassa düyməsi yox və kilidlənmir, Xərclər/Anbar/Hesabat yox');
  ok(r.exp && r.stock, 'v1.9.0: Xərclər yalnız icazəli tab (Digər xərclər), Anbar: Materiallar tabı ayrıca icazə ilə');
  ok(r.rep && r.repBoxes, 'v1.9.0: yalnız "Xərclər" qutusu icazəlidirsə Hesabatda yalnız o qutu görünür');}

  // v1.10.1 audit
  {const r = await p.evaluate(() => {
    const out = {}, it = S.items.find(i => !i.group && !i.free && !i.area && i.tiers.some(t => +t[1]));
    order = []; addItem(it.id, 1); const c = S.customers[0] || addCust('Audit MMC'); ordCust = c.id; pay = 'borc'; renderOrder();
    document.getElementById('btnClear').click(); out.clear = pay === 'nağd' && ordCust === null && !order.length;
    const n = S.sales.length; order = []; finishSale(); out.empty = S.sales.length === n;
    const M = S.materials[0], st = M.stock, co = M.cost; S.purchases.push({ id: 'puA', ts: Date.now(), supplier: '', pay: 'nağd', paid: false, worker: curName(), lines: [{ mat: M.id, name: M.name, qty: M.stock + 5, total: 10 }], total: 10 });
    M.stock += 0; deletePurchase('puA'); out.cost = Number.isFinite(M.cost); M.stock = st; M.cost = co;
    return out;
  });
  ok(r.clear, 'v1.10.1: "Sifarişi ləğv et" Nisyə müştərisini və ödəniş növünü də sıfırlayır');
  ok(r.empty, 'v1.10.1: boş sifarişdə satış yazılmır');
  ok(r.cost, 'v1.10.1: köhnə alış (əvvəlki maya yazılmayıb) silinəndə maya pozulmur');}

  // v1.10.2: yeni xərc növü "Növ" siyahısının yanında
  await p.evaluate(() => { document.querySelectorAll('.ov').forEach(o => o.hidden = true); openExp(); etab = 'other'; renderExp(); });
  await p.click('[data-x=xcatnew]'); await p.fill('#x_newcat', 'Sifarişli çərçivə'); await p.keyboard.press('Enter');
  ok(await p.evaluate(() => S.expCats.includes('Sifarişli çərçivə') && $('x_cat').value === 'Sifarişli çərçivə' && !$('x_newcat')), 'v1.10.2: "＋ Yeni növ" ilə əlavə olunur və seçilir');
  await p.evaluate(() => document.querySelectorAll('.ov').forEach(o => o.hidden = true));

  // v1.10.3: xərc növünün adını dəyişmək / silmək (admin)
  await p.evaluate(() => { document.querySelectorAll('.ov').forEach(o => o.hidden = true); S.expCats.splice(S.expCats.length - 1, 0, '50x70 Sadə Yastı Qara');
    S.expenses.push({ id: 'xRen', ts: Date.now(), cat: '50x70 Sadə Yastı Qara', amount: 7, pay: 'nağd', note: '', rec: null, worker: curName() });
    openExp(); etab = 'other'; ed.cat = '50x70 Sadə Yastı Qara'; renderExp(); });
  await p.click('[data-x=xcatren]'); await p.fill('#x_newcat', 'Sifarişli çərçivə 2'); await p.keyboard.press('Enter');
  ok(await p.evaluate(() => S.expCats.includes('Sifarişli çərçivə 2') && !S.expCats.includes('50x70 Sadə Yastı Qara') && S.expenses.find(x => x.id === 'xRen').cat === 'Sifarişli çərçivə 2'), 'v1.10.3: növün adı dəyişdi, köhnə xərc də yeni adla');
  await p.click('[data-x=xcatdel]');
  ok(await p.evaluate(() => S.expCats.includes('Sifarişli çərçivə 2')) && (await p.textContent('#toast')).includes('silmək olmaz'), 'v1.10.3: xərc yazılmış növ silinmir');
  await p.evaluate(() => { S.expCats.splice(S.expCats.length - 1, 0, 'Boş növ'); ed.cat = 'Boş növ'; renderExp(); });
  await p.click('[data-x=xcatdel]'); await p.click('[data-x=xcatdel]');
  ok(await p.evaluate(() => !S.expCats.includes('Boş növ')), 'v1.10.3: boş növ iki kliklə silinir');
  await p.evaluate(() => { ed.cat = 'Digər'; renderExp(); });
  ok(!(await p.$('[data-x=xcatren]')), 'v1.10.3: "Digər" növünü dəyişmək olmur');
  await p.evaluate(() => { S.expenses = S.expenses.filter(x => x.id !== 'xRen'); S.expCats = S.expCats.filter(c => c !== 'Sifarişli çərçivə 2'); document.querySelectorAll('.ov').forEach(o => o.hidden = true); });

  // v1.10.5: növ seçiləndə siyahı yenidən çəkilmir (Windows-da açıq siyahıda seçim itirdi)
  await p.evaluate(() => { document.querySelectorAll('.ov').forEach(o => o.hidden = true); S.expCats.splice(S.expCats.length - 1, 0, '50x70 Çərçivə (Sadə Yastı Qara)'); openExp(); etab = 'other'; ed.cat = 'Maaş'; renderExp(); $('x_cat').dataset.mark = '1'; });
  await p.selectOption('#x_cat', '50x70 Çərçivə (Sadə Yastı Qara)');
  ok(await p.evaluate(() => ed.cat === '50x70 Çərçivə (Sadə Yastı Qara)' && $('x_cat').dataset.mark === '1' && !!document.querySelector('[data-x=xcatren]')), 'v1.10.5: növ seçilir, siyahı yerində qalır, Adını dəyiş düyməsi görünür');
  await p.fill('#x_amt', '105'); await p.click('[data-x=xsave]');
  ok(await p.evaluate(() => S.expenses.some(x => x.cat === '50x70 Çərçivə (Sadə Yastı Qara)' && x.amount === 105)), 'v1.10.5: xərc seçilən növlə yazılır');
  await p.evaluate(() => { S.expenses = S.expenses.filter(x => x.cat !== '50x70 Çərçivə (Sadə Yastı Qara)'); S.expCats = S.expCats.filter(c => c !== '50x70 Çərçivə (Sadə Yastı Qara)'); document.querySelectorAll('.ov').forEach(o => o.hidden = true); });

  // v1.10.6: adında iki boşluq olan növ (sahibinin videosu: Sil basanda siyahı "Maaş"a qayıdırdı)
  {const r = await p.evaluate(() => { document.querySelectorAll('.ov').forEach(o => o.hidden = true);
    S.expCats.splice(S.expCats.length - 1, 0, 'Test  İki Boşluq '); S.expenses.push({ id: 'xWs', ts: Date.now(), cat: 'Test  İki Boşluq ', amount: 1, pay: 'nağd', note: '', rec: null });
    openExp(); etab = 'other'; ed.cat = 'Test  İki Boşluq '; renderExp(); const shown = $('x_cat').value === ed.cat;
    delete S.mig.expCatWs; upgrade(); const clean = S.expCats.includes('Test İki Boşluq') && S.expenses.find(x => x.id === 'xWs').cat === 'Test İki Boşluq';
    S.expenses = S.expenses.filter(x => x.id !== 'xWs'); S.expCats = S.expCats.filter(c => c !== 'Test İki Boşluq'); document.querySelectorAll('.ov').forEach(o => o.hidden = true);
    return shown && clean; });
  ok(r, 'v1.10.6: artıq boşluqlu növ siyahıda düz seçilir; köhnə adlar bir dəfə təmizlənir');}

  // v1.11.0: "👛 Öz cibimdən" → "🏪 Ümumi alverdən" (pay:"alver"), Hesabat qutusu 🏪 Alver və xərclər
  {const r = await p.evaluate(() => { document.querySelectorAll('.ov').forEach(o => o.hidden = true);
    const bak = JSON.stringify({sales: S.sales, expenses: S.expenses, purchases: S.purchases, suppPays: S.suppPays, custPays: S.custPays});
    S.expenses.push({ id: 'xCib', ts: Date.now(), cat: 'Digər', amount: 7, pay: 'cib', note: 'köhnə', rec: null });
    delete S.mig.cibToAlver; upgrade(); const mig = S.expenses.find(x => x.id === 'xCib').pay === 'alver';
    openExp(); etab = 'other'; ed = null; renderExp(); const defAlver = ed.pay === 'alver';
    const btn = !!document.querySelector('#ovExp [data-x][data-v="alver"], #ovExp [data-p="alver"], #ovExp [data-pay="alver"]') || /Ümumi alverdən/.test($('ovExp').textContent);
    const noCib = !/Öz cibimdən/.test($('ovExp').textContent);
    document.querySelectorAll('.ov').forEach(o => o.hidden = true);
    const now = Date.now(); S.sales = [{ id: 'sA', ts: now, pay: 'nağd', total: 100, sub: 100, lines: [] }, { id: 'sB', ts: now, pay: 'kart', total: 50, sub: 50, lines: [] }];
    S.expenses = [{ id: 'e1', ts: now, cat: 'İcarə', amount: 30, pay: 'alver' }, { id: 'e2', ts: now, cat: 'Digər', amount: 5, pay: 'nisyə' }];
    S.purchases = [{ id: 'p1', ts: now, supplier: 'X', pay: 'alver', total: 20, lines: [{ name: 'Çərçivə', qty: 2 }] }]; S.suppPays = [{ id: 'y1', supp: 'sp1', ts: now, amount: 10, by: 'alver' }]; S.custPays = [];
    mode = 'rep'; rtab = 'kassa'; kSub = ''; $('ovRep').hidden = false; rrSet('today'); repGo('alver'); const txt = $('rbody').textContent;
    const ok2 = /150[.,]00 ₼/.test(txt) && /60[.,]00 ₼/.test(txt) && /90[.,]00 ₼/.test(txt) && /İcarə/.test(txt) && /Mal alışı/.test(txt);
    const cashOk = cashDay(dayKey(now)).exp === 0 && cashDay(dayKey(now)).purch === 0;
    repGo(''); document.querySelectorAll('.ov').forEach(o => o.hidden = true);
    Object.assign(S, JSON.parse(bak)); return [mig, btn, noCib, defAlver, ok2, cashOk]; });
  ok(r.every(Boolean), 'v1.11.0: cib→alver köçürmə, düymə, Alver və xərclər hesabatı (150 alver − 60 = 90), kassaya toxunmur ' + JSON.stringify(r));}

  // v1.11.1: Vəfa Foto qiymətləri, 30x40/30x42/30x45 Vəfa-ya qoşulur
  ok(await p.evaluate(() => { const vf = S.suppliers.find(x => x.id === 'sp2'); if (!vf) return true; const pr = n => vf.items.find(y => y.name.includes(n))?.price;
    const b = S.items.find(i => i.parent === 'g_foto' && i.name.includes('30x42')); return pr('10x15') === 0.4 && pr('25x38') === 3 && pr('30x45') === 5 && pr('25x30') === 3 && (!b || srcFind(b, vf.id)?.si?.price === 4.5); }), 'v1.11.1: Vəfa Foto qiymətləri yazıldı, 30x42 düyməsi Vəfa-ya qoşuldu');
  ok(await p.evaluate(() => { const it = S.items.find(i => i.parent === 'g_foto' && i.name === '25x30'); return !S.items.some(i => i.id === 'g_foto') || (it && it.tiers[0][1] === 6 && srcList(it).map(x => x.sp.id + ':' + x.si?.price).join(',') === 'sp1:4,sp2:3'); }), 'v1.11.3: Foto Kağızlar-da 25x30 — 6 ₼, Samir 4 / Vəfa 3');
  // v1.12.0: kassir başlıqda öz faizini görür (icazə myComm + İşçi faizi siyahısında)
  {const r = await p.evaluate(() => { const bakU = JSON.stringify(S.users), bakC = JSON.stringify(S.comm || null), bakS = S.sales.length, meB = me;
    S.users.push({ id: 'kF1', name: 'Faiz1', role: 'kassir', perms: { ...KASSIR_DEFAULT } }, { id: 'kF2', name: 'Faiz2', role: 'kassir', perms: { ...KASSIR_DEFAULT } });
    S.comm = { users: ['kF1', 'kF2'], rates: {} }; S.kzReq = false; me = S.users.find(u => u.id === 'kF1');
    const off = myCommMonth() === null; me.perms.myComm = 1; const v0 = myCommMonth().v;
    S.sales.push({ id: 'sF', ts: Date.now(), pay: 'nağd', total: 20, sub: 20, lines: [{ id: 'a4s_100', q: 40, sum: 20 }] });
    const v1 = myCommMonth().v; applyPerms(); renderAll(); const shown = /Faizim/.test($('today').textContent) && !$('today').hidden;
    S.sales = S.sales.filter(x => x.id !== 'sF'); S.users = JSON.parse(bakU); S.comm = JSON.parse(bakC); me = meB; applyPerms(); renderAll();
    return [off, Math.abs(v1 - v0 - 0.5) < 1e-9, shown]; });
  ok(r.every(Boolean), 'v1.12.0: icazəsiz görünmür; 20 ₼ × 5% / 2 işçi = +0.50 ₼; başlıqda görünür ' + JSON.stringify(r));}
  // v1.13.0: Sadə CV 3 / Müasir CV 5, satışda 1 vərəq A4 80 qram
  {const r = await p.evaluate(() => { const bakM = JSON.stringify(S.materials), bakI = JSON.stringify(S.items), bakS = S.sales.length; S.kzReq = false;
    const a = S.items.find(i => i.id === 'pq_cv_sade'), b = S.items.find(i => i.id === 'pq_cv_muasir'); if (!a || !b) return ['yox'];
    S.items.filter(i => i.id.startsWith('pq_cv')).forEach(i => i.recipe = []); const m = { id: 'mA4t', name: 'A4 Sadə 80 qram', unit: 'vərəq', stock: 100, cost: 0.011, min: 0 }; S.materials.push(m); upgrade();
    order = []; addItem('pq_cv_sade', 1); addItem('pq_cv_muasir', 2); pay = 'nağd'; finishSale(); const st = S.materials.find(x => x.id === 'mA4t').stock, tot = S.sales.at(-1).total;
    S.sales.length = bakS; S.materials = JSON.parse(bakM); S.items = JSON.parse(bakI); return [a.tiers[0][1] === 3 && b.tiers[0][1] === 5, st === 97, tot === 13]; });
  ok(r.every(x => x === true), 'v1.13.0: Sadə CV 3 / Müasir CV 5, 3 CV = 3 vərəq A4 silindi, cəmi 13 ' + JSON.stringify(r));}
  // v1.14.0: A3 Sadə kağızı A3 düymələrinə 1 vərəq, laminasiya A3 plyonkası qoşulmur
  {const r = await p.evaluate(() => { const bakM = JSON.stringify(S.materials), bakI = JSON.stringify(S.items), bakS = S.sales.length; S.kzReq = false;
    const ids = S.items.filter(i => i.parent === 'g_a3' && !i.group).map(i => i.id); if (!ids.length) return ['yox'];
    S.items.filter(i => i.parent === 'g_a3').forEach(i => i.recipe = []);
    S.materials.push({ id: 'mA3t', name: 'A3 Sadə', unit: 'vərəq', stock: 50, cost: 0.05, min: 0 }, { id: 'mLA3', name: 'Laminasiya A3 plyonka', unit: 'ədəd', stock: 10, cost: 0.2, min: 0 }); upgrade();
    order = []; ids.forEach(id => addItem(id, 2)); pay = 'nağd'; finishSale();
    const st = S.materials.find(x => x.id === 'mA3t').stock, lam = S.items.filter(i => i.parent === 'g_a3').some(i => i.recipe.some(([m]) => m === 'mLA3'));
    S.sales.length = bakS; S.materials = JSON.parse(bakM); S.items = JSON.parse(bakI); return [st === 50 - 2 * ids.length, !lam]; });
  ok(r.every(x => x === true), 'v1.14.0: A3 düymələri satılanda A3 Sadə kağızı silinir, A3 plyonka qoşulmur ' + JSON.stringify(r));}
  // v1.15.0: admin üçün göstərici çarx (satış − xərclər = xalis mənfəət), kassirdə fotoaparat
  {const r = await p.evaluate(() => { document.querySelectorAll('.ov').forEach(o => o.hidden = true); const meB = me, bS = S.sales.length, bE = S.expenses.length;
    me = S.users.find(u => u.role === 'admin'); const w0 = wheelStats();
    S.sales.push({ id: 'wT', ts: Date.now(), pay: 'nağd', total: 100, sub: 100, lines: [{ id: 'x', q: 1, sum: 100, cost: 30 }] }); S.expenses.push({ id: 'wX', ts: Date.now(), cat: 'Digər', amount: 20, pay: 'alver' });
    const w1 = wheelStats(); renderAll(); const adm = !$('wheel').hidden && $('camImg').hidden;
    const k = S.users.find(u => u.role !== 'admin'); let kas = true; if (k) { me = k; renderAll(); kas = $('wheel').hidden && !$('camImg').hidden; }
    S.sales.length = bS; S.expenses.length = bE; me = meB; renderAll();
    return [Math.abs((w1.sales - w0.sales) - 100) < 1e-9, Math.abs((w1.spent - w0.spent) - 50) < 1e-9, Math.abs(w1.net - (w1.sales - w1.spent)) < 1e-9, adm, kas]; });
  ok(r.every(Boolean), 'v1.15.0: çarx — satış +100, xərclər +50 (maya 30 + xərc 20), xalis = satış − xərclər; admin görür, kassir yox ' + JSON.stringify(r));}
  // v1.16.0: Sublim → Maqnit qrupu, 4 maqnit düyməsi (v1.16.1), anbardan 1 ədəd
  {const r = await p.evaluate(() => { const bM = JSON.stringify(S.materials), bI = JSON.stringify(S.items), bS = S.sales.length; S.kzReq = false;
    const g = S.items.find(i => i.id === 'g_maqnit'), it = S.items.find(i => i.id === 'mq_7575'); if (!g || !it) return ['yox'];
    it.recipe = []; S.materials.push({ id: 'mMq', name: 'Maqnit Kvadrat 75x75', unit: 'ədəd', stock: 20, cost: 0.8, min: 0 }, { id: 'mMu', name: 'Maqnit Sublim Ürək', unit: 'ədəd', stock: 5, cost: 1, min: 0 }); upgrade();
    order = []; addItem('mq_7575', 3); pay = 'nağd'; finishSale(); const st = S.materials.find(x => x.id === 'mMq').stock, tot = S.sales.at(-1).total;
    const names = S.items.filter(i => i.parent === 'g_maqnit').map(i => i.name + ':' + i.tiers[0][1]).join('|'), urek = S.items.find(i => i.id === 'mq_urek').recipe.map(r => r[0]).join();
    S.sales.length = bS; S.materials = JSON.parse(bM); S.items = JSON.parse(bI); return [g.group === 1, it.parent === 'g_maqnit', st === 17, tot === 7.5, names === 'Maqnit Sublim Ürək 95x100:3|Maqnit Sublim Ürək 75x75:2.5|Maqnit Sublim Yumru 75x75:2.5|Maqnit Sublim Kvadrat 75x75:2.5|Maqnit Sublim Düzbucaq 55x90:3|Soyuducu M:1', urek === 'mMu']; });
  ok(r.every(x => x === true), 'v1.16.1: Maqnit — 4 düymə, Kvadrat 2.50 × 3 = 7.50, öz malından silinir, Ürək öz malına ' + JSON.stringify(r));}
  // v1.17.1: "paçka" vahidi → vərəq / ədəd (A3 Sadə, laminasiya); Alış tarixçəsində Alverdən qutusu
  {const r = await p.evaluate(() => { const bM = JSON.stringify(S.materials), bP = JSON.stringify(S.purchases), bMig = !!S.mig.unitFix; delete S.mig.unitFix;
    S.materials.push({ id: 'uA3', name: 'A3 Sadə', unit: 'paçka', stock: 500, cost: 0.036, min: 0 }, { id: 'uLm', name: 'A4 Laminasiya 125 micron', unit: 'paçka', stock: 100, cost: 0.16, min: 0 });
    S.purchases.push({ id: 'uP', ts: Date.now(), supplier: 'T', pay: 'alver', total: 18, lines: [{ mat: 'uA3', name: 'A3 Sadə', unit: 'paçka', qty: 500, total: 18 }] }); upgrade();
    const ok1 = S.materials.find(m => m.id === 'uA3').unit === 'vərəq' && S.materials.find(m => m.id === 'uLm').unit === 'ədəd' && S.purchases.find(p => p.id === 'uP').lines[0].unit === 'vərəq';
    openExp(); etab = 'phist'; renderExp(); const ok2 = /Alverdən/.test($('expBody').textContent); document.querySelectorAll('.ov').forEach(o => o.hidden = true);
    S.materials = JSON.parse(bM); S.purchases = JSON.parse(bP); if (bMig) S.mig.unitFix = 1; return [ok1, ok2]; });
  ok(r.every(Boolean), 'v1.17.1: paçka → vərəq/ədəd, Alış tarixçəsində 🏪 Alverdən qutusu ' + JSON.stringify(r));}
  // v1.19.0: 📷 barkodla mal qəbulu — tanınmayan barkod → yeni mal; ikinci oxutma say +1; kursor qiymət xanasında olsa da qiymət pozulmur
  {const bM = await p.evaluate(() => { const b = JSON.stringify(S.materials); pd = null; openExp(); etab = 'buy'; renderExp(); return b; });
    await p.focus('#p_bar'); await p.keyboard.type('4607001234567'); await p.keyboard.press('Enter');
    const r1 = await p.evaluate(() => !!document.querySelector('.barask') && /4607001234567/.test(document.querySelector('.barask').textContent));
    await p.fill('#b_q', '100'); await p.fill('#b_nn', 'Barkod sınaq kağızı'); await p.click('[data-x=barnew]');
    const r2 = await p.evaluate(() => { const M = S.materials.find(m => m.name === 'Barkod sınaq kağızı'); return !!M && M.bar === '4607001234567' && M.barQ === 100 && pd.lines[0].mat === M.id && +pd.lines[0].perPack === 100 && +pd.lines[0].packs === 1; });
    await p.fill('#l_tt_0', '7'); await p.focus('#l_tt_0'); await p.keyboard.type('4607001234567', { delay: 5 }); await p.keyboard.press('Enter'); await p.waitForTimeout(100);
    const r3 = await p.evaluate(() => +pd.lines[0].packs === 2 && +pd.lines[0].total === 7 && pd.lines.length === 1);
    await p.click('[data-x=psave]');
    const r4 = await p.evaluate(bM => { const M = S.materials.find(m => m.name === 'Barkod sınaq kağızı'); const ok = M.stock === 200 && Math.abs(M.cost - 0.035) < 1e-9;
      document.querySelectorAll('.ov').forEach(o => o.hidden = true); S.purchases = S.purchases.filter(x => !x.lines.some(l => l.mat === M.id)); S.materials = JSON.parse(bM); save(); return ok; }, bM);
    ok(r1 && r2 && r3 && r4, 'v1.19.0: 📷 barkod — tanınmayan → yeni mal (1 oxutma = 100), 2-ci oxutma +1 paçka, qiymət xanası pozulmadı, anbara 200 ' + JSON.stringify([r1, r2, r3, r4]));}
  // v1.20.0: kassir "👀 xərcləri görmək" (expView) olmadan Digər xərclər-də yalnız formanı görür
  {const r = await p.evaluate(() => { const bMe = me, bR = JSON.stringify(S.recurring), bE = JSON.stringify(S.expenses);
    S.recurring.push({ id: 'rT', cat: 'İcarə', amount: 300, note: '' }); S.expenses.push({ id: 'xT', ts: Date.now(), cat: 'İcarə', amount: 300, pay: 'alver', note: 'gizli' });
    me = { id: 'kT', name: 'Test kassir', role: 'kassir', perms: { expOther: 1 } }; ed = null; eMon = ''; openExp(); etab = 'other'; renderExp();
    const T = $('expBody').textContent, tabs = $('etabs').textContent;
    const k1 = !!$('x_amt') && !$('x_rec') && !/Aylıq təkrarlanan/.test(T) && !/gizli/.test(T) && !$('x_mon') && !/Mal alışı|Borclar/.test(tabs);
    me.perms.expView = 1; renderExp(); const T2 = $('expBody').textContent;
    const k2 = !!$('x_rec') && /Aylıq təkrarlanan/.test(T2) && /gizli/.test(T2);
    me = bMe; S.recurring = JSON.parse(bR); S.expenses = JSON.parse(bE); ed = null; document.querySelectorAll('.ov').forEach(o => o.hidden = true); return [k1, k2]; });
  ok(r.every(Boolean), 'v1.20.0: kassir expView-sız yalnız xərc formasını görür, icazə ilə hamısını ' + JSON.stringify(r));}
  // v1.21.0: histAll olmayan kassir Satış tarixçəsində yalnız son 7 günü görür
  {const r = await p.evaluate(() => { const bMe = me, bS = JSON.stringify(S.sales), D = 864e5;
    S.sales.push({ id: 'hOld', ts: Date.now() - 4 * D, total: 7.77, pay: 'nağd', worker: 'X', lines: [{ id: 'x', name: 'Köhnə satış Q', q: 1, sum: 7.77 }] },
      { id: 'hNew', ts: Date.now() - 1 * D, total: 3.33, pay: 'nağd', worker: 'X', lines: [{ id: 'x', name: 'Yeni satış Q', q: 1, sum: 3.33 }] });
    me = { id: 'kT', name: 'Test kassir', role: 'kassir', perms: { hist: 1 } }; openHist(); hFrom = ''; hTo = ''; renderHist();
    const T = $('hBody').textContent, k1 = !/Köhnə satış Q/.test(T) && /Yeni satış Q/.test(T) && hFrom === dayKey(Date.now() - 2 * D) && $('hFrom').min === hFrom;
    me.perms.histAll = 1; hFrom = hTo = ''; renderHist(); const k2 = /Köhnə satış Q/.test($('hBody').textContent);
    me = bMe; S.sales = JSON.parse(bS); document.querySelectorAll('.ov').forEach(o => o.hidden = true); return [k1, k2]; });
  ok(r.every(Boolean), 'v1.21.0: kassir histAll-sız yalnız son 3 gün, icazə ilə bütün günlər ' + JSON.stringify(r));}
  // v1.22.0: şöbələrarası göndərmədə məbləği əl ilə yazmaq
  {const r = await p.evaluate(() => { const bM = JSON.stringify(S.materials), bP = JSON.stringify(S.purchases), bT = JSON.stringify(S.transfers || []), bB = JSON.stringify(S.branches), bC = CL.cfg;
    CL.cfg = {}; S.branches = [{ id: 'main', name: 'Hövsan' }, { id: 'mida1', name: 'Mida' }];
    S.materials.push({ id: 'xA3', name: 'A3 sınaq', unit: 'vərəq', stock: 1000, cost: 0.03, min: 0 });
    const ok1 = sendTransfer('xA3', 500, 'mida1', '12');
    const m = S.materials.find(x => x.id === 'xA3'), t = S.transfers[S.transfers.length - 1], pu = S.purchases[S.purchases.length - 1];
    const k1 = ok1 && m.stock === 500 && Math.abs(m.cost - 0.036) < 1e-9 && Math.abs(t.cost - 0.024) < 1e-9 && pu.total === -12;
    const ok2 = sendTransfer('xA3', 100, 'mida1', ''); const pu2 = S.purchases[S.purchases.length - 1];
    const k2 = ok2 && Math.abs(pu2.total + 3.6) < 1e-9 && Math.abs(m.cost - 0.036) < 1e-9;
    S.materials = JSON.parse(bM); S.purchases = JSON.parse(bP); S.transfers = JSON.parse(bT); S.branches = JSON.parse(bB); CL.cfg = bC; save(); return [k1, k2]; });
  ok(r.every(Boolean), 'v1.22.0: göndərmədə əl ilə məbləğ (12 ₼ → qalan maya 0.036), boş — orta maya ilə ' + JSON.stringify(r));}
  // v1.23.0: Sənəd şəkli / Kostyum montaj — Samir Foto (10x15 kimi) və ya Özümüz (10x15 foto kağızı)
  {const r = await p.evaluate(() => { const bI = JSON.stringify(S.items), bM = JSON.stringify(S.materials), bMig = !!S.mig.senedSrc; delete S.mig.senedSrc;
    let sc = S.cats.find(c => c.id === 'studiya'); if (!sc) { sc = { id: 'studiya', name: 'Studiya' }; S.cats.push(sc); }
    if (!S.items.some(i => i.id === 'st_sened')) S.items.push({ id: 'st_sened', name: 'Sənəd Şəkli', cat: sc.id, recipe: [], tiers: [[1, 2]] });
    S.items.push({ id: 'stX', name: 'Sənəd şəkili Kostyum montaj', cat: sc.id, recipe: [], tiers: [[1, 5]] });
    S.items.filter(i => i.id === 'st_sened').forEach(i => { delete i.src; i.recipe = [] });
    S.materials.push({ id: 'm1015T', name: 'Foto kağız 10x15 T', unit: 'vərəq', stock: 50, cost: 0.1, min: 0 });
    const f = S.items.find(i => i.id === 'fk_1015'); const fr = f ? JSON.stringify(f.recipe) : null; if (f) f.recipe = [['m1015T', 1]];
    upgrade();
    const A = ['st_sened', 'stX'].map(id => S.items.find(i => i.id === id)), sp = S.suppliers.find(x => x.id === 'sp1');
    const res = A.map(i => !!i.src && i.src.supp === 'sp1' && /10\s*x\s*15/i.test(sp.items.find(y => y.id === i.src.item)?.name || '') && i.recipe.some(([m]) => m === 'm1015T'));
    S.items = JSON.parse(bI); S.materials = JSON.parse(bM); if (bMig) S.mig.senedSrc = 1; else delete S.mig.senedSrc; return res; });
  ok(r.every(Boolean), 'v1.23.0: Sənəd şəkli və Kostyum montaj — Samir 10x15 seçimi + 1 vərəq 10x15 reseptdə ' + JSON.stringify(r));}
  // v1.24.0: Çərçivə və Satış → Konvert A6/A5/A4 + anbardakı konvertə qoşulma
  {const r = await p.evaluate(() => { const bI = JSON.stringify(S.items), bM = JSON.stringify(S.materials), bC = JSON.stringify(S.cats), bMig = !!S.mig.konvert; delete S.mig.konvert;
    if (!S.cats.some(c => c.id === 'cerceve')) S.cats.push({ id: 'cerceve', name: 'Çərçivə və Satış' });
    S.items = S.items.filter(i => !/^kv_/.test(i.id)); S.materials.push({ id: 'mKv5', name: 'Konvert A5 ağ', unit: 'ədəd', stock: 100, cost: 0.1, min: 0 });
    upgrade(); const g = id => S.items.find(i => i.id === id);
    const res = [g('kv_a6')?.tiers[0][1] === 0.2, g('kv_a5')?.tiers[0][1] === 0.5, g('kv_a4')?.tiers[0][1] === 0.8, g('kv_a5').cat === 'cerceve', g('kv_a5').recipe.some(([m]) => m === 'mKv5'), !g('kv_a4').recipe.length];
    S.items = JSON.parse(bI); S.materials = JSON.parse(bM); S.cats = JSON.parse(bC); if (bMig) S.mig.konvert = 1; else delete S.mig.konvert; return res; });
  ok(r.every(Boolean), 'v1.24.0: Konvert A6 0.20 / A5 0.50 / A4 0.80, A5 anbardakı konvertə qoşuldu ' + JSON.stringify(r));}
  // v1.25.0: Çox şəkilli çərçivə — qiymət satanda, maya yox
  {const r = await p.evaluate(() => { const bI = JSON.stringify(S.items), bC = JSON.stringify(S.cats), bMig = !!S.mig.coxCer; delete S.mig.coxCer;
    if (!S.cats.some(c => c.id === 'cerceve')) S.cats.push({ id: 'cerceve', name: 'Çərçivə və Satış' }); S.items = S.items.filter(i => i.id !== 'cer_cox'); upgrade();
    const it = S.items.find(i => i.id === 'cer_cox'), res = [!!it && it.free === 1 && it.cat === 'cerceve' && !it.recipe.length && !it.noteReq];
    S.items = JSON.parse(bI); S.cats = JSON.parse(bC); if (bMig) S.mig.coxCer = 1; else delete S.mig.coxCer; return res; });
  ok(r.every(Boolean), 'v1.25.0: Çox şəkilli çərçivə düyməsi (qiymət satanda, maya yoxdur) ' + JSON.stringify(r));}
  // v1.26.0: 🎨 Tema — Ayarlar → Tema (admin), seçim #grid/#tabs/#sideNav-a data-skin
  {const r = await p.evaluate(() => { const ok1 = setTabs().some(([k]) => k === 'tema'); mode = 'set'; rtab = 'tema'; $('ovRep').hidden = false; renderRep();
    const n = document.querySelectorAll('#rbody .skcard').length; document.querySelector('[data-act=skin][data-k=lent]').click();
    const ok2 = curSkin() === 'lent' && $('grid').dataset.skin === 'lent' && $('tabs').dataset.skin === 'lent' && $('sideNav').dataset.skin === 'lent';
    setSkin('klassik'); document.querySelectorAll('.ov').forEach(o => o.hidden = true); return [ok1, n === SKINS.length, ok2, $('grid').dataset.skin === 'klassik']; });
  ok(r.every(Boolean), 'v1.26.0: 🎨 Tema seçimi işləyir ' + JSON.stringify(r));}
  // v1.43.0: 10 yeni tema + 🎄 Yeni il — basanda qar yağır
  {const r = await p.evaluate(() => { const ks = SKINS.map(x => x[0]); const has = ['qis','neon','taxta','bahar','flat','siyahi','iri','qizil','deniz','konfet'].every(k => ks.includes(k));
    document.querySelectorAll('.snowfx').forEach(x => x.remove()); setSkin('qis'); const s1 = document.querySelectorAll('.snowfx i').length;
    setSkin('neon'); const sameSnow = document.querySelectorAll('.snowfx').length; document.querySelectorAll('.snowfx').forEach(x => x.remove()); setSkin('klassik');
    return [has, SKINS.length === 17, s1 > 20, sameSnow === 1, document.querySelectorAll('.snowfx').length === 0]; });
  ok(r.every(Boolean), 'v1.43.0: yeni temalar + Yeni il qarı ' + JSON.stringify(r));}
  // v1.45.0: 📄 PDF yalnız admin — kassir nə Tarixçədə, nə Hesabatda görmür
  {const r = await p.evaluate(() => { const bMe = me; const vis = () => { openHist(); const h = !$('histPdf').hidden; document.querySelectorAll('.ov').forEach(o => o.hidden = true);
      mode = 'rep'; renderRep(); const b = !$('btnPdf').hidden; $('ovRep').hidden = true; mode = 'sale'; return [h, b]; };
    const a = vis(); me = { id: 'tK', name: 'TK', role: 'kassir', perms: { hist: 1, reports: 1 } }; const k = vis(); me = bMe; renderHeader();
    return [a[0], a[1], !k[0], !k[1]]; });
  ok(r.every(Boolean), 'v1.45.0: PDF yalnız admin ' + JSON.stringify(r));}
  // v1.46.0: 🍬 Konfet üzlüyü qrupu — 4 düymə, Sticker / 120 qram soruşulur, 10x7 → A4-ə 8 ədəd
  {const r = await p.evaluate(() => { const bI = JSON.stringify(S.items), bM = JSON.stringify(S.materials), bMig = !!S.mig.konfetUzluk; delete S.mig.konfetUzluk;
    S.items = S.items.filter(i => !/^(g_kuzluk|ku_)/.test(i.id));
    S.materials.push({ id: 'mKS', name: 'A4 Sticker', unit: 'vərəq', stock: 80, cost: 0.2, min: 0 }, { id: 'mK1', name: 'A4 120 qram', unit: 'vərəq', stock: 80, cost: 0.1, min: 0 },
      { id: 'mKX', name: 'A4 80 qram', unit: 'vərəq', stock: 80, cost: 0.02, min: 0 }); upgrade();
    const g = S.items.find(i => i.id === 'g_kuzluk'), k = S.items.find(i => i.id === 'ku_10x7'), ids = pickMats(k).map(m => m.id).sort();
    const rec = lineRecipe({ id: 'ku_10x7', q: 1, mat: 'mKS' });
    const res = [!!g && g.group === 1, S.items.filter(i => i.parent === 'g_kuzluk').length === 4, k.tiers[0][1] === 0.4,
      S.items.find(i => i.id === 'ku_3x3').tiers[0][1] === 0.3, ids.join() === 'mK1,mKS', rec.length === 1 && rec[0][0] === 'mKS' && rec[0][1] === 0.125];
    S.items = JSON.parse(bI); S.materials = JSON.parse(bM); if (bMig) S.mig.konfetUzluk = 1; else delete S.mig.konfetUzluk; return res; });
  ok(r.every(Boolean), 'v1.46.0: Konfet üzlüyü + Sticker/120 qram seçimi ' + JSON.stringify(r));}
  // v1.49.0: Laser çərçivə (Bürclü) malı öz düyməsinə qoşulur, standart 10x15-ə düşmür
  {const r = await p.evaluate(() => { const bI = JSON.stringify(S.items), bM = JSON.stringify(S.materials);
    S.materials.push({ id: 'mLB', name: 'Çərçivə Bürclü 10x15', unit: 'ədəd', stock: 11, cost: 3, min: 0 });
    const std = S.items.find(i => i.id === 'cs_10_15'); if (std) std.recipe = [['mLB', 1]]; upgrade();
    const b = S.items.find(i => i.id === 'lc_burc_1015'), res = [!!b && b.recipe.some(([m, q]) => m === 'mLB' && q === 1), !std || !std.recipe.some(([m]) => m === 'mLB')];
    upgrade(); res.push(b.recipe.filter(([m]) => m === 'mLB').length === 1);
    S.items = JSON.parse(bI); S.materials = JSON.parse(bM); return res; });
  ok(r.every(Boolean), 'v1.49.0: Bürclü çərçivə malı öz düyməsinə ' + JSON.stringify(r));}
  // v1.49.1: laser qrupunda adı "Çərçivə …" ilə başlayan düymə standart çərçivələri pozmamalıdır
  {const r = await p.evaluate(() => { const bI = JSON.stringify(S.items), bM = JSON.stringify(S.materials);
    S.items.push({ id: 'lc_t', name: 'Çərçivə Ulduzlu 15x21', cat: 'cerceve', parent: 'g_cer_laser', recipe: [], tiers: [[1, 9]] });
    S.materials.push({ id: 'mS13', name: '13x18 Standart Çərçivə', unit: 'ədəd', stock: 5, cost: 2, min: 0 }, { id: 'mUL', name: 'Ulduzlu çərçivə 15x21', unit: 'ədəd', stock: 3, cost: 2, min: 0 });
    let std = S.items.find(i => i.id === 'cs_13_18'); if (!std) { std = { id: 'cs_13_18', name: 'Çərçivə 13x18', cat: 'cerceve', parent: 'g_cer_std', recipe: [], tiers: [[1, 4]] }; S.items.push(std); } std.recipe = [['mS13', 1]]; upgrade();
    const res = [ std.recipe.some(([m]) => m === 'mS13'), S.items.find(i => i.id === 'lc_t').recipe.some(([m]) => m === 'mUL')];
    S.items = JSON.parse(bI); S.materials = JSON.parse(bM); return res; });
  ok(r.every(Boolean), 'v1.49.1: "Çərçivə …" adlı laser düyməsi standartı pozmur ' + JSON.stringify(r));}
  // v1.49.2: laser düyməsinə səhvən düşmüş standart çərçivə malı çıxarılır
  {const r = await p.evaluate(() => { const bI = JSON.stringify(S.items), bM = JSON.stringify(S.materials);
    S.materials.push({ id: 'mS13b', name: '13x18 Standart Çərçivə', unit: 'ədəd', stock: 5, cost: 2, min: 0 }, { id: 'mCN', name: 'Canım çərçivə', unit: 'ədəd', stock: 4, cost: 3, min: 0 });
    const c = S.items.find(i => i.id === 'lc_canim_1318'); c.name = 'Çərçivə Canım 13x18'; c.recipe = [['mS13b', 1]]; upgrade();
    const res = [!c.recipe.some(([m]) => m === 'mS13b'), c.recipe.some(([m]) => m === 'mCN')];
    S.items = JSON.parse(bI); S.materials = JSON.parse(bM); return res; });
  ok(r.every(Boolean), 'v1.49.2: Canım-dan standart 13x18 çıxdı ' + JSON.stringify(r));}
  // v1.50.0: "Çərçivə 15x21" + "15x21 Standart Çərçivə" birləşir
  {const r = await p.evaluate(() => { const bI = JSON.stringify(S.items), bM = JSON.stringify(S.materials);
    S.materials.push({ id: 'mF1', name: 'Çərçivə 15x21', unit: 'ədəd', stock: 23, cost: 2.2, min: 0 }, { id: 'mF2', name: '15x21 Standart Çərçivə', unit: 'ədəd', stock: 18, cost: 2.2, min: 0 }); upgrade();
    const L = S.materials.filter(m => /15x21/.test(m.name) && /rçiv/.test(m.name)), res = [L.length === 1 && L[0].stock === 41 && L[0].id === 'mF1'];
    S.items = JSON.parse(bI); S.materials = JSON.parse(bM); return res; });
  ok(r.every(Boolean), 'v1.50.0: 15x21 çərçivə malları birləşdi ' + JSON.stringify(r));}
  // v1.57.0: Hesabat → 🧑‍💼 Kassirlər üzrə satış (yalnız admin)
  { const r = await p.evaluate(() => { const now = Date.now(); const keep = S.sales.slice();
      S.sales.push({ id: 'kq1', ts: now, total: 10, sub: 10, pay: 'nağd', worker: 'KsA', lines: [{ id: 'x', name: 'A', q: 1, sum: 10, cost: 0 }] },
        { id: 'kq2', ts: now, total: 8, sub: 8, pay: 'qarış', split: { nağd: 5, kart: 3 }, worker: 'KsA', lines: [{ id: 'x', name: 'A', q: 1, sum: 8, cost: 0 }] },
        { id: 'kq3', ts: now, total: 4, sub: 4, pay: 'kart', worker: 'KsB', lines: [{ id: 'x', name: 'A', q: 1, sum: 4, cost: 0 }] });
      const adm = TAB_PERM.kassir === '_admin' && RT_REP.some(([k]) => k === 'kassir');
      $("ovRep").hidden = false; mode = "rep"; rFrom = rTo = dayKey(now); repGo('kassir'); const t = $("rbody").textContent;
      const res = [adm, t.includes('KsA'), t.includes('18.00 ₼'), t.includes('15.00'), t.includes('KsB')];
      repGo(''); S.sales = keep; $("ovRep").hidden = true; return res; });
    ok(r.every(Boolean), 'v1.57.0: Kassirlər üzrə satış qutusu ' + JSON.stringify(r)); }
  // v1.55.0: A3 Sticker 7 ₼ + anbardakı A3 sticker malına qoşulur
  { const r = await p.evaluate(() => { const bM = JSON.stringify(S.materials); const it = S.items.find(i => i.id === 'pq_a3stk');
      const a = [!!it && it.cat === 'poli' && !it.parent && it.tiers[0][1] === 7];
      S.materials.push({ id: 'mA3s', name: 'A3 Sticker', unit: 'vərəq', stock: 50, cost: 0.5, min: 0 }); upgrade();
      a.push(it.recipe.some(([m, q]) => m === 'mA3s' && q === 1), !S.items.filter(i => i.parent === 'g_a3').some(i => (i.recipe || []).some(([m]) => m === 'mA3s')));
      it.recipe = it.recipe.filter(([m]) => m !== 'mA3s'); S.materials = JSON.parse(bM); return a; });
  ok(r.every(Boolean), 'v1.55.0: A3 Sticker düyməsi və anbara qoşulma ' + JSON.stringify(r)); }
  // v1.54.0: iki kompüter eyni malı qəbul edib — artıq qəbulu yazan kompüter anbardan geri çıxır
  { const r = await p.evaluate(() => { const M = { id: 'mDup', name: 'Dup mal', unit: 'ədəd', cost: 1, stock: 4, min: 0 }; S.materials.push(M);
      const P = (id, ts, dev, w) => ({ id, ts, supplier: 'x', pay: 'xfer', xfer: 'trD', worker: w, dev, total: 2, lines: [{ mat: 'mDup', name: 'Dup mal', unit: 'ədəd', qty: 2, total: 2 }] });
      const d0 = CL.dev; CL.dev = 'devB';
      S.purchases.push(P('pd1', 1000, 'devA', 'A'), P('pd2', 2000, 'devC', 'B')); upgrade();
      const a = [M.stock === 4, S.purchases.filter(p => p.xfer === 'trD').length === 2]; // başqa kompüterin artığı — bu kompüter toxunmur
      S.purchases.find(p => p.id === 'pd2').dev = 'devB'; upgrade();
      a.push(M.stock === 2, S.purchases.filter(p => p.xfer === 'trD').length === 1, S.purchases.some(p => p.id === 'pd1'));
      upgrade(); a.push(M.stock === 2); // ikinci dəfə çıxmır
      CL.dev = d0; S.materials = S.materials.filter(m => m.id !== 'mDup'); S.purchases = S.purchases.filter(p => p.xfer !== 'trD'); return a; });
  ok(r.every(Boolean), 'v1.54.0: iki dəfə qəbul edilən mal düzəlir ' + JSON.stringify(r));
    const r2 = await p.evaluate(async () => { S.transfers = S.transfers || []; S.transfers.push({ id: 'trD2', ts: Date.now(), from: 'xx', to: curShop(), mat: 'z', name: 'Dup2', unit: 'ədəd', q: 1, cost: 1, by: 'X', done: { ts: 1, by: 'Leyla' } });
      const n = S.purchases.length; await acceptTransferSafe('trD2'); const a = S.purchases.length === n && !S.materials.some(m => m.name === 'Dup2');
      S.transfers = S.transfers.filter(t => t.id !== 'trD2'); return a; });
  ok(r2, 'v1.54.0: artıq qəbul edilmiş mal ikinci dəfə əlavə olunmur'); }
  // v1.53.0: Studiya kirayəsindən faiz yoxdur
  {const r = await p.evaluate(() => { const bI = JSON.stringify(S.items), bS = S.sales.length, bC = JSON.stringify(S.comm || null);
    S.items.push({ id: 'st_kira', name: 'Studiya kirayəsi', cat: 'studiya', recipe: [], tiers: [[1, 50]] }, { id: 'st_x', name: 'Test sessiya', cat: 'studiya', recipe: [], tiers: [[1, 20]] });
    const ts = Date.now(); S.sales.push({ id: 'sK1', ts, total: 70, pay: 'nağd', lines: [{ id: 'st_kira', name: 'Studiya kirayəsi', q: 1, sum: 50, cost: 0 }, { id: 'st_x', name: 'Test sessiya', q: 1, sum: 20, cost: 0 }] });
    S.comm = { users: [me.id], rates: {} }; const res = [noCommL(S.sales[S.sales.length - 1].lines[0]), !noCommL(S.sales[S.sales.length - 1].lines[1])];
    const all = S.sales.filter(s => monKey(s.ts) === monKey(ts)); let pool = 0; all.forEach(s => { const f = s.sub && s.disc ? s.total / s.sub : 1; s.lines.forEach(l => { if (!l.from && !noCommL(l)) pool += l.sum * f * ((item(l.id)?.cat === 'studiya') ? 10 : 5) / 100 }) });
    S.sales.pop(); let pool0 = 0; S.sales.filter(s => monKey(s.ts) === monKey(ts)).forEach(s => { const f = s.sub && s.disc ? s.total / s.sub : 1; s.lines.forEach(l => { if (!l.from && !noCommL(l)) pool0 += l.sum * f * ((item(l.id)?.cat === 'studiya') ? 10 : 5) / 100 }) });
    res.push(Math.abs(pool - pool0 - 2) < 1e-9);
    S.sales.length = bS; S.items = JSON.parse(bI); S.comm = JSON.parse(bC) || undefined; return res; });
  ok(r.every(Boolean), 'v1.53.0: kirayədən faiz yoxdur ' + JSON.stringify(r));}
  // v1.52.0: Soyuducu M 1 ₼ — yalnız "soyuducu" malı, sublim maqnitləri ilə qarışmır
  {const r = await p.evaluate(() => { const bI = JSON.stringify(S.items), bM = JSON.stringify(S.materials), bMig = !!S.mig.soyuducuM; delete S.mig.soyuducuM;
    if (!S.items.some(i => i.id === 'g_maqnit')) S.items.push({ id: 'g_maqnit', name: 'Maqnit', cat: S.cats[0].id, group: 1, recipe: [], tiers: [[1, 0]] });
    if (!S.items.some(i => i.id === 'mq_7575')) S.items.push({ id: 'mq_7575', name: 'Maqnit Sublim Kvadrat 75x75', cat: S.cats[0].id, parent: 'g_maqnit', recipe: [], tiers: [[1, 2.5]] });
    S.items = S.items.filter(i => i.id !== 'mq_soyuducu');
    S.materials.push({ id: 'mSY', name: 'Soyuducu Maqnit Kvadrat 75x75', unit: 'ədəd', stock: 10, cost: 0.3, min: 0 }); upgrade(); upgrade();
    const it = S.items.find(i => i.id === 'mq_soyuducu'), k = S.items.find(i => i.id === 'mq_7575');
    const res = [!!it && it.name === 'Soyuducu M' && it.tiers[0][1] === 1 && it.parent === 'g_maqnit', !!it && it.recipe.length === 1 && it.recipe[0][0] === 'mSY', !k.recipe.some(([m]) => m === 'mSY')];
    S.items = JSON.parse(bI); S.materials = JSON.parse(bM); if (bMig) S.mig.soyuducuM = 1; else delete S.mig.soyuducuM; return res; });
  ok(r.every(Boolean), 'v1.52.0: Soyuducu M ' + JSON.stringify(r));}
  // v1.51.0: Çərçivə Sertifikat Ağ + Qəhvəyi → bir mal (say cəmlənir), bir düymə
  {const r = await p.evaluate(() => { const bI = JSON.stringify(S.items), bM = JSON.stringify(S.materials), bMig = !!S.mig.sertBir; delete S.mig.sertBir;
    const g = S.items.find(i => i.id === 'g_cer_std'); ['cs_sert_ag', 'cs_sert_qh'].forEach(id => { if (!S.items.some(i => i.id === id)) S.items.push({ id, name: id, cat: g ? g.cat : 'cerceve', parent: 'g_cer_std', recipe: [], tiers: [[1, 5]] }) });
    S.materials.push({ id: 'mSA', name: 'Çərçivə Sertifikat Ağ', unit: 'ədəd', stock: 8, cost: 2.6, min: 0 }, { id: 'mSQ', name: 'Çərçivə Sertifikat Qəhvəyi', unit: 'ədəd', stock: 5, cost: 2.6, min: 0 });
    upgrade(); const L = S.materials.filter(m => /sertifikat/i.test(m.name) && /rçiv/.test(m.name)), a = S.items.find(i => i.id === 'cs_sert_ag');
    const res = [L.length === 1 && L[0].stock === 13 && L[0].name === 'Çərçivə Sertifikat', !S.items.some(i => i.id === 'cs_sert_qh'), !!a && a.name === 'Çərçivə Sertifikat' && a.recipe.some(([m]) => m === L[0].id)];
    upgrade(); res.push(S.materials.filter(m => /sertifikat/i.test(m.name) && /rçiv/.test(m.name)).length === 1 && a.recipe.length === 1);
    S.items = JSON.parse(bI); S.materials = JSON.parse(bM); if (bMig) S.mig.sertBir = 1; else delete S.mig.sertBir; return res; });
  ok(r.every(Boolean), 'v1.51.0: Sertifikat çərçivəsi bir mal + bir düymə ' + JSON.stringify(r));}
  // v1.48.0: Badjik (isimlik) 4 ₼ + 1 vərəq 10x15
  {const r = await p.evaluate(() => { const bI = JSON.stringify(S.items), bM = JSON.stringify(S.materials), bMig = !!S.mig.badjik; delete S.mig.badjik;
    S.items = S.items.filter(i => i.id !== 'pq_badjik'); S.materials.push({ id: 'mB15', name: 'Foto Kağız 10x15 B', unit: 'vərəq', stock: 50, cost: 0.1, min: 0 });
    const f = S.items.find(i => i.id === 'fk_1015'); if (f) f.recipe = (f.recipe || []).filter(([m]) => mat(m)).length ? f.recipe : [['mB15', 1]]; upgrade();
    const it = S.items.find(i => i.id === 'pq_badjik'), res = [!!it && it.tiers[0][1] === 4 && it.cat === 'poli' && !it.parent,
      !!it && it.recipe.filter(([m]) => mat(m) && /10x15/i.test(mat(m).name)).length === 1];
    upgrade(); res.push(it.recipe.length === S.items.find(i => i.id === 'pq_badjik').recipe.length);
    S.items = JSON.parse(bI); S.materials = JSON.parse(bM); if (bMig) S.mig.badjik = 1; else delete S.mig.badjik; return res; });
  ok(r.every(Boolean), 'v1.48.0: Badjik 4 ₼ + 10x15 ' + JSON.stringify(r));}
  // v1.47.0: Fincan alışı düzəlişi + Materiallar-da vahid
  {const r = await p.evaluate(() => { const bP = JSON.stringify(S.purchases), bM = JSON.stringify(S.materials), bMig = !!S.mig.fincanAlis; delete S.mig.fincanAlis;
    S.purchases.push({ id: 'pumxrjmqbi665', ts: Date.now(), pay: 'alver', lines: [{ mat: 'mF', name: 'Fincan Rəngli', unit: 'ədəd', packs: 18, perPack: 1, qty: 18, total: 2.5, unitCost: 2.5 / 18, prevCost: 0 }], total: 2.5 });
    upgrade(); const P = S.purchases.find(x => x.id === 'pumxrjmqbi665'); const res = [P.total === 45, P.lines[0].total === 45, P.lines[0].unitCost === 2.5];
    mode = 'stock'; rtab = 'mat'; $('ovRep').hidden = false; renderRep(); $('nm_name').value = 'Vahid Sınaq Malı'; $('nm_unit').value = 'metr';
    document.querySelector('[data-act=madd]').click(); res.push(S.materials.find(m => m.name === 'Vahid Sınaq Malı')?.unit === 'metr');
    S.purchases = JSON.parse(bP); S.materials = JSON.parse(bM); if (bMig) S.mig.fincanAlis = 1; else delete S.mig.fincanAlis; $('ovRep').hidden = true; save(); return res; });
  ok(r.every(Boolean), 'v1.47.0: Fincan alışı 45 ₼ + yeni malın vahidi ' + JSON.stringify(r));}
  // v1.27.0: A3 Sadə → A3 2 üzlü çap 0.80 + A3 kağızı reseptdə
  {const r = await p.evaluate(() => { const bI = JSON.stringify(S.items), bM = JSON.stringify(S.materials), bMig = !!S.mig.a3Iki; delete S.mig.a3Iki;
    S.items = S.items.filter(i => i.id !== 'a3s_2t'); S.materials.push({ id: 'mA3T', name: 'A3 Sadə T', unit: 'vərəq', stock: 100, cost: 0.03, min: 0 }); upgrade();
    const it = S.items.find(i => i.id === 'a3s_2t'), res = [!!it && it.parent === 'g_a3' && it.tiers[0][1] === 0.8, !!it && it.recipe.some(([m, q]) => mat(m) && /a3/i.test(mat(m).name) && q === 1)];
    S.items = JSON.parse(bI); S.materials = JSON.parse(bM); if (bMig) S.mig.a3Iki = 1; else delete S.mig.a3Iki; return res; });
  ok(r.every(Boolean), 'v1.27.0: A3 2 üzlü çap 0.80, 1 vərəq A3 ' + JSON.stringify(r));}
  { const r = await p.evaluate(() => { const bI = JSON.stringify(S.items), bM = JSON.stringify(S.materials); S.items = S.items.filter(i => i.id !== 'a3s_elan'); delete S.mig.a3Elan;
    S.materials.push({ id: 'mA3E', name: 'A3 Sadə E', unit: 'vərəq', stock: 100, cost: 0.03, min: 0 }); upgrade();
    const it = item('a3s_elan'), res = !!it && it.parent === 'g_a3' && it.tiers[0][1] === 1.5 && it.recipe.some(([m, q]) => mat(m) && /a3/i.test(mat(m).name) && q === 1);
    S.items = JSON.parse(bI); S.materials = JSON.parse(bM); return res; });
  ok(r, 'v1.41.0: A3 Elan hazırlanması 1.50, 1 vərəq A3'); }
  // v1.28.0: DTF (free) + Albom 10x15 6 ₼
  {const r = await p.evaluate(() => { const bI = JSON.stringify(S.items), bM = JSON.stringify(S.materials), bC = JSON.stringify(S.cats), bMig = !!S.mig.dtfAlbom; delete S.mig.dtfAlbom;
    if (!S.cats.some(c => c.id === 'poli')) S.cats.push({ id: 'poli', name: 'Poliqrafiya Xidmətləri' }); if (!S.cats.some(c => c.id === 'cerceve')) S.cats.push({ id: 'cerceve', name: 'Çərçivə və Satış' });
    S.items = S.items.filter(i => i.id !== 'pq_dtf' && i.id !== 'cer_albom1015'); S.materials.push({ id: 'mAlb', name: 'Albom 10x15 qırmızı', unit: 'ədəd', stock: 5, cost: 3, min: 0 }); upgrade();
    const d = S.items.find(i => i.id === 'pq_dtf'), a = S.items.find(i => i.id === 'cer_albom1015');
    const res = [!!d && d.free === 1 && d.cat === 'poli', !!a && a.tiers[0][1] === 6 && a.cat === 'cerceve', !!a && a.recipe.some(([m]) => m === 'mAlb')];
    S.items = JSON.parse(bI); S.materials = JSON.parse(bM); S.cats = JSON.parse(bC); if (bMig) S.mig.dtfAlbom = 1; else delete S.mig.dtfAlbom; return res; });
  ok(r.every(Boolean), 'v1.28.0: DTF (qiymət satanda) + Albom 10x15 6 ₼ ' + JSON.stringify(r));}
  // v1.29.0: Hədəf qutusu 4 ₼
  {const r = await p.evaluate(() => { const bI = JSON.stringify(S.items), bM = JSON.stringify(S.materials), bC = JSON.stringify(S.cats), bMig = !!S.mig.hedefQutu; delete S.mig.hedefQutu;
    if (!S.cats.some(c => c.id === 'cerceve')) S.cats.push({ id: 'cerceve', name: 'Çərçivə və Satış' });
    S.items = S.items.filter(i => i.id !== 'cer_hedef'); S.materials.push({ id: 'mHed', name: 'Hədəf qutusu', unit: 'ədəd', stock: 5, cost: 2, min: 0 }); upgrade();
    const a = S.items.find(i => i.id === 'cer_hedef');
    const res = [!!a && a.tiers[0][1] === 4 && a.cat === 'cerceve', !!a && a.recipe.some(([m]) => m === 'mHed')];
    S.items = JSON.parse(bI); S.materials = JSON.parse(bM); S.cats = JSON.parse(bC); if (bMig) S.mig.hedefQutu = 1; else delete S.mig.hedefQutu; return res; });
  ok(r.every(Boolean), 'v1.29.0: Hədəf qutusu 4 ₼ ' + JSON.stringify(r));}
  ok(await p.evaluate(() => { const a = item('cer_hedef5'); return !!a && a.tiers[0][1] === 5 && a.cat === 'cerceve' && !a.parent && S.items.findIndex(i => i.id === 'cer_hedef5') === S.items.findIndex(i => i.id === 'cer_hedef') + 1; }), 'v1.42.0: Hədəf qutusu 5 ₼ (4 ₼-lıqdan sonra)');
  // v1.30.0: Satış tarixçəsində cəm qutuları yalnız admin
  {const r = await p.evaluate(() => { const bMe = me;
    me = { id: 'kT', name: 'Test kassir', role: 'kassir', perms: { hist: 1 } }; openHist(); hFrom = hTo = ''; renderHist();
    const k1 = !$('hBody').querySelector('.kpis'); me = bMe; renderHist(); const k2 = !!$('hBody').querySelector('.kpis');
    document.querySelectorAll('.ov').forEach(o => o.hidden = true); return [k1, k2]; });
  ok(r.every(Boolean), 'v1.30.0: tarixçə cəmləri kassirdə gizli, admində görünür ' + JSON.stringify(r));}
  // v1.31.0 audit: (1) qaytarma yalnız həqiqətən silinən materialı qaytarır (2) ödənilmiş auto borclu satış silinmir (3) vahid fərqli göndərmə qəbul olunmur (4) material reseptlə birlikdə silinir
  {const r = await p.evaluate(async () => { const bk = JSON.stringify({ items: S.items, materials: S.materials, sales: S.sales, expenses: S.expenses, suppPays: S.suppPays, transfers: S.transfers || [] }), bKz = S.kzReq, bMe = me;
    S.kzReq = false; const out = [];
    S.materials.push({ id: 'mAu', name: 'Audit mal', unit: 'ədəd', stock: 10, cost: 1, min: 0 }); S.items.push({ id: 'iAu', name: 'Audit düymə', cat: S.cats[0].id, recipe: [], tiers: [[1, 5]], color: '#000' });
    order = []; addItem('iAu', 1); pay = 'nağd'; finishSale(); const s1 = S.sales[S.sales.length - 1]; item('iAu').recipe.push(['mAu', 1]);
    openRet(saleKey(s1)); document.querySelector('[data-rq]').value = 1; addRet(); finishSale(); out.push(mat('mAu').stock === 10);
    order = []; addItem('iAu', 2); pay = 'nağd'; finishSale(); const s2 = S.sales[S.sales.length - 1]; out.push(mat('mAu').stock === 8 && JSON.stringify(s2.lines[0].u) === '[["mAu",1]]');
    item('iAu').recipe = []; openRet(saleKey(s2)); document.querySelector('[data-rq]').value = 1; addRet(); finishSale(); out.push(mat('mAu').stock === 9);
    const it = S.items.find(i => i.src && i.src.supp === 'sp1'); order = [{ id: it.id, q: 1, from: 'sp1' }]; pay = 'nağd'; finishSale(); const s3 = S.sales[S.sales.length - 1];
    S.suppPays.push({ id: 'ppAu', supp: 'sp1', name: 'S', ts: Date.now(), amount: suppOwed('sp1'), by: 'nağd' }); await deleteSale(saleKey(s3)); out.push(S.sales.includes(s3) && suppOwed('sp1') > -0.004);
    S.transfers = S.transfers || []; S.transfers.push({ id: 'trAu', ts: Date.now(), from: 'xx', to: curShop(), mat: 'z', name: 'Audit mal', unit: 'paçka', q: 1, cost: 1, by: 'X' }); acceptTransfer('trAu');
    out.push(!S.transfers.find(t => t.id === 'trAu').done && mat('mAu').stock === 9);
    item('iAu').recipe = [['mAu', 1]]; const b = document.createElement('button'); b.dataset.act = 'mdel'; b.dataset.id = 'mAu'; document.body.appendChild(b); delArm = null; b.click(); b.click(); b.remove();
    out.push(!mat('mAu') && item('iAu').recipe.length === 0);
    const B = JSON.parse(bk); Object.assign(S, B); S.kzReq = bKz; me = bMe; order = []; document.querySelectorAll('.ov').forEach(o => o.hidden = true); save(); return out; });
  ok(r.every(Boolean), 'v1.31.0 audit: qaytarma anbarı, ödənilmiş borclu satış, vahid fərqi, material silmə ' + JSON.stringify(r));}
  // v1.35.0: Çərçivə Sertifikat Ağ / Qəhvəyi + göndərmədə qəbul edən şöbədə özü qoşulur + Anbarda axtarış
  {const r = await p.evaluate(() => { const bk = JSON.stringify({ items: S.items, materials: S.materials, cats: S.cats, transfers: S.transfers || [], purchases: S.purchases }), bMig = !!S.mig.cerSert, bMig2 = !!S.mig.sertBir; delete S.mig.cerSert; delete S.mig.sertBir;
    const out = [];
    if (!S.cats.some(c => c.id === 'cerceve')) S.cats.push({ id: 'cerceve', name: 'Çərçivə və Satış' });
    if (!S.items.some(i => i.id === 'g_cer_std')) S.items.push({ id: 'g_cer_std', name: 'Standart çərçivələr', cat: 'cerceve', group: 1, recipe: [], tiers: [[1, 0]] });
    if (!S.items.some(i => i.id === 'cs_10_15')) S.items.push({ id: 'cs_10_15', name: 'Çərçivə 10x15', cat: 'cerceve', parent: 'g_cer_std', recipe: [], tiers: [[1, 3]] });
    S.items = S.items.filter(i => !/^cs_sert/.test(i.id));
    S.materials.push({ id: 'mSA', name: 'Çərçivə Sertifikat ağ 10x15', unit: 'ədəd', stock: 3, cost: 2, min: 0 }, { id: 'mSK', name: 'Sertifikat Kağızı 250 qram', unit: 'vərəq', stock: 10, cost: 0.1, min: 0 });
    upgrade();
    const A = item('cs_sert_ag'), Q = item('cs_sert_qh'), C = item('cs_10_15');
    out.push(!!A && !Q && A.name === 'Çərçivə Sertifikat' && A.tiers[0][1] === 5 && A.parent === 'g_cer_std');
    out.push(A.recipe.some(([m]) => m === 'mSA') && !C.recipe.some(([m]) => m === 'mSA'));
    out.push(!pickMats({ pick: 'sertifikat' }).some(m => m.id === 'mSA') && pickMats({ pick: 'sertifikat' }).some(m => m.id === 'mSK'));
    S.transfers = S.transfers || []; S.transfers.push({ id: 'trS', ts: Date.now(), from: 'xx', to: curShop(), mat: 'z', name: 'Çərçivə Sertifikat qəhvəyi', unit: 'ədəd', q: 2, cost: 2.5, by: 'X' });
    acceptTransfer('trS'); const M = S.materials.find(m => m.id === 'mSA');
    out.push(!!M && M.stock === 5 && M.name === 'Çərçivə Sertifikat' && S.materials.filter(m => /sertifika/.test(norm(m.name)) && /cercive/.test(norm(m.name))).length === 1 && A.recipe.some(([m]) => m === M.id) && S.purchases.some(x => x.xfer === 'trS' && Math.abs(x.total - 5) < 0.001));
    mode = 'stock'; rtab = 'anbar'; stQ = ''; renderRep(); $('ovRep').hidden = false; const q = $('stQ'); q.value = 'cercive sert'; q.dispatchEvent(new Event('input', { bubbles: true }));
    const vis = [...$('rbody').querySelectorAll('tr[data-sq]')].filter(tr => !tr.hidden).map(tr => tr.dataset.sq);
    out.push(vis.length === 1 && /sertifika/.test(vis[0]) && document.activeElement !== null);
    rtab = 'mat'; renderRep(); out.push([...$('rbody').querySelectorAll('tr[data-sq]')].filter(tr => !tr.hidden).length === 1);
    stQ = ''; const B = JSON.parse(bk); Object.assign(S, B); if (bMig) S.mig.cerSert = 1; else delete S.mig.cerSert; if (bMig2) S.mig.sertBir = 1; else delete S.mig.sertBir; document.querySelectorAll('.ov').forEach(o => o.hidden = true); save(); return out; });
  ok(r.every(Boolean), 'v1.35.0: sertifikat çərçivələri, göndərmədə qoşulma, Anbar axtarışı ' + JSON.stringify(r));}
  // v1.36.0: sözlərin yeri fərqli mal ikinci dəfə yaranmır, paçka→vərəq (A4), birləşdirmə, 50x70 çərçivə, Konfet 0.40 → 10x15
  {const r = await p.evaluate(() => { const bk = JSON.stringify({ items: S.items, materials: S.materials, transfers: S.transfers || [], purchases: S.purchases, sales: S.sales }), bMig = !!S.mig.cer5070; delete S.mig.cer5070;
    const out = []; S.kzReq = false;
    S.materials.push({ id: 'mA1', name: 'A4 Sadə 80 qram', unit: 'vərəq', stock: 100, cost: 0.011, min: 0 }, { id: 'mA2', name: 'Sadə A4 80 qram', unit: 'paçka', stock: 25, cost: 0.0108, min: 0 },
      { id: 'mFr', name: '50x70 Çərçivə ( Qara hamar Nazik)', unit: 'ədəd', stock: 12, cost: 10.5, min: 0 });
    S.items.forEach(i => { if (i.recipe) i.recipe = i.recipe.map(([m, q]) => [m === 'mA2' ? 'mA2' : m, q]) }); const ai = S.items.find(i => i.parent === 'g_a4'); if (ai) ai.recipe = [['mA2', 1]];
    upgrade();
    out.push(!mat('mA2') && mat('mA1').stock === 125 && mat('mA1').unit === 'vərəq' && (!ai || ai.recipe.some(([m]) => m === 'mA1')));
    S.transfers = S.transfers || []; S.transfers.push({ id: 'trK', ts: Date.now(), from: 'xx', to: curShop(), mat: 'z', name: 'sadə  a4 80 QRAM', unit: 'vərəq', q: 10, cost: 0.01, by: 'X' }); acceptTransfer('trK');
    out.push(mat('mA1').stock === 135 && S.materials.filter(m => matKey(m.name) === matKey('A4 Sadə 80 qram')).length === 1);
    const c = item('cs_50_70'); out.push(!!c && c.tiers[0][1] === 15 && c.parent === 'g_cer_std' && c.recipe.some(([m]) => m === 'mFr'));
    const k = item('kk_040'); out.push(!k || k.recipe.some(([m]) => /10\s*x\s*15/i.test(mat(m)?.name || '')) || !S.materials.some(m => /10x15/.test(m.name)));
    const B = JSON.parse(bk); Object.assign(S, B); if (bMig) S.mig.cer5070 = 1; else delete S.mig.cer5070; save(); return out; });
  ok(r.every(Boolean), 'v1.36.0: təkrar mal yaranmır / birləşir, 50x70 çərçivə, Konfet 10x15 ' + JSON.stringify(r));}
  ok(errs.length === 0, 'JS xətası yoxdur ' + errs.join('; '));
  await b.close();
})();
